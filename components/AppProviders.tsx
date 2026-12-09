'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  BusinessSettings,
  getDefaultBusinessSettings,
} from '@/lib/business';
import { testFirestoreConnection } from '@/lib/firebase';
import { AnalyticsEventType } from '@/lib/validation';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileActionBar } from './MobileActionBar';
import { FloatingAssistant } from './FloatingAssistant';
import { MapsQuotaBanner } from './MapsQuotaBanner';

interface AppContextValue {
  settings: BusinessSettings;
  settingsLoaded: boolean;
  refreshSettings: () => Promise<void>;
  trackEvent: (eventType: AnalyticsEventType, serviceSlug?: string) => void;
  isAssistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  assistantStarterPrompt: string | null;
  clearAssistantStarterPrompt: () => void;
  openAssistantWithPrompt: (prompt: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProviders');
  }
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const isAdminRoute = pathname.startsWith('/admin');

  const [settings, setSettings] = useState<BusinessSettings>(() =>
    getDefaultBusinessSettings()
  );
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [isAssistantOpen, setAssistantOpen] = useState(false);
  const [assistantStarterPrompt, setAssistantStarterPrompt] = useState<string | null>(
    null
  );

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as { settings?: BusinessSettings };
        if (json.settings) {
          setSettings(json.settings);
        }
      }
    } catch {
      // Keep defaults on transient network issue
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    let active = true;
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { settings?: BusinessSettings } | null) => {
        if (!active) return;
        if (json?.settings) {
          setSettings(json.settings);
        }
        setSettingsLoaded(true);
      })
      .catch(() => {
        if (active) setSettingsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const trackEvent = useCallback(
    (eventType: AnalyticsEventType, serviceSlug = '') => {
      try {
        void fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType,
            pagePath: pathname,
            serviceSlug,
          }),
        });
      } catch {
        // Non-blocking analytics
      }
    },
    [pathname]
  );

  useEffect(() => {
    if (pathname === '/') {
      trackEvent('homepage_visit');
    } else if (
      pathname === '/towing-services' ||
      pathname === '/roadside-assistance'
    ) {
      trackEvent('service_page_view', pathname.slice(1));
    }
  }, [pathname, trackEvent]);

  const openAssistantWithPrompt = useCallback(
    (prompt: string) => {
      setAssistantStarterPrompt(prompt);
      setAssistantOpen(true);
      trackEvent('chatbot_open');
    },
    [trackEvent]
  );

  const clearAssistantStarterPrompt = useCallback(() => {
    setAssistantStarterPrompt(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        settings,
        settingsLoaded,
        refreshSettings,
        trackEvent,
        isAssistantOpen,
        setAssistantOpen,
        assistantStarterPrompt,
        clearAssistantStarterPrompt,
        openAssistantWithPrompt,
      }}
    >
      <MapsQuotaBanner />
      {!isAdminRoute && <Header />}
      <main className={!isAdminRoute ? 'pb-16 md:pb-0' : ''}>{children}</main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <FloatingAssistant />}
      {!isAdminRoute && <MobileActionBar />}
    </AppContext.Provider>
  );
}
