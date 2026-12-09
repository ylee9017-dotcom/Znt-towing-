export const BUSINESS_INFO = {
  name: 'ZNT Towing',
  phoneDisplay: '+1 (425) 524-8826',
  phoneHref: 'tel:+14255248826',
  address: '11324 21st Pl NE, Lake Stevens, WA 98258, USA',
  shortAddress: '11324 21st Pl NE, Lake Stevens, WA 98258',
  hours: '24 hours, 7 days',
  primaryLocation: 'Lake Stevens, Washington',
  yelpUrl: 'https://www.yelp.com/biz/znt-towing-lake-stevens?osq=Towing',
  tagline: "Stranded? We're Here to Get You Moving.",
  timezone: 'America/Los_Angeles',
  coordinates: {
    lat: 48.0195,
    lng: -122.0785,
  },
} as const;

export type ServiceCategory = 'towing' | 'roadside';

export interface TowingServiceItem {
  slug: string;
  name: string;
  category: ServiceCategory;
  shortDescription: string;
  detailedDescription: string;
  requiresDestination: boolean;
  typicalSituations: string[];
  image: string;
  defaultEnabled: boolean;
}

export const SERVICE_CATALOG: TowingServiceItem[] = [
  {
    slug: 'vehicle-towing',
    name: 'Vehicle Towing',
    category: 'towing',
    shortDescription:
      'Safe local vehicle towing from Lake Stevens neighborhoods, parking lots, and Snohomish County roadways.',
    detailedDescription:
      'Request transport for inoperable cars, sedans, SUVs, and light trucks to a repair shop, dealership, or home address. Confirm pickup and destination details with our team before dispatch.',
    requiresDestination: true,
    typicalSituations: [
      'Mechanical failure or stalling on local roads',
      'Non-running vehicle relocation to a service facility',
      'Scheduled transfer between residence and repair shop',
    ],
    image: '/images/hero-flatbed.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'emergency-towing',
    name: 'Emergency Towing',
    category: 'towing',
    shortDescription:
      '24/7 towing request intake for urgent breakdowns and disabled vehicles across Lake Stevens and nearby corridors.',
    detailedDescription:
      'When your vehicle cannot be driven safely, submit an urgent towing request online or call directly. If anyone is injured or in immediate danger on a roadway, contact 911 or local emergency services first.',
    requiresDestination: true,
    typicalSituations: [
      'Sudden breakdown on SR 9, US 2, or I-5 corridors',
      'Disabled vehicle blocking a driveway or shoulder',
      'Late-night or weekend urgent towing requests',
    ],
    image: '/images/service-recovery.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'vehicle-transport',
    name: 'Vehicle Transport',
    category: 'towing',
    shortDescription:
      'Point-to-point vehicle hauling for project cars, non-running purchases, and scheduled regional moves.',
    detailedDescription:
      'Coordinate planned vehicle transport between residences, auction pickup points, and repair shops throughout Snohomish County and surrounding Washington communities.',
    requiresDestination: true,
    typicalSituations: [
      'Moving a newly purchased or non-registered vehicle',
      'Transferring a vehicle between home and specialty shop',
      'Scheduled daytime vehicle relocation',
    ],
    image: '/images/service-transport.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'roadside-assistance',
    name: 'Roadside Assistance',
    category: 'roadside',
    shortDescription:
      'General roadside support when your vehicle is immobilized and needs on-site evaluation or assistance.',
    detailedDescription:
      'Describe what happened and where your vehicle is located. ZNT Towing will review your request and confirm whether on-site roadside assistance or a tow is the right fit.',
    requiresDestination: false,
    typicalSituations: [
      'Unexpected dashboard warning lights or sudden stop',
      'Vehicle stuck in a driveway or parking stall',
      'Uncertain whether on-site help or a tow is needed',
    ],
    image: '/images/service-tire-fuel.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'jump-start-assistance',
    name: 'Jump-Start Assistance',
    category: 'roadside',
    shortDescription:
      'Battery boost assistance when your car will not crank in a driveway, workplace lot, or roadside pullout.',
    detailedDescription:
      'Request battery jump-start assistance for dead or weak 12V batteries. Share your vehicle make, model, year, and parking accessibility so we can prepare appropriately.',
    requiresDestination: false,
    typicalSituations: [
      'Interior or headlights left on overnight',
      'Cold Pacific Northwest morning no-start condition',
      'Clicking starter or dim dashboard electronics',
    ],
    image: '/images/service-jumpstart.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'flat-tire-assistance',
    name: 'Flat Tire Assistance',
    category: 'roadside',
    shortDescription:
      'Help with spare tire installation or getting your vehicle safely moved if no usable spare is available.',
    detailedDescription:
      'Let us know if you have a serviceable spare tire and wheel lock key, or if the vehicle needs towing to a tire shop.',
    requiresDestination: false,
    typicalSituations: [
      'Puncture or sidewall blowout on local roads',
      'Damaged rim or missing lug wrench',
      'Safe spare swap in a parking lot or shoulder',
    ],
    image: '/images/service-tire-fuel.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'fuel-delivery',
    name: 'Fuel Delivery',
    category: 'roadside',
    shortDescription:
      'Emergency fuel delivery when you run out of gas before reaching a station near Lake Stevens.',
    detailedDescription:
      'Request emergency fuel delivery with your exact location and fuel type (regular unleaded, premium, or diesel) so we can review and confirm your request.',
    requiresDestination: false,
    typicalSituations: [
      'Ran dry on SR 9 or highway off-ramps',
      'Inaccurate fuel gauge reading',
      'Stranded in a commercial lot after hours',
    ],
    image: '/images/service-tire-fuel.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'vehicle-lockout',
    name: 'Vehicle Lockout',
    category: 'roadside',
    shortDescription:
      'Lockout assistance when keys are locked inside the cabin or trunk of your vehicle.',
    detailedDescription:
      'Share your vehicle year, make, model, and location to request non-destructive vehicle entry assistance. Photo ID and vehicle registration verification may be required on site.',
    requiresDestination: false,
    typicalSituations: [
      'Keys locked inside the passenger cabin',
      'Fob battery failed with keys locked in trunk',
      'Accidental lock during errands or school pickup',
    ],
    image: '/images/service-jumpstart.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'vehicle-diagnostics',
    name: 'Vehicle Diagnostics',
    category: 'roadside',
    shortDescription:
      'Preliminary on-site check to help determine whether your vehicle needs a tow or basic roadside help.',
    detailedDescription:
      'Request preliminary vehicle diagnostics information when experiencing no-start or warning indicator issues. Final mechanical repairs are performed by qualified repair facilities.',
    requiresDestination: false,
    typicalSituations: [
      'Check engine light or sudden no-crank condition',
      'Determining battery vs. alternator or starter issue',
      'Evaluating whether a tow to a shop is required',
    ],
    image: '/images/service-jumpstart.jpg',
    defaultEnabled: true,
  },
];

export interface ServiceAreaHub {
  id: string;
  name: string;
  county: string;
  corridors: string;
  lat: number;
  lng: number;
  notes: string;
}

export const SERVICE_AREAS: ServiceAreaHub[] = [
  {
    id: 'lake-stevens',
    name: 'Lake Stevens (Primary Base)',
    county: 'Snohomish County',
    corridors: 'SR 9, SR 204, Frontier Village, Lundeen Pkwy',
    lat: 48.0195,
    lng: -122.0785,
    notes: 'Listed address: 11324 21st Pl NE, Lake Stevens, WA 98258.',
  },
  {
    id: 'marysville',
    name: 'Marysville, WA',
    county: 'Snohomish County',
    corridors: 'I-5, State Ave, Smokey Point Blvd, SR 528',
    lat: 48.0518,
    lng: -122.1771,
    notes: 'Neighboring coverage north and west of Lake Stevens.',
  },
  {
    id: 'everett',
    name: 'Everett, WA',
    county: 'Snohomish County',
    corridors: 'I-5, US 2 Trestle, Evergreen Way, Broadway',
    lat: 47.979,
    lng: -122.2021,
    notes: 'West across the US 2 trestle and Hewitt Ave corridor.',
  },
  {
    id: 'snohomish',
    name: 'Snohomish, WA',
    county: 'Snohomish County',
    corridors: 'SR 9, Bickford Ave, US 2, Avenue D',
    lat: 47.9129,
    lng: -122.0982,
    notes: 'South along SR 9 and historic Snohomish corridors.',
  },
  {
    id: 'monroe',
    name: 'Monroe, WA',
    county: 'Snohomish County',
    corridors: 'US 2, SR 522, Fryelands Blvd',
    lat: 47.8554,
    lng: -121.971,
    notes: 'East along US 2 and the Skykomish Valley gateway.',
  },
  {
    id: 'arlington',
    name: 'Arlington, WA',
    county: 'Snohomish County',
    corridors: 'SR 9, I-5, Smokey Point, Olympic Ave',
    lat: 48.1987,
    lng: -122.1251,
    notes: 'Northbound SR 9 and Smokey Point commercial corridor.',
  },
  {
    id: 'granite-falls',
    name: 'Granite Falls, WA',
    county: 'Snohomish County',
    corridors: 'SR 92, Mountain Loop Hwy',
    lat: 48.0837,
    lng: -121.9693,
    notes: 'Northeast along SR 92 from Lake Stevens.',
  },
];

export type EnabledServicesMap = Record<string, boolean>;

export interface BusinessSettings {
  demoMode: boolean;
  emailNotificationsEnabled: boolean;
  emailProviderStatus: string;
  enabledServices: EnabledServicesMap;
  updatedBy?: string;
  updatedAt?: string;
}

export function getDefaultEnabledServices(): EnabledServicesMap {
  const map: EnabledServicesMap = {};
  for (const s of SERVICE_CATALOG) {
    map[s.slug] = s.defaultEnabled;
  }
  return map;
}

export function getDefaultBusinessSettings(): BusinessSettings {
  const envDemo = process.env.DEMO_MODE;
  const demoMode = envDemo ? envDemo.toLowerCase() === 'true' : true;
  const hasEmailProvider = Boolean(
    process.env.RESEND_API_KEY && process.env.OWNER_NOTIFICATION_EMAIL
  );
  return {
    demoMode,
    emailNotificationsEnabled: hasEmailProvider,
    emailProviderStatus: hasEmailProvider
      ? 'Resend API configured (pending live test)'
      : 'Not configured (connect RESEND_API_KEY & OWNER_NOTIFICATION_EMAIL)',
    enabledServices: getDefaultEnabledServices(),
  };
}

export function formatBusinessDateTime(isoOrDate: string | Date | number): string {
  try {
    const date = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(date.getTime())) return 'Pending timestamp';
    return new Intl.DateTimeFormat('en-US', {
      timeZone: BUSINESS_INFO.timezone,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return 'Pending timestamp';
  }
}

export function getBusinessDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_INFO.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}${month}${day}`;
}

export function getBusinessTodayIso(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_INFO.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function generateBookingId(date: Date = new Date()): string {
  const datePart = getBusinessDateKey(date);
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(6);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `ZNT-${datePart}-${suffix}`;
}
