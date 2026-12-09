import type { Metadata } from 'next';
import { ServiceAreasMap } from '@/components/ServiceAreasMap';
import { BookingForm } from '@/components/BookingForm';
import { BUSINESS_INFO, SERVICE_AREAS } from '@/lib/business';

export const metadata: Metadata = {
  title: 'Service Areas | ZNT Towing Lake Stevens & Snohomish County, WA',
  description:
    'Interactive coverage map for ZNT Towing in Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls, WA.',
  openGraph: {
    title: 'Service Areas | ZNT Towing Lake Stevens, WA',
    description:
      'Search pickup addresses and explore Snohomish County towing coverage hubs around Lake Stevens, WA.',
  },
};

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
            Primary location: {BUSINESS_INFO.shortAddress}. Explore local hubs across Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls or check your exact pickup location below.
          </p>
        </div>
      </section>

      <ServiceAreasMap />

      <section className="py-12 bg-[#F4F6F8] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#101D31] mb-4">
            Local Corridors & Communities
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {SERVICE_AREAS.map((area) => (
              <div
                key={area.id}
                className="bg-white border border-slate-200 rounded-lg p-4 space-y-1"
              >
                <h3 className="font-semibold text-sm text-[#101D31]">{area.name}</h3>
                <p className="text-xs font-medium text-[#29394D]">{area.corridors}</p>
                <p className="text-xs text-slate-600">{area.notes}</p>
              </div>
            ))}
          </div>
          <BookingForm />
        </div>
      </section>
    </div>
  );
}
