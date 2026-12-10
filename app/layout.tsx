import type { Metadata } from 'next';
import { Barlow_Condensed, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/AppProviders';
import { BUSINESS_INFO } from '@/lib/business';
import { buildLocalBusinessSchema, getSiteUrl } from '@/lib/seo';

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

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ZNT Towing | 24/7 Towing & Roadside Assistance in Lake Stevens, WA',
    template: '%s',
  },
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
    'Snohomish County Towing',
  ],
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: 'ZNT Towing | Lake Stevens, WA Towing & Roadside Assistance',
    description:
      'Stranded? We are here to get you moving. 24/7 towing and roadside assistance in Lake Stevens and Snohomish County, WA.',
    url: siteUrl,
    type: 'website',
    locale: 'en_US',
    siteName: 'ZNT Towing',
    images: [
      {
        url: `${siteUrl}/images/hero-flatbed.jpg`,
        alt: 'ZNT Towing flatbed tow truck operating near Lake Stevens, Washington',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZNT Towing | Lake Stevens, WA',
    description:
      '24/7 towing and roadside assistance serving Lake Stevens, Marysville, Everett, and Snohomish County, WA.',
    images: [`${siteUrl}/images/hero-flatbed.jpg`],
  },
  other: {
    'geo.region': 'US-WA',
    'geo.placename': 'Lake Stevens, Snohomish County, Washington',
    'geo.position': `${BUSINESS_INFO.coordinates.lat};${BUSINESS_INFO.coordinates.lng}`,
    ICBM: `${BUSINESS_INFO.coordinates.lat}, ${BUSINESS_INFO.coordinates.lng}`,
  },
  icons: {
    icon: '/images/znt-logo.jpg',
    apple: '/images/znt-logo.jpg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const localBusinessSchema = buildLocalBusinessSchema();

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
