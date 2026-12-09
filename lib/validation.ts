import { EnabledServicesMap, SERVICE_CATALOG } from './business';

export const BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'contacted',
  'declined',
  'completed',
  'cancelled',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_SOURCES = ['ai_chatbot', 'web_form', 'demo_seed'] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number];

export const VEHICLE_TYPES = [
  'Sedan',
  'SUV / Crossover',
  'Pickup Truck',
  'Van / Minivan',
  'Coupe / Sports',
  'Motorcycle',
  'Commercial Van / Box',
  'Other',
] as const;

export const ANALYTICS_EVENT_TYPES = [
  'homepage_visit',
  'service_page_view',
  'call_click',
  'chatbot_open',
  'chatbot_conversation',
  'booking_form_start',
  'booking_submission',
  'booking_success',
] as const;

export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

export const FIELD_LIMITS = {
  idMax: 128,
  idRegex: /^[a-zA-Z0-9_-]+$/,
  bookingIdMin: 4,
  bookingIdMax: 64,
  customerNameMin: 1,
  customerNameMax: 120,
  phoneMin: 7,
  phoneMax: 40,
  serviceMin: 2,
  serviceMax: 80,
  vehicleMakeMin: 1,
  vehicleMakeMax: 60,
  vehicleModelMin: 1,
  vehicleModelMax: 80,
  vehicleYearMin: 2,
  vehicleYearMax: 10,
  vehicleTypeMin: 2,
  vehicleTypeMax: 60,
  pickupAddressMin: 3,
  pickupAddressMax: 240,
  destinationMax: 240,
  preferredDateMin: 4,
  preferredDateMax: 20,
  preferredTimeMin: 2,
  preferredTimeMax: 20,
  problemDescriptionMin: 3,
  problemDescriptionMax: 1000,
  chatSessionIdMax: 128,
  internalNotesMax: 2000,
  calendarEventIdMax: 256,
} as const;

export interface BookingInput {
  customerName: string;
  phone: string;
  service: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: string;
  vehicleType: string;
  pickupAddress: string;
  destination: string;
  preferredDate: string;
  preferredTime: string;
  problemDescription: string;
  chatSessionId?: string;
  source?: BookingSource;
}

export interface ValidatedBookingInput {
  customerName: string;
  phone: string;
  service: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: string;
  vehicleType: string;
  pickupAddress: string;
  destination: string;
  preferredDate: string;
  preferredTime: string;
  problemDescription: string;
  chatSessionId: string;
  source: BookingSource;
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

export function isTowingOrTransportService(serviceName: string): boolean {
  const lower = serviceName.toLowerCase();
  if (
    lower.includes('tow') ||
    lower.includes('transport') ||
    lower.includes('hauling')
  ) {
    return true;
  }
  const matched = SERVICE_CATALOG.find(
    (s) => s.name.toLowerCase() === lower || s.slug === lower
  );
  return matched ? matched.requiresDestination : false;
}

export function findMatchingService(serviceName: string) {
  const lower = serviceName.trim().toLowerCase();
  return SERVICE_CATALOG.find(
    (s) => s.name.toLowerCase() === lower || s.slug.toLowerCase() === lower
  );
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 && phone.length <= FIELD_LIMITS.phoneMax;
}

export function validateBookingPayload(
  raw: Partial<BookingInput>,
  enabledServices?: EnabledServicesMap
):
  | { valid: true; data: ValidatedBookingInput }
  | { valid: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const customerName = sanitizeText(raw.customerName, FIELD_LIMITS.customerNameMax);
  const phone = sanitizeText(raw.phone, FIELD_LIMITS.phoneMax);
  const service = sanitizeText(raw.service, FIELD_LIMITS.serviceMax);
  const vehicleMake = sanitizeText(raw.vehicleMake, FIELD_LIMITS.vehicleMakeMax);
  const vehicleModel = sanitizeText(raw.vehicleModel, FIELD_LIMITS.vehicleModelMax);
  const vehicleYear = sanitizeText(raw.vehicleYear, FIELD_LIMITS.vehicleYearMax);
  const vehicleType = sanitizeText(raw.vehicleType, FIELD_LIMITS.vehicleTypeMax);
  const pickupAddress = sanitizeText(raw.pickupAddress, FIELD_LIMITS.pickupAddressMax);
  const destination = sanitizeText(raw.destination ?? '', FIELD_LIMITS.destinationMax);
  const preferredDate = sanitizeText(raw.preferredDate, FIELD_LIMITS.preferredDateMax);
  const preferredTime = sanitizeText(raw.preferredTime, FIELD_LIMITS.preferredTimeMax);
  const problemDescription = sanitizeText(
    raw.problemDescription,
    FIELD_LIMITS.problemDescriptionMax
  );
  const rawSessionId = sanitizeText(raw.chatSessionId ?? '', FIELD_LIMITS.chatSessionIdMax);
  const chatSessionId = FIELD_LIMITS.idRegex.test(rawSessionId) ? rawSessionId : '';
  const source: BookingSource =
    raw.source && BOOKING_SOURCES.includes(raw.source) ? raw.source : 'web_form';

  if (customerName.length < FIELD_LIMITS.customerNameMin) {
    errors.customerName = 'Please enter your name.';
  }
  if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid contact phone number (7 to 15 digits).';
  }
  if (service.length < FIELD_LIMITS.serviceMin) {
    errors.service = 'Please select a requested service.';
  } else if (enabledServices) {
    const matched = findMatchingService(service);
    if (matched && enabledServices[matched.slug] === false) {
      errors.service = `${matched.name} is currently unavailable in business settings.`;
    }
  }

  if (vehicleMake.length < FIELD_LIMITS.vehicleMakeMin) {
    errors.vehicleMake = 'Please enter the vehicle make.';
  }
  if (vehicleModel.length < FIELD_LIMITS.vehicleModelMin) {
    errors.vehicleModel = 'Please enter the vehicle model.';
  }
  if (vehicleYear.length < FIELD_LIMITS.vehicleYearMin || !/^\d{4}$/.test(vehicleYear)) {
    errors.vehicleYear = 'Please enter a 4-digit vehicle year.';
  }
  if (vehicleType.length < FIELD_LIMITS.vehicleTypeMin) {
    errors.vehicleType = 'Please select or enter the vehicle type.';
  }
  if (pickupAddress.length < FIELD_LIMITS.pickupAddressMin) {
    errors.pickupAddress = 'Please enter the pickup location or cross street.';
  }
  if (isTowingOrTransportService(service) && destination.length < 3) {
    errors.destination = 'Destination address is required for towing and transport requests.';
  }
  if (preferredDate.length < FIELD_LIMITS.preferredDateMin) {
    errors.preferredDate = 'Please provide a preferred service date.';
  }
  if (preferredTime.length < FIELD_LIMITS.preferredTimeMin) {
    errors.preferredTime = 'Please provide a preferred service time.';
  }
  if (problemDescription.length < FIELD_LIMITS.problemDescriptionMin) {
    errors.problemDescription = 'Please briefly describe the vehicle issue.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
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
      chatSessionId,
      source,
    },
  };
}

export function detectImmediateDanger(message: string): boolean {
  const lower = message.toLowerCase();
  const dangerPatterns = [
    /\binjured\b/,
    /\binjury\b/,
    /\bbleeding\b/,
    /\bunconscious\b/,
    /\bon fire\b/,
    /\bsmoke\b/,
    /\bflames\b/,
    /\btrapped\b/,
    /\bairbag\b/,
    /\b911\b/,
    /\bin danger\b/,
    /\blife[- ]threatening\b/,
    /\bhighway traffic\b/,
    /\blive lane\b/,
    /\bmiddle of (the )?(highway|freeway|road|i-?5|sr ?9)\b/,
  ];
  return dangerPatterns.some((re) => re.test(lower));
}
