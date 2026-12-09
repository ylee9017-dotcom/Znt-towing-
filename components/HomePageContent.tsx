'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';
import { useAppContext } from './AppProviders';
import { ServiceCatalogSection } from './ServiceCatalogSection';
import { TowTruck3DShowcase } from './TowTruck3DShowcase';
import { ServiceAreasMap } from './ServiceAreasMap';
import { BookingForm } from './BookingForm';

export function HomePageContent() {
  const { openAssistantWithPrompt, setAssistantOpen, trackEvent } = useAppContext();

  return (
    <>
      {/* 1. Full-Width Cinematic Hero */}
      <section className="relative bg-[#101D31] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-flatbed.jpg"
            alt="ZNT Towing flatbed tow truck operating near Lake Stevens, Washington"
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#101D31] via-[#101D31]/85 to-[#101D31]/40"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-2xl space-y-6"
          >
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#E7A52D]">
              Lake Stevens, Washington · Listed Hours: {BUSINESS_INFO.hours}
            </p>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[0.98] text-balance">
              {BUSINESS_INFO.tagline}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              ZNT Towing provides 24/7 vehicle towing, emergency recovery intake, jump-starts, flat tire help, fuel delivery, and lockout assistance across Lake Stevens and Snohomish County.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={BUSINESS_INFO.phoneHref}
                onClick={() => trackEvent('call_click', 'hero')}
                className="min-h-[52px] inline-flex items-center justify-center gap-2.5 bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] font-bold text-base px-6 py-3.5 rounded-lg shadow-lg transition-colors tabular-nums"
              >
                <Phone className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setAssistantOpen(true);
                  trackEvent('chatbot_open', 'hero');
                }}
                className="min-h-[52px] inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-base px-6 py-3.5 rounded-lg transition-colors"
              >
                <MessageSquare className="w-5 h-5 text-[#E7A52D] shrink-0" aria-hidden="true" />
                <span>Request Tow via AI Assistant</span>
              </button>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
                <span>{BUSINESS_INFO.shortAddress}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
                <span>Listed Hours: {BUSINESS_INFO.hours}</span>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Service Cards */}
      <ServiceCatalogSection
        category="all"
        title="Complete Towing & Roadside Services"
        subtitle="Select any service below to request help through our AI roadside assistant or web request form."
      />

      {/* 3. Why Choose ZNT Towing */}
      <section className="py-16 lg:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-2">
              Why Choose ZNT Towing
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101D31] tracking-tight">
              Clear Communication From Request to Confirmation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#F4F6F8] border border-slate-200 rounded-xl p-6 space-y-2.5">
              <Clock className="w-6 h-6 text-[#E7A52D]" aria-hidden="true" />
              <h3 className="font-display text-2xl font-bold text-[#101D31]">
                24/7 Request Intake
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Listed operating hours are 24 hours, 7 days a week. Call {BUSINESS_INFO.phoneDisplay} directly or submit your vehicle and location details online any time.
              </p>
            </div>

            <div className="bg-[#F4F6F8] border border-slate-200 rounded-xl p-6 space-y-2.5">
              <MapPin className="w-6 h-6 text-[#E7A52D]" aria-hidden="true" />
              <h3 className="font-display text-2xl font-bold text-[#101D31]">
                Local Lake Stevens Base
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Located at {BUSINESS_INFO.shortAddress}, serving Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls.
              </p>
            </div>

            <div className="bg-[#F4F6F8] border border-slate-200 rounded-xl p-6 space-y-2.5">
              <ShieldCheck className="w-6 h-6 text-[#E7A52D]" aria-hidden="true" />
              <h3 className="font-display text-2xl font-bold text-[#101D31]">
                Transparent Pending Review
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Every online request receives a unique reference ID with Pending status so you always know what has been submitted while ZNT Towing reviews and confirms dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive 3D Showcase */}
      <TowTruck3DShowcase />

      {/* 5. AI Chatbot Introduction */}
      <section className="py-16 lg:py-20 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#101D31] text-white rounded-2xl border border-[#29394D] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D]">
                ZNT Virtual Roadside Assistant
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Guided Roadside Intake Without Long Forms
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Tell our virtual roadside assistant what happened in plain English. It asks one or two clear questions at a time, checks for immediate roadway danger, shows your full summary for review, and returns a live booking reference once saved.
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-200 pt-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E7A52D] shrink-0" aria-hidden="true" />
                  <span>Captures vehicle & location step-by-step</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E7A52D] shrink-0" aria-hidden="true" />
                  <span>Recognizes urgent 911 safety risks</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E7A52D] shrink-0" aria-hidden="true" />
                  <span>Requires explicit summary confirmation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E7A52D] shrink-0" aria-hidden="true" />
                  <span>Issues unique tracking reference ID</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setAssistantOpen(true);
                  trackEvent('chatbot_open', 'intro_section');
                }}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] font-bold text-sm px-6 py-3 rounded-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Virtual Roadside Assistant</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openAssistantWithPrompt('I need a tow truck right now in Lake Stevens.')
                }
                className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#29394D] hover:bg-[#354861] text-white font-semibold text-sm px-6 py-3 rounded-lg transition-colors"
              >
                <span>Quick Start: Need a Tow Truck</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews & Yelp Verification */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-2">
                Customer Feedback
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101D31] tracking-tight">
                Verified Yelp Listing & Owner-Approved Reviews
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                We never publish fabricated reviews. Read public customer reviews directly on Yelp or view the approved testimonial slots below once authorized by the owner.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={BUSINESS_INFO.yelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#101D31] hover:bg-[#29394D] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
              >
                <span>View ZNT Towing on Yelp</span>
                <ExternalLink className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
              </a>
              <Link
                href="/reviews"
                className="inline-flex items-center gap-2 border border-slate-300 hover:border-[#101D31] text-[#101D31] text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
              >
                <span>Reviews Page</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bg-[#F4F6F8] border border-dashed border-slate-300 rounded-xl p-6 space-y-3"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#29394D]">
                  [Owner Approval Placeholder · Slot {slot}]
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Reserved for an owner-verified customer quote imported from Yelp or direct feedback. No unverified testimonials are displayed here.
                </p>
                <a
                  href={BUSINESS_INFO.yelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101D31] hover:underline"
                >
                  <span>Read verified reviews on Yelp</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Service Areas Interactive Map */}
      <ServiceAreasMap />

      {/* 8. Contact & Online Request Section */}
      <section className="py-16 lg:py-20 bg-[#F4F6F8] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingForm />
        </div>
      </section>
    </>
  );
}
