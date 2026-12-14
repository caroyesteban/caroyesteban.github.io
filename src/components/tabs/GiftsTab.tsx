'use client';

import React from 'react';
import { MailOpen } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import { BotanicalDivider } from '../BotanicalFlourish';

export function GiftsTab() {
  const { gifts } = weddingContent;

  return (
    <section
      id="panel-regalos"
      role="tabpanel"
      aria-labelledby="tab-desktop-regalos"
    >
      <div className="editorial-card rounded-2xl px-6 py-10 sm:px-10 sm:py-12 max-w-2xl mx-auto text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-ivory border border-gold/40 flex items-center justify-center mb-5">
          <MailOpen className="w-5 h-5 text-gold" aria-hidden="true" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-semibold">
          {gifts.eyebrow}
        </p>

        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-emerald-deep">
          {gifts.heading}
        </h2>

        <BotanicalDivider className="my-5" />

        <p className="text-sm sm:text-base text-ink/85 leading-relaxed max-w-xl mx-auto">
          {gifts.intro}
        </p>
      </div>
    </section>
  );
}
