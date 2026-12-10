'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  getBusinessTodayIso,
  SERVICE_CATALOG,
} from '@/lib/business';
import {
  isTowingOrTransportService,
  validateBookingPayload,
  VEHICLE_TYPES,
} from '@/lib/validation';
import { useAppContext } from './AppProviders';

interface BookingFormProps {
  initialService?: string;
}

interface PreparedRequestSummary {
  customerName: string;
  phone: string;
  service: string;
  vehicle: string;
  vehicleType: string;
  pickupAddress: string;
  destination: string;
  preferredDate: string;
  preferredTime: string;
  problemDescription: string;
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

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedRequest, setSubmittedRequest] =
    useState<PreparedRequestSummary | null>(null);
  const [copied, setCopied] = useState(false);

  const [trackedInitialService, setTrackedInitialService] = useState(initialService);
  if (initialService && initialService !== trackedInitialService) {
    setTrackedInitialService(initialService);
    setService(initialService);
  }

  const destinationRequired = isTowingOrTransportService(service);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setCopied(false);

    const validation = validateBookingPayload(
      {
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
      },
      settings.enabledServices
    );

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    const v = validation.data;
    setSubmittedRequest({
      customerName: v.customerName,
      phone: v.phone,
      service: v.service,
      vehicle: `${v.vehicleYear} ${v.vehicleMake} ${v.vehicleModel}`.trim(),
      vehicleType: v.vehicleType,
      pickupAddress: v.pickupAddress,
      destination: v.destination,
      preferredDate: v.preferredDate,
      preferredTime: v.preferredTime,
      problemDescription: v.problemDescription,
    });
  };

  const handleCopySummary = async () => {
    if (!submittedRequest || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    const lines = [
      `ZNT Towing Service Request Summary`,
      `Name: ${submittedRequest.customerName}`,
      `Phone: ${submittedRequest.phone}`,
      `Service: ${submittedRequest.service}`,
      `Vehicle: ${submittedRequest.vehicle} (${submittedRequest.vehicleType})`,
      `Pickup: ${submittedRequest.pickupAddress}`,
      submittedRequest.destination ? `Destination: ${submittedRequest.destination}` : '',
      `Timing: ${submittedRequest.preferredDate} · ${submittedRequest.preferredTime}`,
      `Issue: ${submittedRequest.problemDescription}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in sandbox; keep silent
    }
  };

  return (
    <div
      id="booking-form"
      className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-1">
            Service Request Preparation
          </p>
          <h2 className="font-display text-3xl font-bold text-[#101D31]">
            Organize Your Towing & Roadside Details
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Fill out your vehicle and location details below to prepare a clean summary before calling ZNT Towing directly.
          </p>
        </div>

        {submittedRequest ? (
          <div
            data-testid="booking-form-success"
            className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 text-emerald-900">
              <CheckCircle2
                className="w-6 h-6 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-display text-2xl font-bold">
                Request Summary Ready
              </h3>
            </div>

            <p className="text-sm text-emerald-950 leading-relaxed">
              Your details are organized below for quick reference. This website is a frontend interface preview and does not submit bookings automatically—please call{' '}
              <a
                href={BUSINESS_INFO.phoneHref}
                className="font-bold underline tabular-nums"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>{' '}
              to confirm dispatch directly with ZNT Towing.
            </p>

            <dl className="bg-white border border-emerald-200 rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">Customer</dt>
                <dd className="font-semibold text-[#101D31]">
                  {submittedRequest.customerName} · {submittedRequest.phone}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Requested Service</dt>
                <dd className="font-semibold text-[#101D31]">
                  {submittedRequest.service}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Vehicle</dt>
                <dd className="font-semibold text-[#101D31]">
                  {submittedRequest.vehicle} ({submittedRequest.vehicleType})
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Timing</dt>
                <dd className="font-semibold text-[#101D31] tabular-nums">
                  {submittedRequest.preferredDate} · {submittedRequest.preferredTime}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Pickup Location</dt>
                <dd className="font-semibold text-[#101D31]">
                  {submittedRequest.pickupAddress}
                </dd>
              </div>
              {submittedRequest.destination && (
                <div className="sm:col-span-2">
                  <dt className="text-slate-500">Destination</dt>
                  <dd className="font-semibold text-[#101D31]">
                    {submittedRequest.destination}
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Problem Description</dt>
                <dd className="font-medium text-[#101D31]">
                  {submittedRequest.problemDescription}
                </dd>
              </div>
            </dl>

            <div className="pt-1 flex flex-wrap gap-3">
              <a
                href={BUSINESS_INFO.phoneHref}
                onClick={() => trackEvent('call_click')}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] px-4 py-2.5 rounded-md transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold border border-slate-300 bg-white hover:border-[#101D31] text-[#101D31] px-4 py-2.5 rounded-md transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSubmittedRequest(null)}
                className="text-xs font-semibold bg-[#101D31] hover:bg-[#29394D] text-white px-4 py-2.5 rounded-md transition-colors"
              >
                Edit Details
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                {fieldErrors.preferredDate && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.preferredDate}</p>
                )}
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
                {fieldErrors.preferredTime && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.preferredTime}</p>
                )}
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
                <p className="text-xs text-red-700 mt-1">
                  {fieldErrors.problemDescription}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] font-bold text-sm rounded-md px-5 py-3 transition-colors"
            >
              <span>Prepare Request Summary</span>
            </button>
          </form>
        )}
      </div>

      {/* Direct Call & Intake Guide Card */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-7 border border-[#29394D] space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D] mb-1">
              How It Works
            </p>
            <h3 className="font-display text-2xl font-bold text-white">
              Direct Roadside Coordination
            </h3>
          </div>

          <ol className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <li className="flex items-start gap-2.5">
              <ClipboardCheck
                className="w-4 h-4 text-[#E7A52D] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong className="text-white">Prepare Your Details:</strong> Organize your vehicle make, model, year, exact cross street, and drop-off address cleanly in one place.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#E7A52D] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-white">Call Directly to Dispatch:</strong> Speak with ZNT Towing at {BUSINESS_INFO.phoneDisplay} to confirm availability and pricing right away.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck
                className="w-4 h-4 text-[#E7A52D] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong className="text-white">Roadside Safety First:</strong> If anyone is injured or stranded in active traffic danger, move to safety and call 911 immediately.
              </span>
            </li>
          </ol>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="font-display text-2xl font-bold text-[#101D31]">
            Call ZNT Towing 24/7
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            Need a tow truck or roadside assistance in Lake Stevens or Snohomish County? Call our line directly any time of day or night.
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
