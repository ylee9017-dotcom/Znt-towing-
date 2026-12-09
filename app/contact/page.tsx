import type { Metadata } from 'next';
import { Clock, MapPin, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';
import { BookingForm } from '@/components/BookingForm';

export const metadata: Metadata = {
  title: 'Contact & Request Service | ZNT Towing Lake Stevens, WA',
  description:
    'Contact ZNT Towing at +1 (425) 524-8826 or 11324 21st Pl NE, Lake Stevens, WA 98258. Submit an online towing request or check your booking reference status.',
  openGraph: {
    title: 'Contact ZNT Towing | Lake Stevens, WA',
    description:
      'Call (425) 524-8826 or submit an online towing/roadside booking request 24/7.',
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const resolved = await searchParams;

  return (
    <div>
      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            Contact & Request Intake
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Reach ZNT Towing 24/7
          </h1>
          <div className="pt-2 flex flex-wrap gap-6 text-sm text-slate-200">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-2 font-semibold text-[#E7A52D] tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>{BUSINESS_INFO.phoneDisplay}</span>
            </a>
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              <span>{BUSINESS_INFO.address}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              <span>Listed hours: {BUSINESS_INFO.hours}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingForm initialService={resolved?.service} />
        </div>
      </section>
    </div>
  );
}
