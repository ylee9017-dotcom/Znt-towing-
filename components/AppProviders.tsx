'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  BusinessSettings,
  getDefaultBusinessSettings,
} from '@/lib/business';
import { AnalyticsEventType } from '@/lib/validation';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileActionBar } from './MobileActionBar';
import { FloatingAssistant } from './FloatingAssistant';
import { MapsQuotaBanner } from './MapsQuotaBanner';

interface AppContextValue {
  settings: BusinessSettings;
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
  const [settings] = useState<BusinessSettings>(() =>
    getDefaultBusinessSettings()
  );
  const [isAssistantOpen, setAssistantOpen] = useState(false);
  const [assistantStarterPrompt, setAssistantStarterPrompt] = useState<string | null>(
    null
  );

  const trackEvent = useCallback(
    (_eventType: AnalyticsEventType, _serviceSlug = '') => {
      // Frontend-only mode: no backend analytics tracking
    },
    []
  );

  const openAssistantWithPrompt = useCallback((prompt: string) => {
    setAssistantStarterPrompt(prompt);
    setAssistantOpen(true);
  }, []);

  const clearAssistantStarterPrompt = useCallback(() => {
    setAssistantStarterPrompt(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        settings,
        trackEvent,
        isAssistantOpen,
        setAssistantOpen,
        assistantStarterPrompt,
        clearAssistantStarterPrompt,
        openAssistantWithPrompt,
      }}
    >
      <MapsQuotaBanner />
      <Header />
      <main className="pb-16 md:pb-0">{children}</main>
      <Footer />
      <FloatingAssistant />
      <MobileActionBar />
    </AppContext.Provider>
  );
}
