'use client';

import React, { useEffect, useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  MessageSquare,
  Pause,
  Phone,
  Play,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import flatbedTwilightImg from '@/src/assets/images/flatbed_recovery_twilight_1796818222536.jpg';
import roadsideNightImg from '@/src/assets/images/roadside_service_night_1796818223318.jpg';
import showcaseTransitImg from '@/src/assets/images/showcase_secure_transit_1796819120376.jpg';
import { BUSINESS_INFO } from '@/lib/business';
import { useAppContext } from './AppProviders';

type StageKey = 'arrival' | 'loading' | 'transport';

interface RecoveryStage {
  key: StageKey;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  image: StaticImageData | string;
  imageAlt: string;
  diagramLabel: string;
}

const RECOVERY_STAGES: RecoveryStage[] = [
  {
    key: 'arrival',
    number: '01',
    title: 'Arrival & Scene Safety',
    subtitle: 'Visible hazard positioning & roadside assessment',
    description:
      'Operators position cleanly off the travel lane, engage amber roof warning lighting, and evaluate vehicle clearance, wheel lockup, or battery condition from the safe non-traffic side.',
    highlights: [
      'Non-traffic-side roadside check & clearance review',
      'Battery, tire, fuel, or lockout evaluation on site',
      'Direct phone coordination before any hookup begins',
    ],
    image: roadsideNightImg,
    imageAlt:
      'ZNT Towing service vehicle parked safely behind a passenger crossover at dusk in Snohomish County',
    diagramLabel: 'Safety positioning & amber beacon alert active',
  },
  {
    key: 'loading',
    number: '02',
    title: 'Flatbed Deck & Winch Loading',
    subtitle: 'Low-angle steel rollback & controlled pull',
    description:
      'For disabled, AWD, or low-clearance vehicles, the hydraulic deck lowers smoothly to meet the asphalt while a controlled winch guides the vehicle straight onto the platform.',
    highlights: [
      'Smooth rollback deck angle for passenger cars and SUVs',
      'Controlled cable winching for non-running vehicles',
      'Keeps all four tires lifted off the pavement during transit',
    ],
    image: flatbedTwilightImg,
    imageAlt:
      'ZNT Towing midnight-navy flatbed rollback tow truck winching a silver SUV onto the angled steel deck in Lake Stevens',
    diagramLabel: 'Deck lowered · Controlled winch pull onto platform',
  },
  {
    key: 'transport',
    number: '03',
    title: '4-Point Securement & Tow',
    subtitle: 'Locked wheel tie-downs & point-to-point transport',
    description:
      'Once centered on the flatbed, the deck returns level and four-point tire straps secure the vehicle before transport to your chosen Lake Stevens or Snohomish County destination.',
    highlights: [
      '4-point tire strap inspection prior to departure',
      'Direct drop-off to repair shops, dealerships, or home',
      'Clear communication from pickup through drop-off',
    ],
    image: showcaseTransitImg,
    imageAlt:
      'Flatbed tow truck transporting a white SUV secured with gold four-point wheel straps along a Snohomish County highway',
    diagramLabel: 'Deck leveled · 4-point tie-downs secured for transit',
  },
];

function StageDiagram2D({ stageKey }: { stageKey: StageKey }) {
  const isArrival = stageKey === 'arrival';
  const isLoading = stageKey === 'loading';
  const isTransport = stageKey === 'transport';

  return (
    <div
      className="bg-[#0B1424] border-t border-[#29394D] px-5 py-4"
      aria-label="2D flatbed recovery sequence diagram"
    >
      <div className="flex items-center justify-between gap-4 mb-3">
        <span className="text-xs font-medium text-slate-300">
          {RECOVERY_STAGES.find((s) => s.key === stageKey)?.diagramLabel}
        </span>
        <span className="text-xs font-mono text-[#E7A52D] tabular-nums">
          Stage {isArrival ? '01' : isLoading ? '02' : '03'} / 03
        </span>
      </div>

      {/* Crisp 2D Animated Schematic */}
      <div className="relative h-24 w-full rounded-lg bg-[#101D31] border border-[#29394D] overflow-hidden px-4">
        {/* Road surface line */}
        <div
          className="absolute inset-x-0 bottom-3 h-px bg-slate-600/70"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-6 bottom-1.5 flex justify-between opacity-35"
          aria-hidden="true"
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <span key={idx} className="w-5 h-0.5 bg-[#E7A52D] rounded-full" />
          ))}
        </div>

        {/* Tow Truck Cab + Animated 2D Deck */}
        <motion.div
          className="absolute bottom-3 left-6 sm:left-12 flex items-end"
          animate={{
            x: isTransport ? 36 : 0,
          }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Rollback Bed */}
          <motion.div
            className="relative w-32 sm:w-40 h-3 bg-[#29394D] border border-slate-500/60 rounded-xs origin-right mr-0.5"
            animate={{
              rotate: isLoading ? -12 : 0,
              y: isLoading ? 2 : -8,
            }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#E7A52D]" />
            {/* Rear truck wheel */}
            <div className="absolute -bottom-3 left-6 w-5 h-5 rounded-full bg-[#0B1424] border-2 border-slate-400" />
          </motion.div>

          {/* Truck Cab */}
          <div className="relative w-14 sm:w-16 h-11 bg-[#1B2E4B] border border-slate-400/50 rounded-tr-md rounded-tl-xs flex flex-col justify-between p-1.5">
            {/* Animated Roof Beacon */}
            <motion.div
              className="absolute -top-2 left-2 w-5 h-1.5 rounded-full bg-[#E7A52D]"
              animate={{
                opacity: isArrival || isLoading ? [0.4, 1, 0.4] : 0.75,
              }}
              transition={{
                duration: 1.1,
                repeat: isArrival || isLoading ? Infinity : 0,
                ease: 'easeInOut',
              }}
            />
            <div className="w-7 h-4 bg-sky-300/30 rounded-xs ml-auto border border-sky-200/30" />
            <div className="w-full h-0.5 bg-[#E7A52D]" />
            {/* Front truck wheel */}
            <div className="absolute -bottom-2.5 right-2 w-5 h-5 rounded-full bg-[#0B1424] border-2 border-slate-400" />
          </div>
        </motion.div>

        {/* Passenger Vehicle Silhouette moving onto deck */}
        <motion.div
          className="absolute bottom-3 left-6 sm:left-12"
          animate={{
            x: isArrival ? -18 : isLoading ? 18 : 54,
            y: isArrival ? 0 : isLoading ? -11 : -16,
            rotate: isLoading ? -12 : 0,
          }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative w-20 sm:w-24 h-7 bg-[#F4F6F8] rounded-t-md rounded-b-xs border border-slate-300 shadow-sm">
            <div className="absolute -top-2.5 left-3 right-4 h-3 bg-[#E2E8F0] rounded-t-md border-t border-x border-slate-300" />
            {/* 4-point tie-down lock highlight */}
            <motion.div
              className="absolute inset-x-1 bottom-0 h-1 bg-[#E7A52D] rounded-full"
              animate={{ opacity: isTransport ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
            <div className="absolute -bottom-2 left-2 w-4 h-4 rounded-full bg-[#0B1424] border-2 border-slate-300" />
            <div className="absolute -bottom-2 right-2 w-4 h-4 rounded-full bg-[#0B1424] border-2 border-slate-300" />
          </div>
        </motion.div>

        {/* Safety cone indicator on arrival */}
        <motion.div
          className="absolute bottom-3 right-6 sm:right-12 flex items-center gap-2"
          animate={{ opacity: isArrival ? 1 : 0.25 }}
          transition={{ duration: 0.3 }}
        >
          <div className="w-2.5 h-4 bg-[#E7A52D] rounded-t-sm border-b-2 border-white" />
          <div className="w-2.5 h-4 bg-[#E7A52D] rounded-t-sm border-b-2 border-white" />
        </motion.div>
      </div>
    </div>
  );
}

export function RecoveryShowcase2D() {
  const { openAssistantWithPrompt, trackEvent } = useAppContext();
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % RECOVERY_STAGES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const activeStage = RECOVERY_STAGES[activeIndex];

  return (
    <section className="py-14 lg:py-16 bg-[#101D31] text-white border-y border-[#29394D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D] mb-2">
              How Our Recovery Process Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Step-by-Step Roadside & Flatbed Handling
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
              Preview each stage from safe roadside arrival through hydraulic deck loading and secure transport across Lake Stevens and Snohomish County.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="self-start lg:self-auto inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-md border border-[#29394D] bg-[#0B1424] text-slate-200 hover:border-[#E7A52D] transition-colors whitespace-nowrap"
          >
            {autoPlay ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                <span>Pause Sequence</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                <span>Play Sequence</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Cols: High-Res Visual + Interactive 2D Stage Diagram */}
          <div className="lg:col-span-7 rounded-xl border border-[#29394D] overflow-hidden bg-[#0B1424] flex flex-col justify-between shadow-2xl">
            <div className="relative h-[240px] sm:h-[300px] lg:h-[320px] w-full overflow-hidden bg-[#0E182A]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStage.key}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeStage.image}
                    alt={activeStage.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    referrerPolicy="no-referrer"
                    className="object-cover object-center"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0B1424] via-[#0B1424]/30 to-transparent"
                    aria-hidden="true"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#E7A52D]">
                    Stage {activeStage.number}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {activeStage.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-300">{activeStage.subtitle}</p>
              </div>
            </div>

            <StageDiagram2D stageKey={activeStage.key} />
          </div>

          {/* Right 5 Cols: Interactive Stage Controls & Details */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="space-y-2.5" role="tablist" aria-label="Recovery stages">
              {RECOVERY_STAGES.map((stage, idx) => {
                const isActive = idx === activeIndex;
                const Icon =
                  stage.key === 'arrival'
                    ? ShieldCheck
                    : stage.key === 'loading'
                      ? Wrench
                      : Truck;
                return (
                  <button
                    key={stage.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveIndex(idx);
                      setAutoPlay(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isActive
                        ? 'bg-[#192942] border-[#E7A52D] text-white'
                        : 'bg-[#0E182A] border-[#29394D] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#E7A52D]' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-display text-xl font-bold tracking-tight truncate">
                          {stage.number}. {stage.title}
                        </span>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isActive ? 'text-[#E7A52D] translate-x-0.5' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#0E182A] border border-[#29394D] rounded-xl p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <p className="text-sm text-slate-200 leading-relaxed">
                  {activeStage.description}
                </p>
                <ul className="space-y-2 text-xs text-slate-300">
                  {activeStage.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#E7A52D] mt-1.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#29394D] flex flex-wrap gap-2.5">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  onClick={() => trackEvent('call_click', 'showcase_2d')}
                  className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 bg-[#E7A52D] hover:bg-[#f0b342] text-[#101D31] font-bold text-xs px-4 py-2 rounded-md transition-colors whitespace-nowrap tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Call {BUSINESS_INFO.phoneDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openAssistantWithPrompt(
                      `I have a question about ${activeStage.title.toLowerCase()} for my vehicle.`
                    )
                  }
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-[#192942] hover:bg-[#29394D] text-white border border-[#29394D] font-semibold text-xs px-4 py-2 rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                  <span>Ask Assistant</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
