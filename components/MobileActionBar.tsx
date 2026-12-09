'use client';

import { MessageSquare, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';
import { useAppContext } from './AppProviders';

export function MobileActionBar() {
  const { setAssistantOpen, trackEvent } = useAppContext();

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#101D31] border-t border-[#29394D] px-3 py-2 flex items-center gap-2">
      <a
        href={BUSINESS_INFO.phoneHref}
        onClick={() => trackEvent('call_click')}
        className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#E7A52D] text-[#101D31] font-semibold text-sm rounded-md px-3 py-2 whitespace-nowrap tabular-nums"
      >
        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Call (425) 524-8826</span>
      </a>
      <button
        type="button"
        onClick={() => {
          setAssistantOpen(true);
          trackEvent('chatbot_open');
        }}
        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#29394D] text-white font-medium text-sm rounded-md px-3.5 py-2 whitespace-nowrap"
      >
        <MessageSquare className="w-4 h-4 shrink-0 text-[#E7A52D]" aria-hidden="true" />
        <span>AI Help</span>
      </button>
    </div>
  );
}
