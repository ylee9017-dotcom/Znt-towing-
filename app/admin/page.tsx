import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dispatch Portal | ZNT Towing',
  description: 'Protected operations dashboard for ZNT Towing Lake Stevens, WA.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
