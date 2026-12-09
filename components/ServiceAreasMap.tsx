'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { MapPin, MessageSquare, Navigation, Phone, Search } from 'lucide-react';
import { BUSINESS_INFO, SERVICE_AREAS, ServiceAreaHub } from '@/lib/business';
import { useAppContext } from './AppProviders';

interface SuggestionResult {
  id: string;
  mainText: string;
  secondaryText: string;
  fullText: string;
  toPlace: () => {
    fetchFields: (opts: { fields: string[] }) => Promise<{
      place: {
        location?: { lat: () => number; lng: () => number };
        formattedAddress?: string;
        displayName?: string;
      };
    }>;
  };
}

interface InnerMapProps {
  selectedHub: ServiceAreaHub;
  onSelectHub: (hub: ServiceAreaHub) => void;
  searchedLocation: { lat: number; lng: number; address: string } | null;
  onSelectSearchedLocation: (loc: { lat: number; lng: number; address: string }) => void;
}

function ServiceAreasMapInner({
  selectedHub,
  onSelectHub,
  searchedLocation,
  onSelectSearchedLocation,
}: InnerMapProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const { openAssistantWithPrompt, trackEvent } = useAppContext();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestionResult[]>([]);
  const [infoOpenId, setInfoOpenId] = useState<string | null>(selectedHub.id);
  const [searchError, setSearchError] = useState('');
  const sessionTokenRef = useRef<unknown>(null);

  useEffect(() => {
    if (map) {
      map.panTo({ lat: selectedHub.lat, lng: selectedHub.lng });
    }
  }, [map, selectedHub]);

  const [trackedHubId, setTrackedHubId] = useState(selectedHub.id);
  if (selectedHub.id !== trackedHubId) {
    setTrackedHubId(selectedHub.id);
    setInfoOpenId(selectedHub.id);
  }

  useEffect(() => {
    if (!placesLib || !query.trim() || query.trim().length < 3) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const lib = placesLib as unknown as {
          AutocompleteSessionToken: new () => unknown;
          AutocompleteSuggestion: {
            fetchAutocompleteSuggestions: (req: Record<string, unknown>) => Promise<{
              suggestions?: Array<{
                placePrediction?: {
                  placeId?: string;
                  text?: { toString: () => string };
                  mainText?: { toString: () => string };
                  secondaryText?: { toString: () => string };
                  toPlace: SuggestionResult['toPlace'];
                };
              }>;
            }>;
          };
        };

        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new lib.AutocompleteSessionToken();
        }

        const resp = await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['us'],
          locationBias: {
            center: BUSINESS_INFO.coordinates,
            radius: 50000,
          },
        });

        const nextList: SuggestionResult[] = [];
        for (const item of resp.suggestions ?? []) {
          const pred = item.placePrediction;
          if (!pred) continue;
          nextList.push({
            id: pred.placeId || Math.random().toString(36).slice(2),
            mainText: pred.mainText?.toString() || pred.text?.toString() || '',
            secondaryText: pred.secondaryText?.toString() || '',
            fullText: pred.text?.toString() || '',
            toPlace: pred.toPlace.bind(pred),
          });
        }
        setSuggestions(nextList.slice(0, 5));
        setSearchError('');
      } catch {
        setSuggestions([]);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [placesLib, query]);

  const handleChooseSuggestion = async (item: SuggestionResult) => {
    try {
      const place = item.toPlace();
      const { place: details } = await place.fetchFields({
        fields: ['location', 'formattedAddress', 'displayName'],
      });
      if (details.location) {
        const lat = details.location.lat();
        const lng = details.location.lng();
        const address = details.formattedAddress || item.fullText;
        onSelectSearchedLocation({ lat, lng, address });
        setQuery(address);
        setSuggestions([]);
        setInfoOpenId('searched-pin');
        if (map) {
          map.panTo({ lat, lng });
          map.setZoom(13);
        }
        const lib = placesLib as unknown as {
          AutocompleteSessionToken: new () => unknown;
        };
        if (lib?.AutocompleteSessionToken) {
          sessionTokenRef.current = new lib.AutocompleteSessionToken();
        }
      }
    } catch {
      setSearchError('Could not load details for that address.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Modern Places API (New) Address Search */}
      <div className="relative">
        <label htmlFor="service-area-address-search" className="sr-only">
          Search a pickup street or intersection near Lake Stevens
        </label>
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="service-area-address-search"
            type="text"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              if (val.trim().length < 3) {
                setSuggestions([]);
              }
            }}
            placeholder="Check a pickup address in Snohomish County (e.g., Lundeen Pkwy, Lake Stevens)…"
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-[#101D31] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
          />
        </div>

        {suggestions.length > 0 && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-slate-200 rounded-lg shadow-xl divide-y divide-slate-100 overflow-hidden"
          >
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => void handleChooseSuggestion(s)}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors flex items-start gap-2.5"
                >
                  <MapPin className="w-4 h-4 text-[#E7A52D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-medium text-[#101D31]">
                      {s.mainText}
                    </span>
                    {s.secondaryText && (
                      <span className="block text-xs text-slate-500">{s.secondaryText}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {searchError && <p className="text-xs text-red-700 mt-1">{searchError}</p>}
      </div>

      <div className="h-[420px] sm:h-[480px] rounded-xl overflow-hidden border border-slate-200 shadow-md bg-slate-100">
        <Map
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={BUSINESS_INFO.coordinates}
          defaultZoom={10}
          gestureHandling="cooperative"
          mapTypeControl={false}
          streetViewControl={false}
        >
          {SERVICE_AREAS.map((hub) => {
            const isPrimary = hub.id === 'lake-stevens';
            return (
              <AdvancedMarker
                key={hub.id}
                position={{ lat: hub.lat, lng: hub.lng }}
                title={hub.name}
                onClick={() => {
                  onSelectHub(hub);
                  setInfoOpenId(hub.id);
                }}
              >
                <Pin
                  background={isPrimary ? '#E7A52D' : '#101D31'}
                  borderColor="#FFFFFF"
                  glyphColor={isPrimary ? '#101D31' : '#E7A52D'}
                />
              </AdvancedMarker>
            );
          })}

          {searchedLocation && (
            <AdvancedMarker
              position={{ lat: searchedLocation.lat, lng: searchedLocation.lng }}
              title="Checked Pickup Location"
              onClick={() => setInfoOpenId('searched-pin')}
            >
              <Pin background="#047857" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
            </AdvancedMarker>
          )}

          {SERVICE_AREAS.map((hub) =>
            infoOpenId === hub.id ? (
              <InfoWindow
                key={`iw-${hub.id}`}
                position={{ lat: hub.lat, lng: hub.lng }}
                onCloseClick={() => setInfoOpenId(null)}
              >
                <div className="max-w-[230px] p-1 text-[#101D31] space-y-1.5">
                  <h3 className="font-bold text-sm leading-tight">{hub.name}</h3>
                  <p className="text-xs text-slate-600">{hub.corridors}</p>
                  <p className="text-xs text-slate-700">{hub.notes}</p>
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openAssistantWithPrompt(
                          `I need assistance near ${hub.name} (${hub.corridors}).`
                        )
                      }
                      className="inline-flex items-center gap-1 bg-[#101D31] text-white text-xs font-semibold px-2.5 py-1.5 rounded"
                    >
                      <MessageSquare className="w-3 h-3 text-[#E7A52D]" aria-hidden="true" />
                      <span>Request Here</span>
                    </button>
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      onClick={() => trackEvent('call_click')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D31] underline"
                    >
                      <Phone className="w-3 h-3" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              </InfoWindow>
            ) : null
          )}

          {searchedLocation && infoOpenId === 'searched-pin' && (
            <InfoWindow
              position={{ lat: searchedLocation.lat, lng: searchedLocation.lng }}
              onCloseClick={() => setInfoOpenId(null)}
            >
              <div className="max-w-[240px] p-1 text-[#101D31] space-y-1.5">
                <h3 className="font-bold text-sm leading-tight">Selected Pickup Address</h3>
                <p className="text-xs text-slate-700">{searchedLocation.address}</p>
                <button
                  type="button"
                  onClick={() =>
                    openAssistantWithPrompt(
                      `I need roadside or towing assistance at ${searchedLocation.address}.`
                    )
                  }
                  className="inline-flex items-center gap-1 bg-[#E7A52D] text-[#101D31] text-xs font-semibold px-2.5 py-1.5 rounded"
                >
                  <Navigation className="w-3 h-3" aria-hidden="true" />
                  <span>Book From This Address</span>
                </button>
              </div>
            </InfoWindow>
          )}
        </Map>
      </div>
    </div>
  );
}

export function ServiceAreasMap() {
  const [apiKey, setApiKey] = useState<string>('');
  const [loaded, setLoaded] = useState(false);
  const [selectedHub, setSelectedHub] = useState<ServiceAreaHub>(SERVICE_AREAS[0]);
  const [searchedLocation, setSearchedLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/maps-config', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: { apiKey?: string }) => {
        if (!active) return;
        setApiKey(data.apiKey || '');
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-2">
            Snohomish County Coverage
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101D31] tracking-tight">
            Lake Stevens & Surrounding Service Areas
          </h2>
          <p className="mt-3 text-base text-slate-700 leading-relaxed">
            Based at {BUSINESS_INFO.shortAddress}, ZNT Towing serves Lake Stevens and nearby Snohomish County corridors. Select any marker or search a pickup street below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            {SERVICE_AREAS.map((hub) => {
              const active = selectedHub.id === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedHub(hub)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#101D31] text-white border-[#101D31]'
                      : 'bg-[#F4F6F8] text-[#101D31] border-slate-200 hover:border-[#29394D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm">{hub.name}</span>
                    <MapPin
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#E7A52D]' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className={`text-xs mt-1 ${
                      active ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {hub.corridors}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            {loaded && apiKey ? (
              <APIProvider
                apiKey={apiKey}
                libraries={['marker', 'places']}
                language="en"
                region="US"
              >
                <ServiceAreasMapInner
                  selectedHub={selectedHub}
                  onSelectHub={setSelectedHub}
                  searchedLocation={searchedLocation}
                  onSelectSearchedLocation={setSearchedLocation}
                />
              </APIProvider>
            ) : (
              <div className="h-[480px] rounded-xl border border-slate-200 bg-[#F4F6F8] flex flex-col items-center justify-center p-6 text-center space-y-2">
                <MapPin className="w-7 h-7 text-[#29394D]" aria-hidden="true" />
                <p className="font-semibold text-sm text-[#101D31]">
                  {loaded
                    ? 'Interactive Google Map configuration pending'
                    : 'Loading Lake Stevens interactive coverage map…'}
                </p>
                <p className="text-xs text-slate-600 max-w-md">
                  Serving Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls. Call {BUSINESS_INFO.phoneDisplay} for immediate assistance.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
