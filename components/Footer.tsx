'use client';

import Link from 'next/link';
import { ExternalLink, MapPin, Phone, Clock } from 'lucide-react';
import { BUSINESS_INFO, SERVICE_AREAS, SERVICE_CATALOG } from '@/lib/business';
import { useAppContext } from './AppProviders';
import { BrandMark } from './BrandMark';

export function Footer() {
  const { trackEvent } = useAppContext();

  return (
    <footer className="bg-[#101D31] text-slate-300 border-t border-[#29394D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <div>
              <BrandMark size="md" />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {BUSINESS_INFO.tagline}
            </p>
            <p className="text-xs text-slate-400">
              Primary location: {BUSINESS_INFO.primaryLocation}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Verified Contact</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  onClick={() => trackEvent('call_click')}
                  className="inline-flex items-center gap-2 text-[#E7A52D] hover:underline tabular-nums font-medium"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li className="flex items-start gap-2 text-slate-300">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" aria-hidden="true" />
                <span>{BUSINESS_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <Clock className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span>Listed hours: {BUSINESS_INFO.hours}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Navigation &amp; Guides</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/towing-services" className="hover:text-white transition-colors">
                  Towing Services
                </Link>
              </li>
              <li>
                <Link href="/roadside-assistance" className="hover:text-white transition-colors">
                  Roadside Assistance
                </Link>
              </li>
              <li>
                <Link href="/service-areas" className="hover:text-white transition-colors">
                  Service Areas
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQ &amp; Answers
                </Link>
              </li>
              <li>
                <Link href="/roadside-safety" className="hover:text-white transition-colors">
                  Roadside Safety Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicle-preparation-guide"
                  className="hover:text-white transition-colors"
                >
                  Vehicle Prep Checklist
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-white transition-colors">
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Request Guide
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Listings &amp; Safety</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={BUSINESS_INFO.yelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <span>ZNT Towing on Yelp</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
            <p className="text-xs text-slate-400 pt-2 leading-relaxed">
              Online tools on this website help organize your vehicle details and answer service questions. Call {BUSINESS_INFO.phoneDisplay} directly to confirm towing or roadside dispatch. In an immediate life-safety emergency, call 911.
            </p>
          </div>
        </div>

        {/* Dedicated Crawler & Site Directory Strip */}
        <div className="mt-10 pt-8 border-t border-[#29394D] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2">
            <h3 className="font-semibold uppercase tracking-wider text-slate-400">
              Dedicated Service Guides
            </h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {SERVICE_CATALOG.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="text-slate-300 hover:text-[#E7A52D] transition-colors"
                >
                  {service.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold uppercase tracking-wider text-slate-400">
              Snohomish County Cities
            </h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {SERVICE_AREAS.map((area) => (
                <Link
                  key={area.id}
                  href={`/locations/${area.id}`}
                  className="text-slate-300 hover:text-[#E7A52D] transition-colors"
                >
                  {area.cityTitle}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#29394D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ZNT Towing · Lake Stevens, Washington.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </a>
            <a href="/llms.txt" className="hover:text-white transition-colors">
              llms.txt
            </a>
            <span>Pacific Time (America/Los_Angeles)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
