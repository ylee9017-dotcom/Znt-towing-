import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';
import { ServiceCatalogSection } from '@/components/ServiceCatalogSection';
import { BookingForm } from '@/components/BookingForm';

export const metadata: Metadata = {
  title: 'Roadside Assistance | ZNT Towing Lake Stevens, WA',
  description:
    'Jump-start assistance, flat tire help, emergency fuel delivery, vehicle lockout, and preliminary diagnostics in Lake Stevens, WA. Call (425) 524-8826.',
  openGraph: {
    title: 'Roadside Assistance | ZNT Towing Lake Stevens, WA',
    description:
      'Request jump-starts, flat tire help, fuel delivery, lockouts, and diagnostics in Lake Stevens and Snohomish County.',
  },
};

export default function RoadsideAssistancePage() {
  return (
    <div>
      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            ZNT Towing · Listed Hours: {BUSINESS_INFO.hours}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Roadside Assistance Services
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Need a battery jump-start, spare tire swap, fuel delivery, lockout help, or preliminary diagnostic check? Submit your vehicle details and location online or call directly.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-2 bg-[#E7A52D] text-[#101D31] font-bold text-sm px-5 py-3 rounded-lg tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
            <Link
              href="/towing-services"
              className="inline-flex items-center gap-2 border border-[#29394D] bg-[#192942] text-white font-semibold text-sm px-5 py-3 rounded-lg"
            >
              <span>View Towing Services</span>
            </Link>
          </div>
        </div>
      </section>

      <ServiceCatalogSection
        category="roadside"
        title="Roadside Support Options"
        subtitle="Select a roadside service below to start an online request or call us directly."
        showAllDetails
        priorityImages
      />

      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingForm initialService="Roadside Assistance" />
        </div>
      </section>
    </div>
  );
}
