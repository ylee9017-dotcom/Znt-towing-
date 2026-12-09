import type { Metadata } from 'next';
import { Barlow_Condensed, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/AppProviders';
import { BUSINESS_INFO } from '@/lib/business';

const displayFont = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ZNT Towing | 24/7 Towing & Roadside Assistance in Lake Stevens, WA',
  description:
    '24-hour vehicle towing, emergency recovery, jump-starts, flat tire help, fuel delivery, and lockout assistance in Lake Stevens, Marysville, and Everett, WA. Call (425) 524-8826.',
  keywords: [
    'Towing Lake Stevens WA',
    'Emergency Towing Lake Stevens',
    'Roadside Assistance Lake Stevens',
    '24 Hour Towing Lake Stevens',
    'Tow Truck Near Me',
    'Towing Marysville WA',
    'Towing Everett WA',
  ],
  openGraph: {
    title: 'ZNT Towing | Lake Stevens, WA Towing & Roadside Assistance',
    description:
      'Stranded? We are here to get you moving. Request 24/7 towing and roadside assistance in Lake Stevens, WA.',
    type: 'website',
    locale: 'en_US',
    siteName: 'ZNT Towing',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZNT Towing | Lake Stevens, WA',
    description:
      '24/7 towing and roadside assistance serving Lake Stevens, Marysville, Everett, and Snohomish County, WA.',
  },
  icons: {
    icon: '/images/znt-logo.jpg',
    apple: '/images/znt-logo.jpg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: BUSINESS_INFO.name,
    description:
      '24-hour towing and roadside assistance serving Lake Stevens, Marysville, Everett, and surrounding Snohomish County, Washington.',
    telephone: BUSINESS_INFO.phoneDisplay,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '11324 21st Pl NE',
      addressLocality: 'Lake Stevens',
      addressRegion: 'WA',
      postalCode: '98258',
      addressCountry: 'US',
    },
    areaServed: [
      'Lake Stevens, WA',
      'Marysville, WA',
      'Everett, WA',
      'Snohomish, WA',
      'Monroe, WA',
      'Arlington, WA',
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '00:00',
        closes: '23:59',
      },
    ],
    sameAs: [BUSINESS_INFO.yelpUrl],
  };

  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#F4F6F8] text-[#101D31]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
