'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import { BotanicalDivider, BotanicalSprig } from './BotanicalFlourish';

interface HeroHeaderProps {
  partyName: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

const TARGET_TIMESTAMP = new Date(weddingContent.couple.targetIso).getTime();

function computeTimeRemaining(nowMs: number): TimeRemaining {
  const diff = TARGET_TIMESTAMP - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isPast: false };
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

export function HeroHeader({ partyName }: HeroHeaderProps) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(computeTimeRemaining(Date.now()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const countdownItems = [
    {
      label: weddingContent.hero.units.days,
      value: timeLeft ? String(timeLeft.days) : '--',
    },
    {
      label: weddingContent.hero.units.hours,
      value: timeLeft ? padTwo(timeLeft.hours) : '--',
    },
    {
      label: weddingContent.hero.units.minutes,
      value: timeLeft ? padTwo(timeLeft.minutes) : '--',
    },
    {
      label: weddingContent.hero.units.seconds,
      value: timeLeft ? padTwo(timeLeft.seconds) : '--',
    },
  ];

  return (
    <header className="relative overflow-hidden pt-10 pb-10 sm:pt-14 sm:pb-12 px-4">
      {/* Subtle botanical flourishes */}
      <BotanicalSprig className="pointer-events-none absolute -top-4 -right-6 w-40 h-40 sm:w-60 sm:h-60 text-emerald-deep/[0.06]" />
      <BotanicalSprig className="pointer-events-none absolute -bottom-8 -left-6 w-36 h-36 sm:w-52 sm:h-52 text-gold/[0.12] rotate-180" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-3xl text-center"
      >
        {/* Personalized Party Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/85 px-4 py-1.5 shadow-xs backdrop-blur-xs mb-6 max-w-full">
          <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-[13px] text-muted truncate">
            {weddingContent.hero.invitationForPrefix}{' '}
            <strong className="font-semibold text-emerald-deep">
              {partyName}
            </strong>
          </span>
        </div>

        {/* Monogram */}
        <p className="font-serif text-sm uppercase tracking-[0.35em] text-gold mb-2 drop-shadow-[0_1px_10px_rgba(250,247,242,0.9)]">
          {weddingContent.couple.monogram}
        </p>

        {/* Couple Names */}
        <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-normal tracking-tight text-emerald-deep leading-[1.06] drop-shadow-[0_2px_14px_rgba(250,247,242,0.92)]">
          {weddingContent.couple.names}
        </h1>

        {/* Date & Location */}
        <p className="mt-3 font-serif italic text-xl sm:text-2xl text-ink drop-shadow-[0_1px_10px_rgba(250,247,242,0.9)]">
          {weddingContent.couple.dateDisplay}
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.24em] text-ink/80 font-medium drop-shadow-[0_1px_8px_rgba(250,247,242,0.9)]">
          {weddingContent.couple.locationShort}
        </p>

        <BotanicalDivider className="my-6" />

        <p className="mx-auto max-w-xl text-sm sm:text-[15px] text-ink/85 font-medium leading-relaxed drop-shadow-[0_1px_10px_rgba(250,247,242,0.95)]">
          {weddingContent.couple.tagline}
        </p>

        {/* Live Countdown */}
        <div className="mt-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-ink/80 font-medium mb-3.5 drop-shadow-[0_1px_8px_rgba(250,247,242,0.95)]">
            {weddingContent.hero.countdownHeading}
          </p>

          {timeLeft?.isPast ? (
            <div className="inline-block rounded-xl border border-gold/40 bg-white px-6 py-4 font-serif text-2xl text-emerald-deep shadow-xs">
              {weddingContent.hero.countdownPassed}
            </div>
          ) : (
            <div
              className="mx-auto grid max-w-lg grid-cols-4 gap-2 sm:gap-4"
              aria-label="Cuenta regresiva para la boda"
            >
              {countdownItems.map((item) => (
                <div
                  key={item.label}
                  className="editorial-card rounded-xl px-2 py-3 sm:px-4 sm:py-4 flex flex-col items-center justify-center"
                >
                  <span className="font-serif text-2xl sm:text-4xl font-medium text-emerald-deep tabular-nums leading-none">
                    {item.value}
                  </span>
                  <span className="mt-1.5 text-[10px] sm:text-xs uppercase tracking-[0.16em] text-muted">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </header>
  );
}
