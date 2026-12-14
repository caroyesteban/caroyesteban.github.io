'use client';

import React from 'react';
import { Ban, Sparkles } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import { withBasePath } from '@/lib/assets';
import { BotanicalDivider } from '../BotanicalFlourish';

export function DressCodeTab() {
  const { dressCode } = weddingContent;

  return (
    <section
      id="panel-vestimenta"
      role="tabpanel"
      aria-labelledby="tab-desktop-vestimenta"
      className="space-y-8 sm:space-y-10"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto rounded-2xl bg-ivory/60 backdrop-blur-xs border border-sand/60 px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-semibold">
          {dressCode.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-emerald-deep">
          {dressCode.heading}
        </h2>
        <p className="mt-3 text-sm sm:text-[15px] text-ink/80 leading-relaxed">
          {dressCode.intro}
        </p>
      </div>

      {/* Ellas / Ellos Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {[dressCode.women, dressCode.men].map((group) => (
          <article
            key={group.title}
            className="editorial-card rounded-2xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-3xl text-emerald-deep">
                {group.title}
              </h3>
              <Sparkles className="w-4 h-4 text-gold" aria-hidden="true" />
            </div>

            <div className="gold-hairline my-5" />

            <div className="mb-5 overflow-hidden rounded-xl border border-sand/80 bg-[#FAF7F2]">
              <img
                src={withBasePath(group.image)}
                alt={group.imageAlt}
                loading="lazy"
                className="w-full h-auto block object-contain"
              />
            </div>

            <ul className="space-y-3.5">
              {group.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-sm text-ink/90 leading-relaxed"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 rounded-full bg-gold shrink-0"
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {/* Restricted Colors Card */}
      <div className="editorial-card rounded-2xl p-6 sm:p-8 text-center">
        <div className="mx-auto w-10 h-10 rounded-full bg-error/[0.08] border border-error/25 flex items-center justify-center mb-3">
          <Ban className="w-4 h-4 text-error" aria-hidden="true" />
        </div>
        <h3 className="font-serif text-2xl sm:text-3xl text-emerald-deep">
          {dressCode.restrictedTitle}
        </h3>
        <BotanicalDivider className="my-3" />
        <p className="mx-auto max-w-xl text-sm text-muted leading-relaxed">
          {dressCode.restrictedIntro}
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
          {dressCode.restrictedGroups.map((item) => (
            <div
              key={item.group}
              className="rounded-xl border border-sand bg-ivory/80 px-5 py-4 flex flex-col items-center gap-3"
            >
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-emerald-deep">
                {item.group}
              </p>

              <div className="flex items-center justify-center gap-4">
                {item.colors.map((color) => (
                  <div
                    key={color.name}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div className="relative flex items-center justify-center">
                      <span
                        className="w-10 h-10 rounded-full border border-ink/20 shadow-xs"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute w-11 h-[2px] rotate-[-35deg] rounded-full bg-error/85"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="text-xs font-medium text-ink/85">
                      {color.name}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-muted">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
