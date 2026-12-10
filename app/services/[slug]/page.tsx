import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICE_AREAS, SERVICE_CATALOG } from '@/lib/business';
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildPageMetadata,
  buildServiceSchema,
} from '@/lib/seo';
import { BookingForm } from '@/components/BookingForm';

export function generateStaticParams() {
  return SERVICE_CATALOG.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICE_CATALOG.find((s) => s.slug === slug);
  if (!service) return {};

  return buildPageMetadata({
    title: `${service.name} in Lake Stevens, WA | ZNT Towing`,
    description: `${service.shortDescription} Listed hours: 24/7. Call ZNT Towing at ${BUSINESS_INFO.phoneDisplay}.`,
    path: `/services/${service.slug}`,
    image: service.image,
    keywords: [
      `${service.name} Lake Stevens WA`,
      `${service.name} Snohomish County`,
      `24 Hour ${service.name}`,
      'ZNT Towing Lake Stevens',
      'Towing Near Me Lake Stevens',
    ],
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICE_CATALOG.find((s) => s.slug === slug);
  if (!service) notFound();

  const categoryHub =
    service.category === 'towing'
      ? { name: 'Towing Services', path: '/towing-services' }
      : { name: 'Roadside Assistance', path: '/roadside-assistance' };

  const relatedServices = SERVICE_CATALOG.filter((s) => s.slug !== service.slug).slice(0, 4);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    categoryHub,
    { name: service.name, path: `/services/${service.slug}` },
  ]);
  const serviceSchema = buildServiceSchema(service);
  const faqSchema = buildFaqSchema(service.faqs);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Cinematic Service Hero */}
      <section className="relative bg-[#101D31] text-white overflow-hidden border-b border-[#29394D]">
        <div className="absolute inset-0">
          <Image
            src={service.image}
            alt={`${service.name} by ZNT Towing in Lake Stevens, WA`}
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#101D31] via-[#101D31]/90 to-[#101D31]/55"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-5">
          {/* Semantic Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="hover:text-[#E7A52D] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <Link href={categoryHub.path} className="hover:text-[#E7A52D] transition-colors">
              {categoryHub.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#E7A52D] font-medium">{service.name}</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            {service.category === 'towing' ? 'Towing & Recovery' : 'Roadside Support'} · Lake Stevens, WA
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl leading-[1.02]">
            {service.name} in Lake Stevens &amp; Snohomish County
          </h1>

          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
            {service.detailedDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="min-h-[48px] inline-flex items-center gap-2 bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] font-bold text-sm px-6 py-3 rounded-lg transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
            <a
              href="#prepare-request"
              className="min-h-[48px] inline-flex items-center gap-2 bg-[#192942] hover:bg-[#29394D] text-white border border-[#29394D] font-semibold text-sm px-5 py-3 rounded-lg transition-colors"
            >
              <span>Prepare Vehicle Details</span>
              <ArrowRight className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 pt-2">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
              <span>{BUSINESS_INFO.shortAddress}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
              <span>Listed hours: {BUSINESS_INFO.hours}</span>
            </span>
          </div>
        </div>
      </section>

      {/* AEO Quick Answer Block + Checklist */}
      <section className="py-12 lg:py-16 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="bg-white border-l-4 border-[#E7A52D] border-y border-r border-slate-200 rounded-r-xl p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-2">
              Quick Summary · {service.name}
            </p>
            <p className="text-base sm:text-lg text-[#101D31] font-medium leading-relaxed">
              {service.quickAnswer}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-[#101D31]">
                <ShieldCheck className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold">Common Situations We Handle</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-700">
                {service.typicalSituations.map((situation) => (
                  <li key={situation} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#E7A52D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{situation}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-[#101D31]">
                <CheckCircle2 className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold">What to Have Ready Before Calling</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-700">
                {service.prepChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full bg-[#E7A52D] shrink-0 mt-2"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* AEO Frequently Asked Questions */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101D31]">
                Frequently Asked Questions About {service.name}
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {service.faqs.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                  <h3 className="font-semibold text-base text-[#101D31]">{faq.question}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Snohomish County Location Cross-Links (GEO) */}
          <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {service.name} Coverage Around Snohomish County
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Explore local highway corridors and ZIP coverage for {service.name.toLowerCase()} across our primary service hubs:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 pt-1">
              {SERVICE_AREAS.map((area) => (
                <Link
                  key={area.id}
                  href={`/locations/${area.id}`}
                  className="px-3 py-2.5 rounded-lg bg-[#192942] hover:bg-[#29394D] border border-[#29394D] text-xs font-semibold text-slate-100 hover:text-[#E7A52D] transition-colors text-center"
                >
                  {area.cityTitle}
                </Link>
              ))}
            </div>
          </div>

          {/* Related Services Internal Links */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#101D31]">
              Related ZNT Towing Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedServices.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/services/${rel.slug}`}
                  className="bg-white border border-slate-200 hover:border-[#101D31] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#29394D]">
                      {rel.category === 'towing' ? 'Towing' : 'Roadside'}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#101D31] mt-0.5">
                      {rel.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                      {rel.shortDescription}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D31]">
                    <span>View Guide</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="prepare-request" className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingForm initialService={service.name} />
        </div>
      </section>
    </article>
  );
}
