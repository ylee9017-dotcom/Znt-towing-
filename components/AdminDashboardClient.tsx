'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  MessageSquare,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  BusinessSettings,
  formatBusinessDateTime,
  SERVICE_CATALOG,
} from '@/lib/business';
import {
  getCalendarAccessToken,
  signInWithGoogleForAdmin,
  signOutAdmin,
  subscribeAuth,
} from '@/lib/firebase';
import { BookingRecord } from '@/lib/firestoreRest';
import { BOOKING_STATUSES, BookingStatus } from '@/lib/validation';
import { useAppContext } from './AppProviders';
import { BrandMark } from './BrandMark';

type AdminTab = 'bookings' | 'chats' | 'analytics' | 'calendar' | 'settings';
type EnvironmentFilter = 'all' | 'production' | 'demo';

interface AdminBooking extends BookingRecord {
  createdAtPacific?: string;
  updatedAtPacific?: string;
}

interface AdminChatSession {
  sessionId: string;
  intent: string;
  isEmergency: boolean;
  bookingId: string;
  summary: string;
  messages: Array<{ role: string; text: string; timestamp: string }>;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AnalyticsSummary {
  counts: Record<string, number>;
  conversionRate: number;
  totalEvents: number;
}

interface CalendarEventItem {
  id: string;
  summary?: string;
  location?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending: 'bg-amber-100 text-amber-900 border-amber-300',
  confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  contacted: 'bg-sky-100 text-sky-900 border-sky-300',
  declined: 'bg-red-100 text-red-900 border-red-300',
  completed: 'bg-slate-200 text-slate-900 border-slate-300',
  cancelled: 'bg-zinc-100 text-zinc-700 border-zinc-300',
};

export function AdminDashboardClient() {
  const { refreshSettings } = useAppContext();

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [unauthorizedMessage, setUnauthorizedMessage] = useState('');

  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [envFilter, setEnvFilter] = useState<EnvironmentFilter>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [chatSessions, setChatSessions] = useState<AdminChatSession[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    counts: {},
    conversionRate: 0,
    totalEvents: 0,
  });
  const [adminSettings, setAdminSettings] = useState<BusinessSettings | null>(null);

  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [editStatus, setEditStatus] = useState<BookingStatus>('pending');
  const [editNotes, setEditNotes] = useState('');
  const [savingBooking, setSavingBooking] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  // Google Calendar state
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState('');
  const [calendarTokenPresent, setCalendarTokenPresent] = useState(false);
  const [calendarConfirmBooking, setCalendarConfirmBooking] =
    useState<AdminBooking | null>(null);
  const [creatingCalendarEvent, setCreatingCalendarEvent] = useState(false);

  const loadAdminData = useCallback(async (firebaseUser: User) => {
    setLoadingData(true);
    setUnauthorizedMessage('');
    setAuthError('');
    try {
      const idToken = await firebaseUser.getIdToken();
      const res = await fetch('/api/admin/bookings', {
        headers: { Authorization: `Bearer ${idToken}` },
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.status === 401 || res.status === 403) {
        setUnauthorizedMessage(
          data.error ||
            'Access denied: this Google account is not an approved ZNT Towing administrator.'
        );
        setBookings([]);
        setChatSessions([]);
        return;
      }
      if (!res.ok) {
        setAuthError(data.error || 'Failed to load admin data.');
        return;
      }

      setBookings(data.bookings ?? []);
      setChatSessions(data.chatSessions ?? []);
      setAnalytics(data.analytics ?? { counts: {}, conversionRate: 0, totalEvents: 0 });
      setAdminSettings(data.settings ?? null);
      setCalendarTokenPresent(Boolean(getCalendarAccessToken()));
    } catch {
      setAuthError('Network error while loading admin dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void loadAdminData(nextUser);
      } else {
        setBookings([]);
        setChatSessions([]);
        setUnauthorizedMessage('');
      }
    });
    return () => unsub();
  }, [loadAdminData]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      const { user: signedUser, calendarAccessToken } = await signInWithGoogleForAdmin();
      setCalendarTokenPresent(Boolean(calendarAccessToken));
      await loadAdminData(signedUser);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setSelectedBooking(null);
    setCalendarEvents([]);
    setCalendarTokenPresent(false);
  };

  const openBookingModal = (b: AdminBooking) => {
    setSelectedBooking(b);
    setEditStatus(b.status);
    setEditNotes(b.internalNotes || '');
  };

  const handleSaveBookingUpdate = async () => {
    if (!user || !selectedBooking) return;
    setSavingBooking(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(
        `/api/admin/bookings/${encodeURIComponent(selectedBooking.bookingId)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            status: editStatus,
            internalNotes: editNotes,
          }),
        }
      );
      if (res.ok) {
        setFeedbackBanner(
          `Updated ${selectedBooking.bookingId} status to ${editStatus.toUpperCase()}.`
        );
        setSelectedBooking(null);
        await loadAdminData(user);
      }
    } finally {
      setSavingBooking(false);
    }
  };

  const handleSeedDemoSamples = async () => {
    if (!user) return;
    setSeedingDemo(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ action: 'seed_demo_records' }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedbackBanner(
          `Created ${data.seededCount ?? 0} labeled fictional demo sample records.`
        );
        await loadAdminData(user);
      }
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleSaveSettings = async (next: BusinessSettings) => {
    if (!user) return;
    setSavingSettings(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        const data = await res.json();
        setAdminSettings(data.settings);
        await refreshSettings();
        setFeedbackBanner('Business settings saved to Firestore.');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const loadCalendarEvents = async () => {
    if (!user) return;
    const oauthToken = getCalendarAccessToken();
    if (!oauthToken) {
      setCalendarTokenPresent(false);
      setCalendarError('Click "Reconnect Google Calendar" to grant a fresh calendar session.');
      return;
    }
    setCalendarLoading(true);
    setCalendarError('');
    try {
      const firebaseToken = await user.getIdToken();
      const res = await fetch('/api/calendar/events', {
        headers: {
          Authorization: `Bearer ${oauthToken}`,
          'X-Firebase-Id-Token': firebaseToken,
        },
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setCalendarError(data.error || 'Could not load Google Calendar events.');
        return;
      }
      setCalendarEvents(data.events ?? []);
    } catch {
      setCalendarError('Failed to connect to Google Calendar.');
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleConfirmAddCalendarEvent = async () => {
    if (!user || !calendarConfirmBooking) return;
    const oauthToken = getCalendarAccessToken();
    if (!oauthToken) {
      setCalendarConfirmBooking(null);
      setActiveTab('calendar');
      setCalendarError(
        'Please click "Reconnect Google Calendar" first to authorize Calendar access for this session.'
      );
      return;
    }

    setCreatingCalendarEvent(true);
    try {
      const firebaseToken = await user.getIdToken();
      const res = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${oauthToken}`,
          'X-Firebase-Id-Token': firebaseToken,
        },
        body: JSON.stringify({
          bookingId: calendarConfirmBooking.bookingId,
          customerName: calendarConfirmBooking.customerName,
          phone: calendarConfirmBooking.phone,
          service: calendarConfirmBooking.service,
          pickupAddress: calendarConfirmBooking.pickupAddress,
          destination: calendarConfirmBooking.destination,
          preferredDate: calendarConfirmBooking.preferredDate,
          preferredTime: calendarConfirmBooking.preferredTime,
          problemDescription: calendarConfirmBooking.problemDescription,
          isDemo: calendarConfirmBooking.isDemo,
        }),
      });
      const data = await res.json();
      if (res.ok && data.eventId) {
        await fetch(
          `/api/admin/bookings/${encodeURIComponent(calendarConfirmBooking.bookingId)}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${firebaseToken}`,
            },
            body: JSON.stringify({
              status: calendarConfirmBooking.status,
              calendarEventId: data.eventId,
            }),
          }
        );
        setFeedbackBanner(
          `Added dispatch event for ${calendarConfirmBooking.bookingId} to Google Calendar.`
        );
        setCalendarConfirmBooking(null);
        await loadAdminData(user);
      } else {
        setCalendarError(data.error || 'Could not add Google Calendar event.');
      }
    } finally {
      setCreatingCalendarEvent(false);
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (envFilter === 'production' && b.isDemo) return false;
      if (envFilter === 'demo' && !b.isDemo) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = [
          b.bookingId,
          b.customerName,
          b.phone,
          b.service,
          b.vehicleMake,
          b.vehicleModel,
          b.pickupAddress,
          b.destination,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, envFilter, statusFilter, searchQuery]);

  const kpiStats = useMemo(() => {
    const scope = bookings.filter((b) => {
      if (envFilter === 'production') return !b.isDemo;
      if (envFilter === 'demo') return b.isDemo;
      return true;
    });
    return {
      total: scope.length,
      pending: scope.filter((b) => b.status === 'pending').length,
      confirmed: scope.filter((b) => b.status === 'confirmed').length,
      completed: scope.filter((b) => b.status === 'completed').length,
    };
  }, [bookings, envFilter]);

  const linkedChatSession = useMemo(() => {
    if (!selectedBooking?.chatSessionId) return null;
    return (
      chatSessions.find((s) => s.sessionId === selectedBooking.chatSessionId) ?? null
    );
  }, [selectedBooking, chatSessions]);

  const exportCsv = () => {
    const headers = [
      'bookingId',
      'status',
      'isDemo',
      'customerName',
      'phone',
      'service',
      'vehicleYear',
      'vehicleMake',
      'vehicleModel',
      'vehicleType',
      'pickupAddress',
      'destination',
      'preferredDate',
      'preferredTime',
      'problemDescription',
      'source',
      'createdAtPacific',
    ];
    const rows = filteredBookings.map((b) =>
      headers
        .map((h) => escapeCsvCell((b as unknown as Record<string, unknown>)[h]))
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `znt-towing-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#101D31] text-white flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#E7A52D]" aria-hidden="true" />
          <span>Checking ZNT Towing Admin session…</span>
        </div>
      </div>
    );
  }

  // Unauthenticated gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#101D31] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#182840] border border-[#29394D] rounded-2xl p-8 space-y-6 shadow-2xl">
          <div className="space-y-3">
            <BrandMark size="md" />
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D] pt-1">
              Protected Portal
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              ZNT Towing Admin Dashboard
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in with an authorized administrator Google account to manage dispatch requests, AI chat logs, service availability, and Google Calendar sync.
            </p>
          </div>

          {authError && (
            <div className="bg-red-950/70 border border-red-400/40 text-red-100 rounded-lg p-3 text-xs">
              {authError}
            </div>
          )}

          {/* Official Google Sign-In button pattern */}
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleSignIn()}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-[#1f1f1f] font-medium text-sm px-4 py-2.5 rounded-md border border-[#747775] shadow-sm transition-colors disabled:opacity-60"
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#101D31]" aria-hidden="true" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            )}
            <span>{signingIn ? 'Signing in…' : 'Sign in with Google'}</span>
          </button>

          <div className="pt-2 border-t border-[#29394D] flex items-center justify-between text-xs text-slate-400">
            <Link href="/" className="hover:text-white underline">
              ← Return to Public Website
            </Link>
            <span>Lake Stevens, WA</span>
          </div>
        </div>
      </div>
    );
  }

  // Unauthorized signed-in user gate
  if (unauthorizedMessage) {
    return (
      <div className="min-h-screen bg-[#101D31] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#182840] border border-red-400/40 rounded-2xl p-8 space-y-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-[#E7A52D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-bold">Unauthorized Account</h1>
              <p className="text-xs text-slate-300 mt-1">Signed in as {user.email}</p>
            </div>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{unauthorizedMessage}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 bg-[#E7A52D] text-[#101D31] font-semibold text-xs px-4 py-2.5 rounded-md"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out & Switch Account</span>
            </button>
            <Link href="/" className="text-xs text-slate-300 hover:text-white underline">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#101D31]">
      {/* Admin Top Header */}
      <header className="bg-[#101D31] text-white border-b border-[#29394D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="whitespace-nowrap shrink-0"
            >
              <BrandMark size="sm" />
            </Link>
            <span className="hidden sm:inline text-xs text-slate-400 border-l border-[#29394D] pl-4 truncate">
              Admin Dispatch & Operations · {user.email}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              className="text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded border border-[#29394D]"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={() => void loadAdminData(user)}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 text-xs bg-[#29394D] hover:bg-[#354963] text-white px-3 py-1.5 rounded"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 text-xs bg-[#E7A52D] text-[#101D31] font-semibold px-3 py-1.5 rounded"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {adminSettings?.demoMode && (
          <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-lg px-4 py-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Demo Mode Active:</strong> New bookings are flagged{' '}
              <code>isDemo=true</code> and real dispatch email notifications are suppressed.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="text-xs font-semibold underline text-[#101D31]"
            >
              Configure in Settings
            </button>
          </div>
        )}

        {feedbackBanner && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-lg px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>{feedbackBanner}</span>
            </span>
            <button
              type="button"
              onClick={() => setFeedbackBanner('')}
              aria-label="Dismiss notice"
              className="text-emerald-800 hover:text-emerald-950"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          {(
            [
              { id: 'bookings', label: 'Bookings', icon: Database },
              { id: 'chats', label: 'AI Chat Logs', icon: MessageSquare },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'calendar', label: 'Google Calendar', icon: Calendar },
              { id: 'settings', label: 'Business Settings', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'calendar' && calendarTokenPresent && calendarEvents.length === 0) {
                    void loadCalendarEvents();
                  }
                }}
                className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#101D31] text-white border-[#101D31]'
                    : 'bg-white text-[#101D31] border-slate-200 hover:border-[#29394D]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#E7A52D]' : 'text-slate-500'}`} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-medium text-slate-500">Total Requests</p>
                <p className="font-display text-3xl font-bold text-[#101D31] tabular-nums mt-1">
                  {kpiStats.total}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-medium text-amber-800">Pending Review</p>
                <p className="font-display text-3xl font-bold text-amber-700 tabular-nums mt-1">
                  {kpiStats.pending}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-medium text-emerald-800">Confirmed</p>
                <p className="font-display text-3xl font-bold text-emerald-700 tabular-nums mt-1">
                  {kpiStats.confirmed}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-medium text-slate-600">Completed</p>
                <p className="font-display text-3xl font-bold text-[#101D31] tabular-nums mt-1">
                  {kpiStats.completed}
                </p>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'production', 'demo'] as EnvironmentFilter[]).map((env) => (
                  <button
                    key={env}
                    type="button"
                    onClick={() => setEnvFilter(env)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-md border ${
                      envFilter === env
                        ? 'bg-[#101D31] text-white border-[#101D31]'
                        : 'bg-[#F4F6F8] text-slate-700 border-slate-200'
                    }`}
                  >
                    {env === 'all'
                      ? 'All Records'
                      : env === 'production'
                        ? 'Production Only'
                        : 'Demo Only (isDemo)'}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
                <div className="relative min-w-[200px]">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ID, name, phone, location…"
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F4F6F8] border border-slate-300 rounded-md"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="py-1.5 px-2.5 text-xs bg-[#F4F6F8] border border-slate-300 rounded-md"
                >
                  <option value="all">All Statuses</option>
                  {BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.toUpperCase()}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={seedingDemo}
                  onClick={() => void handleSeedDemoSamples()}
                  className="text-xs font-semibold border border-slate-300 hover:border-[#101D31] px-3 py-1.5 rounded-md bg-white"
                >
                  {seedingDemo ? 'Seeding…' : 'Seed Demo Samples'}
                </button>

                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#E7A52D] text-[#101D31] px-3 py-1.5 rounded-md"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#101D31] text-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Reference</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Customer</th>
                      <th className="py-3 px-4 font-semibold">Service & Vehicle</th>
                      <th className="py-3 px-4 font-semibold">Pickup</th>
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center text-slate-500">
                          No booking requests match the current filters. Use &ldquo;Seed Demo Samples&rdquo; or submit a request via the public site.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b.bookingId} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono font-semibold text-[#101D31] whitespace-nowrap tabular-nums">
                            {b.bookingId}
                            <span className="block font-sans font-normal text-[11px] text-slate-500 mt-0.5">
                              {b.createdAtPacific || formatBusinessDateTime(b.createdAt)}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block border px-2 py-0.5 rounded font-semibold uppercase text-[11px] ${
                                STATUS_COLORS[b.status] || STATUS_COLORS.pending
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#101D31]">{b.customerName}</p>
                            <p className="text-slate-600 tabular-nums">{b.phone}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#101D31]">{b.service}</p>
                            <p className="text-slate-600">
                              {b.vehicleYear} {b.vehicleMake} {b.vehicleModel}
                            </p>
                          </td>
                          <td className="py-3 px-4 max-w-[220px]">
                            <p className="truncate text-slate-800">{b.pickupAddress}</p>
                            {b.destination && (
                              <p className="truncate text-[11px] text-slate-500">
                                → {b.destination}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {b.isDemo ? (
                              <span className="text-[11px] font-semibold text-amber-800">
                                DEMO
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-800">
                                PROD
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => openBookingModal(b)}
                              className="font-semibold text-[#101D31] hover:underline"
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => setCalendarConfirmBooking(b)}
                              className="font-semibold text-[#29394D] hover:text-[#101D31] underline"
                            >
                              Calendar
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CHATS TAB */}
        {activeTab === 'chats' && (
          <div className="space-y-4">
            {chatSessions.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                No AI roadside assistant conversations recorded yet.
              </div>
            ) : (
              chatSessions.map((session) => (
                <div
                  key={session.sessionId}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs font-bold text-[#101D31]">
                        {session.sessionId}
                      </span>
                      <span className="text-xs font-semibold text-[#29394D]">
                        Intent: {session.intent}
                      </span>
                      {session.isEmergency && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Emergency Triggered</span>
                        </span>
                      )}
                      {session.bookingId && (
                        <span className="font-mono text-xs text-emerald-800 font-semibold">
                          Booking: {session.bookingId}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {formatBusinessDateTime(session.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{session.summary}</p>
                  <div className="bg-[#F4F6F8] rounded-lg p-3 space-y-2 max-h-52 overflow-y-auto text-xs">
                    {(session.messages ?? []).map((m, i) => (
                      <div key={`${session.sessionId}-${i}`}>
                        <span className="font-semibold uppercase text-[#29394D] mr-2">
                          {m.role}:
                        </span>
                        <span className="text-slate-800">{m.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#101D31] text-white rounded-xl p-5">
                <p className="text-xs text-slate-300">Booking Conversion Rate</p>
                <p className="font-display text-4xl font-bold text-[#E7A52D] tabular-nums mt-1">
                  {analytics.conversionRate}%
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Successes / (Chat Conversations + Form Starts)
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Homepage Visits</p>
                <p className="font-display text-4xl font-bold text-[#101D31] tabular-nums mt-1">
                  {analytics.counts.homepage_visit ?? 0}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Phone Call Clicks</p>
                <p className="font-display text-4xl font-bold text-[#101D31] tabular-nums mt-1">
                  {analytics.counts.call_click ?? 0}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Booking Successes</p>
                <p className="font-display text-4xl font-bold text-emerald-700 tabular-nums mt-1">
                  {analytics.counts.booking_success ?? 0}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-2xl font-bold mb-4">
                Event Funnel Breakdown ({analytics.totalEvents} tracked events)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {Object.entries(analytics.counts).map(([key, count]) => (
                  <div key={key} className="bg-[#F4F6F8] rounded-lg p-3 border border-slate-200">
                    <p className="font-mono text-slate-600">{key}</p>
                    <p className="font-display text-2xl font-bold text-[#101D31] tabular-nums mt-1">
                      {count}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* GOOGLE CALENDAR TAB */}
        {activeTab === 'calendar' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#101D31]">
                  Google Calendar Dispatch Sync
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  View upcoming events on your primary Google Calendar or add any confirmed booking via the Bookings tab.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!calendarTokenPresent && (
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    className="text-xs font-semibold bg-[#E7A52D] text-[#101D31] px-4 py-2 rounded-md"
                  >
                    Reconnect Google Calendar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void loadCalendarEvents()}
                  disabled={calendarLoading}
                  className="text-xs font-semibold bg-[#101D31] text-white px-4 py-2 rounded-md"
                >
                  {calendarLoading ? 'Loading…' : 'Sync Primary Calendar'}
                </button>
              </div>
            </div>

            {calendarError && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3 text-xs">
                {calendarError}
              </div>
            )}

            <div className="space-y-2.5">
              {calendarEvents.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No upcoming events loaded yet. Click &ldquo;Sync Primary Calendar&rdquo; above.
                </p>
              ) : (
                calendarEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#101D31]">
                        {ev.summary || '(Untitled Event)'}
                      </p>
                      <p className="text-slate-600 tabular-nums mt-0.5">
                        {ev.start?.dateTime
                          ? formatBusinessDateTime(ev.start.dateTime)
                          : ev.start?.date}{' '}
                        {ev.location ? `· ${ev.location}` : ''}
                      </p>
                    </div>
                    {ev.htmlLink && (
                      <a
                        href={ev.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#29394D] hover:underline"
                      >
                        <span>Open in Calendar</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && adminSettings && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#101D31]">
                Business & Service Configuration
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Control Demo Mode, online service availability, and review email notification readiness.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-[#101D31]">Demo Mode (`DEMO_MODE`)</p>
                  <p className="text-xs text-slate-600 mt-1">
                    When enabled, bookings are marked <code>isDemo=true</code> and external dispatch notifications are suppressed.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() =>
                    void handleSaveSettings({
                      ...adminSettings,
                      demoMode: !adminSettings.demoMode,
                    })
                  }
                  className={`px-3.5 py-2 rounded-md text-xs font-bold shrink-0 ${
                    adminSettings.demoMode
                      ? 'bg-[#E7A52D] text-[#101D31]'
                      : 'bg-emerald-700 text-white'
                  }`}
                >
                  {adminSettings.demoMode ? 'DEMO ON' : 'PRODUCTION'}
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg p-4">
                <p className="font-semibold text-sm text-[#101D31]">
                  Owner Email Notifications
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Status: {adminSettings.emailProviderStatus}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Primary listed phone: {BUSINESS_INFO.phoneDisplay}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm text-[#101D31] mb-3">
                Configurable Service Availability (Synced with Public Catalog & AI Assistant)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SERVICE_CATALOG.map((svc) => {
                  const enabled = adminSettings.enabledServices[svc.slug] !== false;
                  return (
                    <div
                      key={svc.slug}
                      className="border border-slate-200 rounded-lg p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-xs text-[#101D31]">{svc.name}</p>
                        <p className="text-[11px] text-slate-500 capitalize">{svc.category}</p>
                      </div>
                      <button
                        type="button"
                        disabled={savingSettings}
                        onClick={() =>
                          void handleSaveSettings({
                            ...adminSettings,
                            enabledServices: {
                              ...adminSettings.enabledServices,
                              [svc.slug]: !enabled,
                            },
                          })
                        }
                        className={`px-3 py-1.5 rounded text-xs font-semibold ${
                          enabled
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-slate-100 text-slate-600 border border-slate-300'
                        }`}
                      >
                        {enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Booking details"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="bg-[#101D31] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-sm font-bold text-[#E7A52D]">
                  {selectedBooking.bookingId}
                </p>
                <p className="text-xs text-slate-300">
                  {selectedBooking.isDemo ? 'Demo Record (isDemo=true)' : 'Production Record'} ·{' '}
                  {selectedBooking.source}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F4F6F8] p-4 rounded-lg border border-slate-200">
                <div>
                  <p className="text-slate-500 text-xs">Customer</p>
                  <p className="font-semibold">{selectedBooking.customerName}</p>
                  <p className="tabular-nums text-slate-700">{selectedBooking.phone}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Requested Service</p>
                  <p className="font-semibold">{selectedBooking.service}</p>
                  <p className="text-slate-700 tabular-nums">
                    {selectedBooking.preferredDate} · {selectedBooking.preferredTime}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Vehicle</p>
                  <p className="font-semibold">
                    {selectedBooking.vehicleYear} {selectedBooking.vehicleMake}{' '}
                    {selectedBooking.vehicleModel}
                  </p>
                  <p className="text-slate-700">{selectedBooking.vehicleType}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Locations</p>
                  <p className="font-medium">Pickup: {selectedBooking.pickupAddress}</p>
                  {selectedBooking.destination && (
                    <p className="text-slate-700">
                      Destination: {selectedBooking.destination}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-600 mb-1">
                  Problem Description
                </p>
                <p className="bg-slate-50 border border-slate-200 rounded-md p-3 text-sm">
                  {selectedBooking.problemDescription}
                </p>
              </div>

              {linkedChatSession && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1">
                    Linked AI Conversation Summary
                  </p>
                  <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-xs space-y-1.5">
                    <p className="font-medium text-[#101D31]">{linkedChatSession.summary}</p>
                    <p className="text-slate-500">
                      Messages captured: {linkedChatSession.messages?.length ?? 0}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="admin-edit-status"
                    className="block text-xs font-semibold mb-1"
                  >
                    Booking Status
                  </label>
                  <select
                    id="admin-edit-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-xs font-semibold mb-1">Google Calendar</p>
                  <button
                    type="button"
                    onClick={() => setCalendarConfirmBooking(selectedBooking)}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-[#101D31] rounded-md text-xs font-semibold px-3 py-2"
                  >
                    <Calendar className="w-4 h-4 text-[#E7A52D]" aria-hidden="true" />
                    <span>
                      {selectedBooking.calendarEventId
                        ? 'Synced — Create Another Event'
                        : 'Add to Google Calendar'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-edit-notes"
                  className="block text-xs font-semibold mb-1"
                >
                  Internal Dispatch Notes
                </label>
                <textarea
                  id="admin-edit-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  placeholder="Add internal confirmation or driver notes…"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="text-xs font-semibold px-4 py-2 rounded-md border border-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingBooking}
                  onClick={() => void handleSaveBookingUpdate()}
                  className="text-xs font-bold px-5 py-2.5 rounded-md bg-[#E7A52D] text-[#101D31]"
                >
                  {savingBooking ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Explicit User Confirmation Modal before Writing to Google Calendar */}
      {calendarConfirmBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Google Calendar event creation"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <h3 className="font-display text-2xl font-bold text-[#101D31]">
              Confirm Google Calendar Event
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This will create an event on your primary Google Calendar in Pacific Time (America/Los_Angeles):
            </p>
            <div className="bg-[#F4F6F8] border border-slate-200 rounded-lg p-3.5 text-xs space-y-1">
              <p className="font-semibold text-[#101D31]">
                {calendarConfirmBooking.isDemo ? '[DEMO] ' : ''}
                ZNT Towing — {calendarConfirmBooking.service} ({calendarConfirmBooking.bookingId})
              </p>
              <p>Customer: {calendarConfirmBooking.customerName}</p>
              <p>Location: {calendarConfirmBooking.pickupAddress}</p>
              <p className="tabular-nums">
                Schedule: {calendarConfirmBooking.preferredDate} at{' '}
                {calendarConfirmBooking.preferredTime}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCalendarConfirmBooking(null)}
                className="text-xs font-semibold px-4 py-2 rounded-md border border-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={creatingCalendarEvent}
                onClick={() => void handleConfirmAddCalendarEvent()}
                className="text-xs font-bold px-4 py-2 rounded-md bg-[#101D31] text-white"
              >
                {creatingCalendarEvent ? 'Adding Event…' : 'Confirm & Create Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
