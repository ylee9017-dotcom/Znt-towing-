import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Compass,
  HelpCircle,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICE_AREAS, SERVICE_CATALOG } from '@/lib/business';
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildLocationSchema,
  buildPageMetadata,
} from '@/lib/seo';
import { BookingForm } from '@/components/BookingForm';

export function generateStaticParams() {
  return SERVICE_AREAS.map((area) => ({ slug: area.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = SERVICE_AREAS.find((a) => a.id === slug);
  if (!area) return {};

  return buildPageMetadata({
    title: `Towing & Roadside Assistance in ${area.cityTitle} | ZNT Towing`,
    description: `24/7 vehicle towing, jump-starts, lockouts, fuel delivery, and tire assistance in ${area.cityTitle} (${area.corridors}). Call ${BUSINESS_INFO.phoneDisplay}.`,
    path: `/locations/${area.id}`,
    geoPlacename: `${area.cityTitle}, ${area.county}, Washington`,
    lat: area.lat,
    lng: area.lng,
    keywords: [
      `Towing ${area.cityTitle}`,
      `Roadside Assistance ${area.cityTitle}`,
      `Tow Truck ${area.cityTitle}`,
      `Emergency Towing ${area.cityTitle}`,
      ...area.zipCodes.map((zip) => `Towing ${zip}`),
    ],
  });
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = SERVICE_AREAS.find((a) => a.id === slug);
  if (!area) notFound();

  const otherLocations = SERVICE_AREAS.filter((a) => a.id !== area.id);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Service Areas', path: '/service-areas' },
    { name: area.cityTitle, path: `/locations/${area.id}` },
  ]);
  const locationSchema = buildLocationSchema(area);
  const faqSchema = buildFaqSchema(area.faqs);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(locationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Geo Location Hero */}
      <section className="bg-[#101D31] text-white py-14 sm:py-18 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="hover:text-[#E7A52D] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <Link href="/service-areas" className="hover:text-[#E7A52D] transition-colors">
              Service Areas
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#E7A52D] font-medium">{area.cityTitle}</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            {area.county}, Washington · ZIP {area.zipCodes.join(', ')}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl leading-[1.02]">
            24/7 Towing &amp; Roadside Assistance in {area.cityTitle}
          </h1>

          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
            {area.notes} Serving {area.corridors} from ZNT Towing&apos;s Lake Stevens base at{' '}
            {BUSINESS_INFO.shortAddress}.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="min-h-[48px] inline-flex items-center gap-2 bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] font-bold text-sm px-6 py-3 rounded-lg transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
            <Link
              href="/service-areas"
              className="min-h-[48px] inline-flex items-center gap-2 bg-[#192942] hover:bg-[#29394D] text-white border border-[#29394D] font-semibold text-sm px-5 py-3 rounded-lg transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              <span>Interactive Coverage Map</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 pt-2">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
              <span>Listed Hours: {BUSINESS_INFO.hours}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
              <span>
                Coordinates: {area.lat.toFixed(4)}, {area.lng.toFixed(4)}
              </span>
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* AEO Direct Local Answer */}
          <div className="bg-white border-l-4 border-[#E7A52D] border-y border-r border-slate-200 rounded-r-xl p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-2">
              Local Service Summary · {area.cityTitle}
            </p>
            <p className="text-base sm:text-lg text-[#101D31] font-medium leading-relaxed">
              {area.quickAnswer}
            </p>
          </div>

          {/* Highways & Local Landmarks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-[#101D31]">
                <Navigation className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold">
                  Major Highways &amp; Corridors Covered
                </h2>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                {area.localHighways.map((road) => (
                  <li
                    key={road}
                    className="bg-[#F4F6F8] border border-slate-200 rounded-lg px-3 py-2 font-medium text-[#101D31]"
                  >
                    {road}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-[#101D31]">
                <MapPin className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold">
                  Common Reference Landmarks &amp; ZIPs
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {area.landmarks.map((landmark) => (
                  <span
                    key={landmark}
                    className="inline-flex items-center bg-[#F4F6F8] border border-slate-200 rounded-md px-3 py-1.5 text-xs font-medium text-slate-800"
                  >
                    {landmark}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-600 pt-1">
                Primary Postal Codes: {area.zipCodes.join(', ')} ({area.county})
              </p>
            </div>
          </div>

          {/* All 9 Services Available in This City */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101D31]">
              Services Available in {area.cityTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SERVICE_CATALOG.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="bg-white border border-slate-200 hover:border-[#101D31] rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#29394D]">
                      {service.category === 'towing' ? 'Towing' : 'Roadside'}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#101D31] mt-0.5">
                      {service.name} in {area.cityTitle}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D31]">
                    <span>Service Guide &amp; FAQ</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Local FAQ */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101D31]">
                {area.cityTitle} Towing &amp; Roadside FAQs
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {area.faqs.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                  <h3 className="font-semibold text-base text-[#101D31]">{faq.question}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Neighboring Snohomish County Links */}
          <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold">
              Nearby Snohomish County Coverage Areas
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {otherLocations.map((loc) => (
                <Link
                  key={loc.id}
                  href={`/locations/${loc.id}`}
                  className="px-3 py-2.5 rounded-lg bg-[#192942] hover:bg-[#29394D] border border-[#29394D] text-xs font-semibold text-slate-100 hover:text-[#E7A52D] transition-colors text-center"
                >
                  {loc.cityTitle}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingForm />
        </div>
      </section>
    </article>
  );
}
