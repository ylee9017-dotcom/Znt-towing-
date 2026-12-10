import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICE_AREAS } from '@/lib/business';
import { buildBreadcrumbSchema, buildHowToSchema, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Roadside Safety Guide (SR 9, US 2 & I-5) | ZNT Towing Lake Stevens',
  description:
    'Step-by-step roadside breakdown safety guide for Lake Stevens, SR 9, US 2 Trestle, and I-5 in Snohomish County. Know when to call 911 vs. roadside dispatch.',
  path: '/roadside-safety',
  keywords: [
    'Roadside Safety Lake Stevens',
    'SR 9 Breakdown Safety',
    'US 2 Trestle Emergency Guide',
    'When to call 911 stranded vehicle Washington',
  ],
});

const SAFETY_STEPS = [
  {
    title: '1. Steer Away From Active Traffic Lanes',
    text: 'If your vehicle loses power on SR 9, SR 204, US 2, or I-5, coast smoothly toward the widest right shoulder or closest off-ramp rather than stopping in a narrow left median.',
  },
  {
    title: '2. Turn On Hazard Flashers & Increase Visibility',
    text: 'Activate four-way hazard flashers immediately, angle front wheels slightly away from traffic on shoulders, and keep low-beam headlights on during rain, fog, or twilight.',
  },
  {
    title: '3. Assess Immediate Injury or Traffic Danger (Call 911 First)',
    text: 'If anyone is injured, if a child or pet is trapped inside a locked vehicle, if fuel is leaking, or if the car sits exposed in a live lane or blind crest, dial 911 immediately before anything else.',
  },
  {
    title: '4. Step Behind Barriers When Safe — Never Cross Active Lanes',
    text: 'If exiting on foot is safe from the non-traffic passenger side, wait well behind a guardrail away from highway spray. On narrow bridges such as the US 2 trestle, remain buckled inside unless directed by first responders.',
  },
  {
    title: '5. Pinpoint Your Corridor Landmark & Call ZNT Towing',
    text: `Note the highway direction, nearest exit, milepost, or cross street, then call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay} (listed hours: 24 hours, 7 days).`,
  },
];

export default function RoadsideSafetyPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Roadside Safety Guide', path: '/roadside-safety' },
  ]);
  const howToSchema = buildHowToSchema(
    'What to Do During a Roadside Breakdown in Snohomish County, WA',
    'Step-by-step safety checklist before calling ZNT Towing in Lake Stevens, Marysville, or Everett.',
    SAFETY_STEPS
  );

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="hover:text-[#E7A52D]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#E7A52D] font-medium">Roadside Safety Guide</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            Snohomish County Driver Guide · SR 9, SR 204, US 2 &amp; I-5
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Highway &amp; Roadside Breakdown Safety Guide
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Clear, practical steps to protect yourself and passengers along Pacific Northwest highways before calling ZNT Towing for vehicle recovery or roadside support.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-amber-50 border-l-4 border-amber-600 border-y border-r border-amber-200 rounded-r-xl p-6 flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl font-bold text-amber-950">
                911 Emergency Priority Rule
              </h2>
              <p className="text-sm text-amber-900 mt-1 leading-relaxed">
                If anyone is hurt, traffic is actively endangering your stopped vehicle, smoke/fuel odor is present, or a child or pet is locked inside a cabin, call 911 immediately before contacting towing or roadside assistance.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {SAFETY_STEPS.map((step) => (
              <div
                key={step.title}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-2"
              >
                <div className="flex items-center gap-2 text-[#101D31]">
                  <ShieldCheck className="w-5 h-5 text-[#E7A52D] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-bold">{step.title}</h2>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#E7A52D]">
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Next Step Once Everyone Is Safe
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Call ZNT Towing or Prepare Your Details
              </h2>
              <p className="text-sm text-slate-300 max-w-xl">
                Listed operating hours: {BUSINESS_INFO.hours}. Primary address: {BUSINESS_INFO.shortAddress}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-2 bg-[#E7A52D] text-[#101D31] font-bold text-sm px-5 py-3 rounded-lg tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>
              <Link
                href="/vehicle-preparation-guide"
                className="inline-flex items-center gap-2 bg-[#192942] border border-[#29394D] text-white font-semibold text-sm px-4 py-3 rounded-lg"
              >
                <span>Vehicle Prep Checklist</span>
                <ArrowRight className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SERVICE_AREAS.map((area) => (
              <Link
                key={area.id}
                href={`/locations/${area.id}`}
                className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:border-[#101D31] text-xs font-semibold text-[#101D31]"
              >
                {area.cityTitle}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
