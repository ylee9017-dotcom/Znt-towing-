'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { BUSINESS_INFO } from '@/lib/business';
import { useAppContext } from './AppProviders';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { href: '/towing-services', label: 'Towing' },
  { href: '/roadside-assistance', label: 'Roadside' },
  { href: '/service-areas', label: 'Service Areas' },
  { href: '/about', label: 'About' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const pathname = usePathname();
  const { trackEvent } = useAppContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#101D31] text-[#F4F6F8] border-b border-[#29394D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark & wordmark */}
        <Link
          href="/"
          className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7A52D] rounded-sm"
        >
          <BrandMark size="sm" />
        </Link>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#E7A52D] border-[#E7A52D]'
                    : 'border-transparent hover:text-white hover:border-slate-500'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary call action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={BUSINESS_INFO.phoneHref}
            onClick={() => trackEvent('call_click')}
            className="hidden sm:inline-flex items-center gap-2 bg-[#E7A52D] text-[#101D31] hover:bg-[#f0b342] font-semibold text-sm px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Call (425) 524-8826</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#29394D] text-white hover:bg-[#29394D] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#101D31] border-t border-[#29394D] px-4 py-4 space-y-1"
        >
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-base font-medium text-slate-200 hover:bg-[#29394D]"
          >
            Home
          </Link>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 rounded-md text-base font-medium ${
                pathname === link.href
                  ? 'bg-[#29394D] text-[#E7A52D]'
                  : 'text-slate-200 hover:bg-[#29394D]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-sm font-medium text-slate-400 hover:bg-[#29394D] hover:text-white"
          >
            Admin Dashboard
          </Link>
        </nav>
      )}
    </header>
  );
}
