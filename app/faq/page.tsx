import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronRight, HelpCircle, Phone } from 'lucide-react';
import { BUSINESS_INFO, SERVICE_AREAS, SERVICE_CATALOG } from '@/lib/business';
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Towing & Roadside FAQ | ZNT Towing Lake Stevens, WA',
  description:
    'Direct answers to common questions about 24/7 towing, emergency roadside assistance, coverage areas, AWD vehicle prep, and calling ZNT Towing in Lake Stevens, WA.',
  path: '/faq',
  keywords: [
    'ZNT Towing FAQ',
    'Lake Stevens Towing Questions',
    'What to do before calling a tow truck WA',
    'Snohomish County Roadside Assistance FAQ',
  ],
});

const CORE_FAQS = [
  {
    question: 'What are ZNT Towing’s listed operating hours and phone number?',
    answer: `ZNT Towing lists operating hours of 24 hours, 7 days a week. You can call directly at ${BUSINESS_INFO.phoneDisplay}. Our listed primary address is ${BUSINESS_INFO.address}.`,
  },
  {
    question: 'Which Snohomish County cities does ZNT Towing serve?',
    answer:
      'From Lake Stevens (98258), ZNT Towing serves neighboring communities including Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls along SR 9, SR 204, SR 92, US 2, SR 522, and I-5.',
  },
  {
    question: 'Does the online form or Virtual Roadside Assistant confirm a dispatch ETA or price?',
    answer:
      'No. The Virtual Roadside Assistant and online summary checklist organize your vehicle details, pickup address, and destination cleanly before you call. Dispatch availability, pricing, and arrival estimates are confirmed directly by phone at +1 (425) 524-8826.',
  },
  {
    question: 'When should I call 911 instead of calling a tow truck first?',
    answer:
      'Always call 911 immediately if anyone is injured, if a child or pet is locked inside a hot or freezing vehicle, if fuel is leaking, or if your vehicle is stalled in active live traffic lanes creating collision danger.',
  },
  {
    question: 'What information makes a towing call faster and smoother?',
    answer:
      'Have your exact cross street or highway milepost, vehicle year/make/model/drivetrain (AWD/4WD/2WD), whether the vehicle rolls and has accessible keys, and the destination shop or address ready before dialing.',
  },
  {
    question: 'Do I need a destination address for jump-starts, lockouts, fuel delivery, or tire changes?',
    answer:
      'No destination address is needed for roadside assistance performed on site. If an inspection shows the vehicle cannot drive safely (for example, a missing spare tire or alternator failure), you can then provide a repair shop or home drop-off address.',
  },
];

export default function FaqPage() {
  const allFaqs = [
    ...CORE_FAQS,
    ...SERVICE_CATALOG.slice(0, 6).map((s) => s.faqs[0]),
  ];

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Towing & Roadside FAQ', path: '/faq' },
  ]);
  const faqSchema = buildFaqSchema(allFaqs);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="hover:text-[#E7A52D]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#E7A52D] font-medium">FAQ &amp; Answers</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            Answer Center · Lake Stevens, Washington
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Towing &amp; Roadside Assistance FAQ
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Clear, accurate answers about requesting towing, roadside assistance, Snohomish County service coverage, and safety preparation with ZNT Towing.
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
              href="/roadside-safety"
              className="inline-flex items-center gap-2 border border-[#29394D] bg-[#192942] text-white font-semibold text-sm px-5 py-3 rounded-lg"
            >
              <span>Roadside Safety Guide</span>
              <ArrowRight className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2 text-[#101D31]">
              <HelpCircle className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                General Dispatch &amp; Preparation Questions
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {CORE_FAQS.map((item) => (
                <div key={item.question} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="font-semibold text-base text-[#101D31]">{item.question}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101D31]">
              Service-Specific Quick Answers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SERVICE_CATALOG.map((service) => (
                <div
                  key={service.slug}
                  className="bg-[#F4F6F8] border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-bold text-[#101D31]">
                      {service.name}
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">{service.quickAnswer}</p>
                  </div>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D31] hover:underline"
                  >
                    <span>Full {service.name} Guide</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold">
              Browse Local City Pages
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {SERVICE_AREAS.map((area) => (
                <Link
                  key={area.id}
                  href={`/locations/${area.id}`}
                  className="px-3.5 py-2 rounded-lg bg-[#192942] hover:bg-[#29394D] border border-[#29394D] text-xs font-semibold text-slate-100 hover:text-[#E7A52D] transition-colors"
                >
                  {area.cityTitle}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
