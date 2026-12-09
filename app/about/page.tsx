import type { Metadata } from 'next';
import { Clock, ExternalLink, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';

export const metadata: Metadata = {
  title: 'About Us | ZNT Towing Lake Stevens, WA',
  description:
    'Verified business details for ZNT Towing in Lake Stevens, Washington (11324 21st Pl NE, Lake Stevens, WA 98258). Listed operating hours: 24 hours, 7 days.',
  openGraph: {
    title: 'About ZNT Towing | Lake Stevens, WA',
    description:
      'Business location, hours, and verified overview for ZNT Towing in Lake Stevens, Washington.',
  },
};

const OWNER_PLACEHOLDERS = [
  {
    title: 'Company History & Founding Story',
    placeholder:
      '[Owner Approval Placeholder: Add verified founding year, ownership background, and local Lake Stevens story once approved by the business owner.]',
  },
  {
    title: 'Owner & Leadership Information',
    placeholder:
      '[Owner Approval Placeholder: Add owner or dispatch manager name and bio only after explicit owner confirmation.]',
  },
  {
    title: 'Fleet Equipment & Capacity',
    placeholder:
      '[Owner Approval Placeholder: Add verified truck types, tow ratings, and fleet count once confirmed by ZNT Towing.]',
  },
  {
    title: 'Licensing, Bonding & Insurance Credentials',
    placeholder:
      '[Owner Approval Placeholder: Add verified Washington State DOT / tow operator license numbers and insurance policy disclosures approved for public display.]',
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            About ZNT Towing
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Serving Lake Stevens & Snohomish County
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            {BUSINESS_INFO.tagline} We present only verified business contact details publicly and mark additional company disclosures clearly for owner approval.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#101D31] font-semibold text-sm">
                <MapPin className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
                <span>Verified Address</span>
              </div>
              <p className="text-sm text-slate-700">{BUSINESS_INFO.address}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#101D31] font-semibold text-sm">
                <Phone className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
                <span>Direct Phone</span>
              </div>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="text-sm font-semibold text-[#101D31] hover:underline tabular-nums block"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#101D31] font-semibold text-sm">
                <Clock className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
                <span>Listed Operating Hours</span>
              </div>
              <p className="text-sm text-slate-700">{BUSINESS_INFO.hours}</p>
              <a
                href={BUSINESS_INFO.yelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#29394D] hover:underline pt-1"
              >
                <span>Yelp Business Profile</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <div className="max-w-2xl mb-6">
              <h2 className="font-display text-3xl font-bold text-[#101D31]">
                Information Pending Owner Approval
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                To uphold strict accuracy, unverified credentials, owner names, fleet counts, pricing, and company history are never fabricated.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {OWNER_PLACEHOLDERS.map((item) => (
                <div
                  key={item.title}
                  className="bg-white border border-dashed border-slate-300 rounded-xl p-6 space-y-2"
                >
                  <h3 className="font-display text-2xl font-bold text-[#101D31]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.placeholder}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#101D31] text-white rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-[#E7A52D] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-display text-2xl font-bold">Dispatch Confirmation Policy</h3>
                <p className="text-sm text-slate-300 mt-1">
                  Online booking requests enter Pending review and do not guarantee dispatch availability or arrival time until confirmed directly by ZNT Towing.
                </p>
              </div>
            </div>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="shrink-0 inline-flex items-center gap-2 bg-[#E7A52D] text-[#101D31] font-bold text-sm px-5 py-3 rounded-lg tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
