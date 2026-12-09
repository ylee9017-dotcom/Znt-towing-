'use client';

import React, { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/business';
import { BookingInput, detectImmediateDanger } from '@/lib/validation';
import { useAppContext } from './AppProviders';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const INITIAL_GREETING =
  "Hi! Welcome to ZNT Towing. I'm your virtual roadside assistant. How can I help you today?";

const QUICK_INTENTS = [
  'Need a Tow Truck',
  'Car Breakdown',
  'Flat Tire',
  'Dead Battery',
  'Out of Fuel',
  'Vehicle Lockout',
  'Vehicle Transport',
];

function createRandomId(prefix: string): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(8);
    window.crypto.getRandomValues(arr);
    const hex = Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${prefix}_${hex}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function FloatingAssistant() {
  const {
    settings,
    trackEvent,
    isAssistantOpen,
    setAssistantOpen,
    assistantStarterPrompt,
    clearAssistantStarterPrompt,
  } = useAppContext();

  const [sessionId, setSessionId] = useState(() => createRandomId('sess'));
  const [sessionToken, setSessionToken] = useState(() => createRandomId('tok'));
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'greeting',
      role: 'assistant',
      text: INITIAL_GREETING,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [collectedFields, setCollectedFields] = useState<Partial<BookingInput>>({});
  const [readyForConfirmation, setReadyForConfirmation] = useState(false);
  const [isEmergencyDanger, setIsEmergencyDanger] = useState(false);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [submissionFailed, setSubmissionFailed] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isAssistantOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isAssistantOpen, messages.length]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: createRandomId('u'),
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setIsSending(true);
    setSubmissionFailed(false);
    if (detectImmediateDanger(trimmed)) {
      setIsEmergencyDanger(true);
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          sessionToken,
          messages: nextHistory.map((m) => ({
            role: m.role,
            text: m.text,
            timestamp: m.timestamp,
          })),
          collectedFields,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const errMsg =
          data.error ||
          `Our virtual assistant could not respond right now. Please call ${BUSINESS_INFO.phoneDisplay}.`;
        setMessages((prev) => [
          ...prev,
          {
            id: createRandomId('a'),
            role: 'assistant',
            text: errMsg,
            timestamp: new Date().toISOString(),
          },
        ]);
        setSubmissionFailed(true);
        return;
      }

      if (data.collectedFields) {
        setCollectedFields(data.collectedFields);
      }
      if (typeof data.isEmergencyDanger === 'boolean') {
        setIsEmergencyDanger(data.isEmergencyDanger);
      }
      setReadyForConfirmation(Boolean(data.readyForConfirmation));
      if (data.bookingId) {
        setCreatedBookingId(data.bookingId);
        setReadyForConfirmation(false);
      }
      if (data.submissionFailed) {
        setSubmissionFailed(true);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createRandomId('a'),
          role: 'assistant',
          text: data.reply || 'How else can I assist you?',
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setSubmissionFailed(true);
      setMessages((prev) => [
        ...prev,
        {
          id: createRandomId('a'),
          role: 'assistant',
          text: `We hit a connection issue reaching our assistant. Please call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay} for immediate assistance.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (isAssistantOpen && assistantStarterPrompt) {
      const prompt = assistantStarterPrompt;
      const timer = setTimeout(() => {
        clearAssistantStarterPrompt();
        void sendMessage(prompt);
      }, 0);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAssistantOpen, assistantStarterPrompt]);

  const handleResetChat = () => {
    setSessionId(createRandomId('sess'));
    setSessionToken(createRandomId('tok'));
    setMessages([
      {
        id: 'greeting',
        role: 'assistant',
        text: INITIAL_GREETING,
        timestamp: new Date().toISOString(),
      },
    ]);
    setCollectedFields({});
    setReadyForConfirmation(false);
    setIsEmergencyDanger(false);
    setCreatedBookingId(null);
    setSubmissionFailed(false);
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <>
      {/* Floating launcher button on desktop & tablet; mobile uses MobileActionBar + floating icon */}
      {!isAssistantOpen && (
        <button
          type="button"
          onClick={() => {
            setAssistantOpen(true);
            trackEvent('chatbot_open');
          }}
          data-testid="floating-assistant-launcher"
          aria-label="Open ZNT Virtual Roadside Assistant"
          className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-3 bg-[#101D31] text-white border border-[#29394D] hover:border-[#E7A52D] shadow-xl rounded-lg px-4 py-3 transition-colors group"
        >
          <span className="w-9 h-9 rounded-md bg-[#E7A52D] text-[#101D31] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="text-left">
            <span className="block text-sm font-semibold leading-tight text-white">
              ZNT Virtual Roadside Assistant
            </span>
            <span className="block text-xs text-slate-300 leading-tight mt-0.5">
              Start a tow or roadside request
            </span>
          </span>
        </button>
      )}

      <AnimatePresence>
        {isAssistantOpen && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-label="ZNT Virtual Roadside Assistant"
            data-testid="floating-assistant-dialog"
            className="fixed bottom-16 md:bottom-6 right-2 left-2 md:left-auto md:right-6 z-50 md:w-[420px] max-h-[82vh] md:max-h-[640px] flex flex-col bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#101D31] text-white px-4 py-3.5 border-b border-[#29394D] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold tracking-wide text-white truncate">
                  ZNT Virtual Roadside Assistant
                </h2>
                <p className="text-xs text-slate-300 truncate">
                  Lake Stevens, WA · {settings.demoMode ? 'Demo Mode Active' : '24/7 Request Intake'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {hasUserMessages && (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    className="text-xs text-slate-300 hover:text-white px-2 py-1 rounded border border-[#29394D] hover:bg-[#29394D] transition-colors"
                  >
                    New Chat
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  aria-label="Close assistant"
                  className="w-8 h-8 rounded-md flex items-center justify-center text-slate-300 hover:text-white hover:bg-[#29394D] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Emergency Danger Banner */}
            {isEmergencyDanger && (
              <div
                role="alert"
                className="bg-red-700 text-white px-4 py-2.5 text-xs flex items-start gap-2.5 shrink-0"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Immediate Safety Notice</p>
                  <p className="text-red-100 mt-0.5">
                    If anyone is injured, trapped, near fire/smoke, or in active highway traffic, move to safety and call{' '}
                    <a href="tel:911" className="underline font-bold text-white">
                      911
                    </a>{' '}
                    immediately.
                  </p>
                </div>
              </div>
            )}

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F4F6F8]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#101D31] text-white'
                        : 'bg-white text-[#101D31] border border-slate-200 shadow-xs'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-strong:text-[#101D31]">
                        <Markdown>{msg.text}</Markdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                </div>
              ))}

              {/* Quick Intent Chips before first user message */}
              {!hasUserMessages && (
                <div className="pt-1">
                  <p className="text-xs font-medium text-slate-600 mb-2">
                    Select a common request or type below:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_INTENTS.map((intent) => (
                      <button
                        key={intent}
                        type="button"
                        onClick={() => void sendMessage(`I need help with: ${intent}`)}
                        className="text-xs font-medium bg-white hover:bg-[#101D31] text-[#101D31] hover:text-white border border-slate-300 rounded-md px-2.5 py-1.5 transition-colors"
                      >
                        {intent}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Confirmation Prompt Card */}
              {readyForConfirmation && !createdBookingId && (
                <div className="bg-amber-50 border border-amber-300 rounded-lg p-3.5 space-y-2.5 text-xs text-[#101D31]">
                  <p className="font-semibold text-sm text-[#101D31]">
                    Ready to Submit Request?
                  </p>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
                    {collectedFields.customerName && (
                      <>
                        <dt className="text-slate-600">Name:</dt>
                        <dd className="font-medium truncate">{collectedFields.customerName}</dd>
                      </>
                    )}
                    {collectedFields.phone && (
                      <>
                        <dt className="text-slate-600">Phone:</dt>
                        <dd className="font-medium tabular-nums truncate">{collectedFields.phone}</dd>
                      </>
                    )}
                    {collectedFields.service && (
                      <>
                        <dt className="text-slate-600">Service:</dt>
                        <dd className="font-medium truncate">{collectedFields.service}</dd>
                      </>
                    )}
                    {(collectedFields.vehicleYear || collectedFields.vehicleMake) && (
                      <>
                        <dt className="text-slate-600">Vehicle:</dt>
                        <dd className="font-medium truncate">
                          {[
                            collectedFields.vehicleYear,
                            collectedFields.vehicleMake,
                            collectedFields.vehicleModel,
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        </dd>
                      </>
                    )}
                    {collectedFields.pickupAddress && (
                      <>
                        <dt className="text-slate-600">Pickup:</dt>
                        <dd className="font-medium truncate">{collectedFields.pickupAddress}</dd>
                      </>
                    )}
                  </dl>
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() =>
                      void sendMessage('Yes, all details are correct. Please confirm and submit my request.')
                    }
                    className="w-full min-h-[40px] bg-[#E7A52D] hover:bg-[#f0b342] disabled:opacity-60 text-[#101D31] font-semibold text-xs rounded-md px-3 py-2 transition-colors"
                  >
                    Confirm & Submit Request
                  </button>
                </div>
              )}

              {/* Saved Booking Receipt */}
              {createdBookingId && (
                <div
                  data-testid="chatbot-booking-receipt"
                  className="bg-emerald-50 border border-emerald-300 rounded-lg p-3.5 space-y-1.5 text-xs text-emerald-950"
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>Request Saved — Status: Pending</span>
                  </div>
                  <p className="font-mono text-sm font-bold text-[#101D31] tabular-nums">
                    Reference: {createdBookingId}
                  </p>
                  <p className="text-emerald-900 leading-relaxed">
                    Not a confirmed dispatch until ZNT Towing reviews and confirms it with you.
                    {settings.demoMode ? ' (Saved in Demo Mode)' : ''}
                  </p>
                </div>
              )}

              {/* Failure Fallback */}
              {submissionFailed && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center justify-between gap-2 text-xs text-red-900">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Call ZNT Towing directly if you need help right now.</span>
                  </div>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    onClick={() => trackEvent('call_click')}
                    className="shrink-0 inline-flex items-center gap-1 bg-[#101D31] text-white font-semibold px-2.5 py-1.5 rounded-md tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Call</span>
                  </a>
                </div>
              )}

              {isSending && (
                <div className="flex items-center gap-2 text-xs text-slate-600 px-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#101D31]" aria-hidden="true" />
                  <span>ZNT Virtual Roadside Assistant is typing…</span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(inputValue);
              }}
              className="bg-white border-t border-slate-200 p-3 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Describe what happened or answer here…"
                disabled={isSending}
                className="flex-1 min-h-[42px] px-3 py-2 text-sm bg-[#F4F6F8] border border-slate-300 rounded-md text-[#101D31] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#E7A52D]"
              />
              <button
                type="submit"
                disabled={isSending || !inputValue.trim()}
                aria-label="Send message"
                className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center bg-[#101D31] hover:bg-[#29394D] disabled:opacity-40 text-white rounded-md px-3 transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
