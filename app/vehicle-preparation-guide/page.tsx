import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ChevronRight, ClipboardList, Phone } from 'lucide-react';
import { BUSINESS_INFO, SERVICE_CATALOG } from '@/lib/business';
import { buildBreadcrumbSchema, buildHowToSchema, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Vehicle Preparation Checklist Before Towing | ZNT Towing Lake Stevens',
  description:
    'How to prepare your vehicle details, AWD drivetrain notes, wheel lock keys, and destination address before calling ZNT Towing in Lake Stevens, WA.',
  path: '/vehicle-preparation-guide',
  keywords: [
    'Prepare for Tow Truck Checklist',
    'AWD Flatbed Towing Prep Lake Stevens',
    'What Tow Truck Needs to Know',
    'ZNT Towing Vehicle Guide',
  ],
});

const PREP_STEPS = [
  {
    title: '1. Confirm Exact Pickup Location & Parking Clearance',
    text: 'Identify the street address, highway exit, or parking stall, and note tight overhead garages, locked gates, steep driveways, or nose-in parking against concrete curbs.',
  },
  {
    title: '2. Note Vehicle Year, Make, Model & Drivetrain (AWD / 4WD / 2WD)',
    text: 'All-wheel-drive, four-wheel-drive, electric, and low-clearance vehicles often require flatbed handling or specific gear-release steps. Sharing accurate drivetrain info avoids delays.',
  },
  {
    title: '3. Check Key Access, Wheel Lock Sockets & Spare Tire Status',
    text: 'For lockouts, have photo ID ready. For flat tires, check whether your trunk contains an inflated spare tire and matching lug-nut lock key adapter.',
  },
  {
    title: '4. Confirm Destination Shop Hours or Drop-Off Instructions',
    text: 'When requesting a tow to a dealership or repair shop in Lake Stevens, Marysville, or Everett, verify whether they accept after-hours key drops before departure.',
  },
];

export default function VehiclePreparationGuidePage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Vehicle Preparation Guide', path: '/vehicle-preparation-guide' },
  ]);
  const howToSchema = buildHowToSchema(
    'How to Prepare Your Vehicle Before Calling a Tow Truck in Lake Stevens, WA',
    'Step-by-step intake checklist to organize your vehicle, drivetrain, and address details before calling ZNT Towing.',
    PREP_STEPS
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
            <span className="text-[#E7A52D] font-medium">Vehicle Preparation Guide</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            Pre-Dispatch Guide · ZNT Towing Lake Stevens
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            How to Prepare Before Calling a Tow Truck
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Follow these four checks to organize your location, vehicle drivetrain, and drop-off information so our team can review your request cleanly over the phone.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PREP_STEPS.map((step) => (
              <div
                key={step.title}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-[#101D31]">
                  <CheckCircle2 className="w-5 h-5 text-[#E7A52D] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-bold">{step.title}</h2>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-[#101D31]">
              <ClipboardList className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold">
                Service-Specific Checklists
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SERVICE_CATALOG.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="bg-[#F4F6F8] hover:bg-slate-100 border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#101D31] transition-colors"
                >
                  <span>{service.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold">Ready to Speak With ZNT Towing?</h2>
              <p className="text-sm text-slate-300 mt-1">
                Call {BUSINESS_INFO.phoneDisplay} ({BUSINESS_INFO.hours}) or prepare your intake card online first.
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
                href="/contact"
                className="inline-flex items-center gap-2 bg-[#192942] border border-[#29394D] text-white font-semibold text-sm px-4 py-3 rounded-lg"
              >
                <span>Open Summary Form</span>
                <ArrowRight className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
