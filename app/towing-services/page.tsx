import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';
import { ServiceCatalogSection } from '@/components/ServiceCatalogSection';
import { BookingForm } from '@/components/BookingForm';

export const metadata: Metadata = {
  title: 'Towing Services | ZNT Towing Lake Stevens, WA',
  description:
    'Vehicle towing, emergency towing, and scheduled vehicle transport in Lake Stevens, Marysville, Everett, and Snohomish County. Listed hours: 24 hours, 7 days.',
  openGraph: {
    title: 'Towing Services | ZNT Towing Lake Stevens, WA',
    description:
      'Submit a vehicle towing, emergency towing, or vehicle transport request in Lake Stevens and Snohomish County.',
  },
};

export default function TowingServicesPage() {
  return (
    <div>
      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            ZNT Towing · Lake Stevens, Washington
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Towing & Vehicle Transport Services
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Request local vehicle towing, urgent roadside recovery intake, or point-to-point vehicle transport across Snohomish County. Pickup and destination locations are collected before review.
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
              href="/roadside-assistance"
              className="inline-flex items-center gap-2 border border-[#29394D] bg-[#192942] text-white font-semibold text-sm px-5 py-3 rounded-lg"
            >
              <span>View Roadside Assistance</span>
            </Link>
          </div>
        </div>
      </section>

      <ServiceCatalogSection
        category="towing"
        title="Vehicle Towing & Transport Options"
        subtitle="Detailed descriptions and common situations for our towing and transport services."
        showAllDetails
        priorityImages
      />

      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingForm initialService="Vehicle Towing" />
        </div>
      </section>
    </div>
  );
}
