'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Phone, Search } from 'lucide-react';
import {
  BUSINESS_INFO,
  getBusinessTodayIso,
  SERVICE_CATALOG,
} from '@/lib/business';
import { isTowingOrTransportService, VEHICLE_TYPES } from '@/lib/validation';
import { useAppContext } from './AppProviders';

interface BookingFormProps {
  initialService?: string;
}

interface StatusLookupResult {
  bookingId: string;
  status: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  isDemo: boolean;
  createdAtPacific: string;
  updatedAtPacific: string;
}

export function BookingForm({ initialService }: BookingFormProps) {
  const { settings, trackEvent } = useAppContext();

  const availableServices = SERVICE_CATALOG.filter(
    (s) => settings.enabledServices[s.slug] !== false
  );

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(
    initialService || availableServices[0]?.name || 'Vehicle Towing'
  );
  const [vehicleYear, setVehicleYear] = useState('');
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleType, setVehicleType] = useState<string>(VEHICLE_TYPES[0]);
  const [pickupAddress, setPickupAddress] = useState('');
  const [destination, setDestination] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => getBusinessTodayIso());
  const [preferredTime, setPreferredTime] = useState('ASAP');
  const [problemDescription, setProblemDescription] = useState('');

  const [formStarted, setFormStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<{
    bookingId: string;
    status: string;
    isDemo: boolean;
    notice: string;
  } | null>(null);

  // Status Lookup state
  const [lookupId, setLookupId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<StatusLookupResult | null>(null);

  const [trackedInitialService, setTrackedInitialService] = useState(initialService);
  if (initialService && initialService !== trackedInitialService) {
    setTrackedInitialService(initialService);
    setService(initialService);
  }

  const markStarted = () => {
    if (!formStarted) {
      setFormStarted(true);
      trackEvent('booking_form_start', service);
    }
  };

  const destinationRequired = isTowingOrTransportService(service);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          service,
          vehicleMake,
          vehicleModel,
          vehicleYear,
          vehicleType,
          pickupAddress,
          destination,
          preferredDate,
          preferredTime,
          problemDescription,
          source: 'web_form',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.fields) {
          setFieldErrors(data.fields);
        }
        setSubmitError(
          data.error ||
            `Could not submit your booking request. Please call ${BUSINESS_INFO.phoneDisplay}.`
        );
        return;
      }

      setCreatedBooking({
        bookingId: data.bookingId,
        status: data.status,
        isDemo: Boolean(data.isDemo),
        notice: data.notice,
      });
      setLookupId(data.bookingId);
    } catch {
      setSubmitError(
        `Network error while submitting your request. Please call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (!cleaned) return;
    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);

    try {
      const res = await fetch(
        `/api/bookings/status?bookingId=${encodeURIComponent(cleaned)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Booking reference not found.');
        return;
      }
      setLookupResult(data.booking);
    } catch {
      setLookupError('Unable to check status right now.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div id="booking-form" className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-1">
            Online Request Form
          </p>
          <h2 className="font-display text-3xl font-bold text-[#101D31]">
            Submit a Towing or Roadside Request
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Requests enter our queue as <strong>Pending</strong> and are not confirmed dispatches until ZNT Towing reviews and confirms with you.
          </p>
        </div>

        {createdBooking ? (
          <div
            data-testid="booking-form-success"
            className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 space-y-3"
          >
            <div className="flex items-center gap-2.5 text-emerald-900">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" aria-hidden="true" />
              <h3 className="font-display text-2xl font-bold">
                Request Saved — Pending Review
              </h3>
            </div>
            <p className="text-sm text-emerald-950">
              Booking Reference:{' '}
              <span className="font-mono font-bold text-[#101D31] tabular-nums">
                {createdBooking.bookingId}
              </span>
            </p>
            <p className="text-sm text-emerald-900 leading-relaxed">{createdBooking.notice}</p>
            {createdBooking.isDemo && (
              <p className="text-xs font-medium text-amber-900 bg-amber-100 border border-amber-200 rounded px-3 py-2">
                Demo Mode is active: this request is labeled isDemo=true and does not trigger real dispatch alerts.
              </p>
            )}
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setCreatedBooking(null);
                  setProblemDescription('');
                }}
                className="text-xs font-semibold bg-[#101D31] text-white px-4 py-2 rounded-md"
              >
                Submit Another Request
              </button>
              <a
                href={BUSINESS_INFO.phoneHref}
                onClick={() => trackEvent('call_click')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold border border-slate-300 bg-white text-[#101D31] px-4 py-2 rounded-md tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} onFocus={markStarted} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bf-name"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Customer Name *
                </label>
                <input
                  id="bf-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
                {fieldErrors.customerName && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.customerName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bf-phone"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Contact Phone *
                </label>
                <input
                  id="bf-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(425) 555-0199"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bf-service"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Requested Service *
                </label>
                <select
                  id="bf-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                >
                  {availableServices.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.service && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.service}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bf-vtype"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Vehicle Type *
                </label>
                <select
                  id="bf-vtype"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                >
                  {VEHICLE_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="bf-year"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Vehicle Year *
                </label>
                <input
                  id="bf-year"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={vehicleYear}
                  onChange={(e) => setVehicleYear(e.target.value)}
                  placeholder="2021"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
                {fieldErrors.vehicleYear && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.vehicleYear}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bf-make"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Vehicle Make *
                </label>
                <input
                  id="bf-make"
                  type="text"
                  required
                  value={vehicleMake}
                  onChange={(e) => setVehicleMake(e.target.value)}
                  placeholder="Toyota"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
                {fieldErrors.vehicleMake && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.vehicleMake}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bf-model"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Vehicle Model *
                </label>
                <input
                  id="bf-model"
                  type="text"
                  required
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="RAV4"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
                {fieldErrors.vehicleModel && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.vehicleModel}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="bf-pickup"
                className="block text-xs font-semibold text-[#101D31] mb-1"
              >
                Pickup Location or Cross Street *
              </label>
              <input
                id="bf-pickup"
                type="text"
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Street address, highway exit, or intersection in Lake Stevens, WA"
                className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
              />
              {fieldErrors.pickupAddress && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.pickupAddress}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="bf-destination"
                className="block text-xs font-semibold text-[#101D31] mb-1"
              >
                Destination Address {destinationRequired ? '*' : '(Optional for Roadside)'}
              </label>
              <input
                id="bf-destination"
                type="text"
                required={destinationRequired}
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={
                  destinationRequired
                    ? 'Repair shop, dealership, or drop-off address'
                    : 'Leave blank if on-site roadside assistance only'
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
              />
              {fieldErrors.destination && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.destination}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bf-date"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Preferred Date *
                </label>
                <input
                  id="bf-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
              </div>

              <div>
                <label
                  htmlFor="bf-time"
                  className="block text-xs font-semibold text-[#101D31] mb-1"
                >
                  Preferred Time *
                </label>
                <input
                  id="bf-time"
                  type="text"
                  required
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  placeholder="ASAP or 14:30"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="bf-problem"
                className="block text-xs font-semibold text-[#101D31] mb-1"
              >
                Description of the Problem *
              </label>
              <textarea
                id="bf-problem"
                rows={3}
                required
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Describe vehicle symptoms, wheel/parking clearance, or whether keys are accessible."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
              />
              {fieldErrors.problemDescription && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.problemDescription}</p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-900 rounded-md p-3 text-xs flex items-center justify-between gap-2"
              >
                <span>{submitError}</span>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="font-semibold underline shrink-0 tabular-nums"
                >
                  Call {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#E7A52D] hover:bg-[#f0b342] disabled:opacity-60 text-[#101D31] font-bold text-sm rounded-md px-5 py-3 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Saving Request…</span>
                </>
              ) : (
                <span>Submit Pending Booking Request</span>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Companion Status Lookup & Direct Contact Card */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-7 border border-[#29394D]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D] mb-1">
            Status Tracker
          </p>
          <h3 className="font-display text-2xl font-bold text-white">
            Check Booking Request Status
          </h3>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Enter your unique booking reference ID (for example, ZNT-20261208-XXXXXX) to check current review status. No personal details are exposed publicly.
          </p>

          <form onSubmit={handleStatusLookup} className="mt-4 flex gap-2">
            <label htmlFor="status-lookup-input" className="sr-only">
              Booking Reference ID
            </label>
            <input
              id="status-lookup-input"
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="ZNT-YYYYMMDD-XXXXXX"
              className="flex-1 min-h-[42px] px-3 py-2 text-sm bg-[#0B1424] border border-[#29394D] rounded-md text-white placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="min-h-[42px] inline-flex items-center gap-1.5 bg-[#E7A52D] text-[#101D31] font-semibold text-xs px-4 py-2 rounded-md shrink-0"
            >
              {lookupLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Check</span>
            </button>
          </form>

          {lookupError && (
            <p className="mt-3 text-xs text-amber-300">{lookupError}</p>
          )}

          {lookupResult && (
            <div
              data-testid="status-lookup-result"
              className="mt-4 bg-[#192942] border border-[#29394D] rounded-lg p-4 text-xs space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sm text-white tabular-nums">
                  {lookupResult.bookingId}
                </span>
                <span className="uppercase tracking-wider font-bold text-[#E7A52D]">
                  {lookupResult.status}
                </span>
              </div>
              <p className="text-slate-200">
                Service: <strong className="text-white">{lookupResult.service}</strong>
              </p>
              <p className="text-slate-300 tabular-nums">
                Requested: {lookupResult.preferredDate} · {lookupResult.preferredTime}
              </p>
              <p className="text-slate-400 tabular-nums">
                Updated: {lookupResult.updatedAtPacific}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="font-display text-2xl font-bold text-[#101D31]">
            Prefer to Speak Directly?
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            For urgent roadside situations or immediate confirmation questions, call ZNT Towing directly. If anyone is injured or in immediate danger on a roadway, dial 911 first.
          </p>
          <a
            href={BUSINESS_INFO.phoneHref}
            onClick={() => trackEvent('call_click')}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#101D31] hover:bg-[#29394D] text-white font-semibold text-sm rounded-md px-4 py-2.5 transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
            <span>Call {BUSINESS_INFO.phoneDisplay}</span>
          </a>
          <div className="pt-2 text-xs text-slate-600 space-y-1">
            <p>Address: {BUSINESS_INFO.address}</p>
            <p>Listed operating hours: {BUSINESS_INFO.hours}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
