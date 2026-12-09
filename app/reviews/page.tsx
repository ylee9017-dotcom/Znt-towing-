import type { Metadata } from 'next';
import { ExternalLink, MessageSquareQuote, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';

export const metadata: Metadata = {
  title: 'Customer Reviews | ZNT Towing Lake Stevens, WA',
  description:
    'Read verified customer reviews for ZNT Towing in Lake Stevens, WA directly on Yelp. No fabricated testimonials are displayed.',
  openGraph: {
    title: 'Customer Reviews | ZNT Towing Lake Stevens, WA',
    description:
      'Visit ZNT Towing on Yelp for public customer reviews and owner-approved feedback.',
  },
};

export default function ReviewsPage() {
  return (
    <div>
      <section className="bg-[#101D31] text-white py-16 border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
            Customer Reviews
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Verified Reviews & Yelp Listing
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            ZNT Towing strictly avoids synthetic or invented testimonials. Visit our public Yelp business listing to read verified customer experiences.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={BUSINESS_INFO.yelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#E7A52D] text-[#101D31] font-bold text-sm px-5 py-3 rounded-lg"
            >
              <span>Read Reviews on Yelp</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-2 border border-[#29394D] bg-[#192942] text-white font-semibold text-sm px-5 py-3 rounded-lg tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-bold text-[#101D31]">
                Official Yelp Business Page
              </h2>
              <p className="text-sm text-slate-600">
                View customer ratings, photos, and feedback submitted directly on Yelp for ZNT Towing in Lake Stevens, Washington.
              </p>
            </div>
            <a
              href={BUSINESS_INFO.yelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-2 bg-[#101D31] hover:bg-[#29394D] text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors"
            >
              <span>Open Yelp Listing</span>
              <ExternalLink className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bg-white border border-dashed border-slate-300 rounded-xl p-6 space-y-3"
              >
                <div className="flex items-center gap-2 text-[#29394D]">
                  <MessageSquareQuote className="w-5 h-5 text-[#E7A52D]" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    [Owner Approval Placeholder · #{slot}]
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Reserved for an owner-approved customer review from Lake Stevens or Snohomish County. Placeholder text is shown until the business owner approves verified quotes for display.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
