'use client';

import React from 'react';
import {
  CalendarPlus,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
} from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import { downloadIcsFile } from '@/lib/calendar';
import { BotanicalDivider } from '../BotanicalFlourish';

export function VenueTab() {
  const { venue } = weddingContent;

  const handleAddToCalendar = () => {
    downloadIcsFile(venue.calendarEvent, 'boda-caro-y-esteban.ics');
  };

  return (
    <section
      id="panel-lugar"
      role="tabpanel"
      aria-labelledby="tab-desktop-lugar"
      className="space-y-8 sm:space-y-10"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto rounded-2xl bg-ivory/60 backdrop-blur-xs border border-sand/60 px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-semibold">
          {venue.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-emerald-deep">
          {venue.heading}
        </h2>
        <p className="mt-3 text-sm sm:text-[15px] text-ink/80 leading-relaxed">
          {venue.intro}
        </p>
      </div>

      {/* Ceremony & Reception Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {venue.cards.map((card) => (
          <article
            key={card.id}
            className="editorial-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center rounded-full border border-gold/40 bg-ivory px-3 py-1 text-[11px] uppercase tracking-[0.18em] font-medium text-emerald-deep">
                  {card.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-gold">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  {card.time}
                </span>
              </div>

              <h3 className="font-serif text-2xl sm:text-[26px] text-emerald-deep leading-snug">
                {card.title}
              </h3>
              <p className="mt-1.5 font-medium text-ink text-sm sm:text-[15px]">
                {card.venueName}
              </p>

              <div className="gold-hairline my-4" />

              <div className="flex items-start gap-2.5 text-sm text-muted">
                <MapPin
                  className="w-4 h-4 text-gold shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{card.address}</span>
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-ivory/80 border border-sand/80 px-4 py-3 text-xs sm:text-[13px] text-muted leading-relaxed">
              {card.notes}
            </p>
          </article>
        ))}
      </div>

      {/* Schedule / Itinerario */}
      <div className="editorial-card rounded-2xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <h3 className="font-serif text-2xl sm:text-3xl text-emerald-deep">
            {venue.scheduleTitle}
          </h3>
          <BotanicalDivider className="mt-3" />
        </div>

        <ol className="relative border-l border-gold/40 ml-3 sm:ml-4 space-y-6">
          {venue.schedule.map((item) => (
            <li key={item.time} className="pl-6 sm:pl-7 relative">
              <span
                className="absolute -left-[5.5px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold ring-4 ring-white"
                aria-hidden="true"
              />
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-gold">
                {item.time}
              </p>
              <h4 className="mt-0.5 font-serif text-xl text-emerald-deep">
                {item.title}
              </h4>
              <p className="mt-1 text-sm text-muted leading-relaxed">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Map Embed & Action Buttons */}
      <div className="editorial-card rounded-2xl overflow-hidden">
        <div className="w-full h-[280px] sm:h-[360px] bg-ivory relative">
          <iframe
            title={venue.map.title}
            src={venue.map.embedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="p-5 sm:p-6 bg-white border-t border-sand">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={venue.map.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-sand bg-ivory/70 px-4 py-3 text-sm font-medium text-emerald-deep transition-colors hover:border-gold hover:bg-ivory"
            >
              <MapPin className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
              <span>{venue.map.googleMapsLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
            </a>

            <a
              href={venue.map.wazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-sand bg-ivory/70 px-4 py-3 text-sm font-medium text-emerald-deep transition-colors hover:border-gold hover:bg-ivory"
            >
              <Navigation className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
              <span>{venue.map.wazeLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleAddToCalendar}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-deep px-4 py-3 text-sm font-medium text-ivory transition-colors hover:bg-emerald-hover active:scale-[0.99] cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4 text-gold-soft shrink-0" aria-hidden="true" />
              <span>{venue.map.calendarLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
