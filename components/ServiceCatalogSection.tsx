'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageSquare, Phone } from 'lucide-react';
import {
  BUSINESS_INFO,
  SERVICE_CATALOG,
  ServiceCategory,
  TowingServiceItem,
} from '@/lib/business';
import { useAppContext } from './AppProviders';

interface ServiceCatalogSectionProps {
  category?: ServiceCategory | 'all';
  title?: string;
  subtitle?: string;
  showAllDetails?: boolean;
  priorityImages?: boolean;
}

export function ServiceCatalogSection({
  category = 'all',
  title = 'Towing & Roadside Services',
  subtitle = 'Request local towing, urgent recovery, or roadside assistance in Lake Stevens and neighboring Snohomish County communities.',
  showAllDetails = false,
  priorityImages = false,
}: ServiceCatalogSectionProps) {
  const { settings, openAssistantWithPrompt, trackEvent } = useAppContext();

  const items: TowingServiceItem[] =
    category === 'all'
      ? SERVICE_CATALOG
      : SERVICE_CATALOG.filter((item) => item.category === category);

  return (
    <section className="py-16 lg:py-20 bg-[#F4F6F8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#29394D] mb-2">
            Lake Stevens · 24-Hour Request Intake
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101D31] tracking-tight">
            {title}
          </h2>
          <p className="mt-3 text-base text-slate-700 leading-relaxed">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((service, index) => {
            const isEnabled = settings.enabledServices[service.slug] !== false;
            return (
              <article
                key={service.slug}
                id={service.slug}
                className={`bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-shadow ${
                  isEnabled ? 'hover:shadow-lg' : 'opacity-75'
                }`}
              >
                <Link
                  href={`/services/${service.slug}`}
                  className="relative h-48 bg-[#101D31] overflow-hidden shrink-0 block group"
                >
                  <Image
                    src={service.image}
                    alt={`${service.name} by ZNT Towing in Lake Stevens, WA`}
                    fill
                    priority={priorityImages && index < 3}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#101D31]/85 via-[#101D31]/20 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <h3 className="font-display text-2xl font-bold text-white tracking-tight group-hover:text-[#E7A52D] transition-colors">
                      {service.name}
                    </h3>
                    <span className="text-xs font-medium text-[#E7A52D] shrink-0">
                      {service.category === 'towing' ? 'Towing' : 'Roadside'}
                    </span>
                  </div>
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {showAllDetails ? service.detailedDescription : service.shortDescription}
                    </p>

                    <div>
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#29394D] hover:text-[#101D31] hover:underline"
                      >
                        <span>{service.name} Guide &amp; FAQ</span>
                        <ArrowRight className="w-3 h-3 text-[#E7A52D]" aria-hidden="true" />
                      </Link>
                    </div>

                    {showAllDetails && (
                      <div className="pt-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Common Situations
                        </p>
                        <ul className="space-y-1 text-xs text-slate-700">
                          {service.typicalSituations.map((situation) => (
                            <li key={situation} className="flex items-start gap-2">
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[#E7A52D] mt-1.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{situation}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    {isEnabled ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openAssistantWithPrompt(
                              `I would like to request ${service.name} in Lake Stevens / Snohomish County.`
                            )
                          }
                          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 bg-[#101D31] hover:bg-[#29394D] text-white text-xs font-semibold px-3 py-2 rounded-md transition-colors whitespace-nowrap"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                          <span>Request with AI</span>
                        </button>
                        <Link
                          href={`/contact?service=${encodeURIComponent(service.name)}#booking-form`}
                          className="inline-flex items-center gap-1 min-h-[40px] border border-slate-300 hover:border-[#101D31] text-[#101D31] text-xs font-semibold px-3 py-2 rounded-md transition-colors whitespace-nowrap"
                        >
                          <span>Form</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-amber-800">
                          Temporarily unavailable online
                        </span>
                        <a
                          href={BUSINESS_INFO.phoneHref}
                          onClick={() => trackEvent('call_click', service.slug)}
                          className="inline-flex items-center gap-1 text-[#101D31] font-semibold hover:underline tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Call to confirm</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
