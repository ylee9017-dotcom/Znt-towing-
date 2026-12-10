import type { Metadata } from 'next';
import { HomePageContent } from '@/components/HomePageContent';
import { SERVICE_CATALOG } from '@/lib/business';
import { buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'ZNT Towing | 24/7 Towing & Roadside Assistance in Lake Stevens, WA',
  description:
    'Stranded? We are here to get you moving. Request 24/7 vehicle towing, emergency recovery, jump-starts, tire changes, fuel delivery, and lockout help in Lake Stevens, WA.',
  path: '/',
});

export default function HomePage() {
  const homeFaqSchema = buildFaqSchema(SERVICE_CATALOG.slice(0, 6).map((s) => s.faqs[0]));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqSchema) }}
      />
      <HomePageContent />
    </>
  );
}
