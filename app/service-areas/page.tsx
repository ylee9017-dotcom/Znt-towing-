import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ServiceAreasMap } from '@/components/ServiceAreasMap';
import { BookingForm } from '@/components/BookingForm';
import { BUSINESS_INFO, SERVICE_AREAS } from '@/lib/business';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Service Areas | ZNT Towing Lake Stevens & Snohomish County, WA',
  description:
    'Interactive coverage map for ZNT Towing in Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls, WA.',
  path: '/service-areas',
});

export default function ServiceAreasPage() {
  return (
    <div>
      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            Coverage Area · Snohomish County, WA
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Where ZNT Towing Operates
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Primary location: {BUSINESS_INFO.shortAddress}. Explore local hubs across Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls or open any city guide below.
          </p>
        </div>
      </section>

      <ServiceAreasMap />

      <section className="py-12 bg-[#F4F6F8] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#101D31] mb-4">
            Local Corridors &amp; Dedicated City Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {SERVICE_AREAS.map((area) => (
              <Link
                key={area.id}
                href={`/locations/${area.id}`}
                className="bg-white border border-slate-200 hover:border-[#101D31] rounded-lg p-5 space-y-2 flex flex-col justify-between transition-colors"
              >
                <div className="space-y-1">
                  <h3 className="font-semibold text-base text-[#101D31]">{area.name}</h3>
                  <p className="text-xs font-medium text-[#29394D]">{area.corridors}</p>
                  <p className="text-xs text-slate-600">{area.notes}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D31] pt-1">
                  <span>View {area.cityTitle} Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
          <BookingForm />
        </div>
      </section>
    </div>
  );
}
