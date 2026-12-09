import type { Metadata } from 'next';
import { HomePageContent } from '@/components/HomePageContent';

export const metadata: Metadata = {
  title: 'ZNT Towing | 24/7 Towing & Roadside Assistance in Lake Stevens, WA',
  description:
    'Stranded? We are here to get you moving. Request 24/7 vehicle towing, emergency recovery, jump-starts, tire changes, fuel delivery, and lockout help in Lake Stevens, WA.',
  openGraph: {
    title: 'ZNT Towing | Lake Stevens, WA Towing & Roadside Assistance',
    description:
      '24-hour towing and roadside assistance serving Lake Stevens, Marysville, Everett, and Snohomish County, WA.',
  },
};

export default function HomePage() {
  return <HomePageContent />;
}
