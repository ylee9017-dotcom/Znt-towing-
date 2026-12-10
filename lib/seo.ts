import type { Metadata } from 'next';
import {
  BUSINESS_INFO,
  SERVICE_AREAS,
  SERVICE_CATALOG,
  ServiceAreaHub,
  ServiceFaqItem,
  TowingServiceItem,
} from './business';

export function getSiteUrl(): string {
  const raw =
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'https://ais-pre-qzezhfpe3zs7djrxemzfja-49573881517.asia-southeast1.run.app';
  return raw.replace(/\/+$/, '');
}

export interface SiteRouteEntry {
  path: string;
  label: string;
  group: 'core' | 'service' | 'location' | 'guide';
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
}

export const CORE_ROUTES: SiteRouteEntry[] = [
  { path: '/', label: 'Home', group: 'core', priority: 1.0, changeFrequency: 'daily' },
  {
    path: '/towing-services',
    label: 'Towing Services',
    group: 'core',
    priority: 0.95,
    changeFrequency: 'weekly',
  },
  {
    path: '/roadside-assistance',
    label: 'Roadside Assistance',
    group: 'core',
    priority: 0.95,
    changeFrequency: 'weekly',
  },
  {
    path: '/service-areas',
    label: 'Service Areas',
    group: 'core',
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/about',
    label: 'About ZNT Towing',
    group: 'core',
    priority: 0.8,
    changeFrequency: 'monthly',
  },
  {
    path: '/reviews',
    label: 'Customer Reviews',
    group: 'core',
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/contact',
    label: 'Contact & Request Guide',
    group: 'core',
    priority: 0.9,
    changeFrequency: 'monthly',
  },
];

export const GUIDE_ROUTES: SiteRouteEntry[] = [
  {
    path: '/faq',
    label: 'Towing & Roadside FAQ (AEO Answers)',
    group: 'guide',
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/roadside-safety',
    label: 'Snohomish County Roadside Safety Guide',
    group: 'guide',
    priority: 0.85,
    changeFrequency: 'monthly',
  },
  {
    path: '/vehicle-preparation-guide',
    label: 'Vehicle & Flatbed Preparation Guide',
    group: 'guide',
    priority: 0.85,
    changeFrequency: 'monthly',
  },
];

export function getAllRoutes(): SiteRouteEntry[] {
  const serviceRoutes: SiteRouteEntry[] = SERVICE_CATALOG.map((service) => ({
    path: `/services/${service.slug}`,
    label: service.name,
    group: 'service',
    priority: 0.9,
    changeFrequency: 'weekly',
  }));

  const locationRoutes: SiteRouteEntry[] = SERVICE_AREAS.map((area) => ({
    path: `/locations/${area.id}`,
    label: area.cityTitle,
    group: 'location',
    priority: 0.9,
    changeFrequency: 'weekly',
  }));

  return [...CORE_ROUTES, ...serviceRoutes, ...locationRoutes, ...GUIDE_ROUTES];
}

export interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  geoPlacename?: string;
  lat?: number;
  lng?: number;
  image?: string;
}

export function buildPageMetadata(input: PageMetaInput): Metadata {
  const baseUrl = getSiteUrl();
  const canonicalPath = input.path.startsWith('/') ? input.path : `/${input.path}`;
  const canonicalUrl = `${baseUrl}${canonicalPath === '/' ? '' : canonicalPath}`;
  const lat = input.lat ?? BUSINESS_INFO.coordinates.lat;
  const lng = input.lng ?? BUSINESS_INFO.coordinates.lng;
  const placename = input.geoPlacename ?? 'Lake Stevens, Snohomish County, Washington';
  const imageUrl = input.image
    ? `${baseUrl}${input.image.startsWith('/') ? input.image : `/${input.image}`}`
    : `${baseUrl}/images/hero-flatbed.jpg`;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords ?? [
      'ZNT Towing',
      'Towing Lake Stevens WA',
      '24 Hour Towing Snohomish County',
      'Roadside Assistance Lake Stevens',
      'Tow Truck Near Me',
    ],
    alternates: {
      canonical: canonicalUrl,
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
      title: input.title,
      description: input.description,
      url: canonicalUrl,
      type: 'website',
      locale: 'en_US',
      siteName: BUSINESS_INFO.name,
      images: [
        {
          url: imageUrl,
          alt: `${input.title} — ${BUSINESS_INFO.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
    other: {
      'geo.region': 'US-WA',
      'geo.placename': placename,
      'geo.position': `${lat};${lng}`,
      ICBM: `${lat}, ${lng}`,
    },
  };
}

export function buildLocalBusinessSchema() {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'AutomotiveBusiness'],
    '@id': `${baseUrl}/#organization`,
    name: BUSINESS_INFO.name,
    url: baseUrl,
    logo: `${baseUrl}/images/znt-logo.jpg`,
    image: `${baseUrl}/images/hero-flatbed.jpg`,
    description:
      '24-hour vehicle towing, emergency recovery, jump-starts, flat tire help, fuel delivery, and lockout assistance serving Lake Stevens, Marysville, Everett, and Snohomish County, Washington.',
    telephone: BUSINESS_INFO.phoneDisplay,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '11324 21st Pl NE',
      addressLocality: 'Lake Stevens',
      addressRegion: 'WA',
      postalCode: '98258',
      addressCountry: 'US',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS_INFO.coordinates.lat,
      longitude: BUSINESS_INFO.coordinates.lng,
    },
    areaServed: SERVICE_AREAS.map((area) => ({
      '@type': 'City',
      name: area.cityTitle,
      url: `${baseUrl}/locations/${area.id}`,
    })),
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
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'ZNT Towing & Roadside Services',
      itemListElement: SERVICE_CATALOG.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: service.name,
          description: service.shortDescription,
          url: `${baseUrl}/services/${service.slug}`,
        },
      })),
    },
    sameAs: [BUSINESS_INFO.yelpUrl],
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path === '/' ? '' : item.path}`,
    })),
  };
}

export function buildServiceSchema(service: TowingServiceItem) {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${service.name} in Lake Stevens, WA`,
    serviceType: service.name,
    description: service.detailedDescription,
    url: `${baseUrl}/services/${service.slug}`,
    image: `${baseUrl}${service.image}`,
    provider: {
      '@type': 'AutomotiveBusiness',
      name: BUSINESS_INFO.name,
      telephone: BUSINESS_INFO.phoneDisplay,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '11324 21st Pl NE',
        addressLocality: 'Lake Stevens',
        addressRegion: 'WA',
        postalCode: '98258',
        addressCountry: 'US',
      },
    },
    areaServed: SERVICE_AREAS.map((area) => area.cityTitle),
  };
}

export function buildLocationSchema(area: ServiceAreaHub) {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'AutomotiveBusiness',
    name: `${BUSINESS_INFO.name} — ${area.cityTitle}`,
    description: area.quickAnswer,
    url: `${baseUrl}/locations/${area.id}`,
    telephone: BUSINESS_INFO.phoneDisplay,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '11324 21st Pl NE',
      addressLocality: 'Lake Stevens',
      addressRegion: 'WA',
      postalCode: '98258',
      addressCountry: 'US',
    },
    areaServed: {
      '@type': 'City',
      name: area.cityTitle,
      postalCode: area.zipCodes.join(', '),
      geo: {
        '@type': 'GeoCoordinates',
        latitude: area.lat,
        longitude: area.lng,
      },
    },
    sameAs: [BUSINESS_INFO.yelpUrl],
  };
}

export function buildFaqSchema(faqs: ServiceFaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildHowToSchema(
  name: string,
  description: string,
  steps: Array<{ title: string; text: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    step: steps.map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: step.title,
      text: step.text,
    })),
  };
}
