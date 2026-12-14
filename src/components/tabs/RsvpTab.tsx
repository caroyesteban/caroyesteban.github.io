'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, CheckCircle2, Sparkles, Users } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import { confirmGuestRsvp } from '@/lib/rsvpService';
import type { Guest, Party } from '@/lib/types';
import { ConfirmModal } from './ConfirmModal';

interface RsvpTabProps {
  party: Party;
  onGuestConfirmed: (updatedGuest: Guest) => void;
}

function formatConfirmedDate(iso: string | null): string | null {
  if (!iso) return null;
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat('es-CR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return null;
  }
}

function formatProgressText(confirmed: number, total: number): string {
  if (total === 1) {
    return confirmed === 1
      ? '1 de 1 persona confirmada'
      : '0 de 1 persona confirmada';
  }
  return `${confirmed} de ${total} personas confirmadas`;
}

export function RsvpTab({ party, onGuestConfirmed }: RsvpTabProps) {
  const { rsvp } = weddingContent;
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const totalGuests = party.guests.length;
  const confirmedGuests = party.guests.filter((g) => g.is_confirmed).length;
  const progressPercent =
    totalGuests > 0 ? Math.round((confirmedGuests / totalGuests) * 100) : 0;
  const allConfirmed = totalGuests > 0 && confirmedGuests === totalGuests;

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const fireGoldConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 55,
        spread: 62,
        origin: { y: 0.68 },
        colors: ['#C5A059', '#DFC99B', '#1B3022', '#E8D5B0', '#FAF7F2'],
        scalar: 0.9,
        gravity: 1.05,
        disableForReducedMotion: true,
      });
    } catch {
      // Ignore confetti errors in environments without canvas
    }
  }, []);

  const handleOpenModal = (guest: Guest) => {
    if (guest.is_confirmed) return;
    setModalError(null);
    setSelectedGuest(guest);
  };

  const handleCancelModal = () => {
    if (isSubmitting) return;
    setSelectedGuest(null);
    setModalError(null);
  };

  const handleConfirm = async () => {
    if (!selectedGuest || isSubmitting) return;

    setIsSubmitting(true);
    setModalError(null);

    try {
      const updatedGuest = await confirmGuestRsvp(
        party.hex_code,
        selectedGuest.id
      );
      onGuestConfirmed(updatedGuest);
      setSelectedGuest(null);
      setIsSubmitting(false);
      fireGoldConfetti();
      setToastMessage(rsvp.toastSuccess(updatedGuest.full_name));
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : rsvp.modal.errorFallback;
      setModalError(message);
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="panel-confirmacion"
      role="tabpanel"
      aria-labelledby="tab-desktop-confirmacion"
      className="space-y-7 sm:space-y-8"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto rounded-2xl bg-ivory/60 backdrop-blur-xs border border-sand/60 px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-semibold">
          {rsvp.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-emerald-deep">
          {rsvp.heading}
        </h2>
        <p className="mt-3 text-sm sm:text-[15px] text-ink/80 leading-relaxed">
          {rsvp.intro}
        </p>
      </div>

      {/* Party Summary & Guest List Card */}
      <div className="editorial-card rounded-2xl overflow-hidden max-w-2xl mx-auto">
        {/* Party Header with Progress */}
        <div className="px-5 py-5 sm:px-7 sm:py-6 bg-ivory/70 border-b border-sand">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-emerald-deep/[0.07] border border-gold/30 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 text-emerald-deep" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-2xl text-emerald-deep truncate">
                  {party.party_name}
                </h3>
                <p className="text-xs sm:text-sm text-muted">
                  {formatProgressText(confirmedGuests, totalGuests)}
                </p>
              </div>
            </div>

            <span className="self-start sm:self-center inline-flex items-center rounded-full border border-sand bg-white px-3 py-1 font-mono text-xs tracking-[0.18em] text-muted">
              #{party.hex_code}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-1.5 w-full rounded-full bg-sand/75 overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-deep to-gold"
            />
          </div>
        </div>

        {/* All Confirmed Celebration Banner */}
        {allConfirmed && (
          <div className="px-5 py-3.5 sm:px-7 bg-confirmed-bg border-b border-confirmed-text/15 flex items-center gap-2.5 text-confirmed-text">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium">
              {rsvp.allConfirmedBanner}
            </p>
          </div>
        )}

        {/* Guest Rows */}
        <ul className="divide-y divide-sand/85" aria-label="Lista de invitados">
          {party.guests.map((guest) => {
            const confirmedDate = formatConfirmedDate(guest.confirmed_at);
            return (
              <li
                key={guest.id}
                className="px-5 py-4 sm:px-7 sm:py-5 flex items-center justify-between gap-4 bg-white transition-colors hover:bg-ivory/35"
              >
                {/* Left: Full name + status caption */}
                <div className="min-w-0 flex-1">
                  <p className="text-base sm:text-[17px] font-medium text-ink truncate">
                    {guest.full_name}
                  </p>
                  <p
                    className={`mt-0.5 text-xs sm:text-[13px] ${
                      guest.is_confirmed
                        ? 'text-confirmed-text'
                        : 'text-muted'
                    }`}
                  >
                    {guest.is_confirmed
                      ? confirmedDate
                        ? `${rsvp.statusConfirmed} · ${confirmedDate}`
                        : rsvp.statusConfirmed
                      : rsvp.statusPending}
                  </p>
                </div>

                {/* Right: Strictly right-aligned action / locked confirmed badge */}
                <div className="shrink-0 flex items-center justify-end">
                  {guest.is_confirmed ? (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-confirmed-bg px-3.5 py-2 text-xs sm:text-sm font-semibold text-confirmed-text border border-confirmed-text/20 cursor-default select-none"
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      <span>{rsvp.confirmedActionLabel}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenModal(guest)}
                      className="inline-flex items-center justify-center rounded-xl bg-emerald-deep px-4 py-2 text-xs sm:text-sm font-medium text-ivory shadow-xs transition-all hover:bg-emerald-hover hover:ring-2 hover:ring-gold/40 active:scale-[0.98] cursor-pointer"
                    >
                      {rsvp.unconfirmedActionLabel}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        guest={selectedGuest}
        isSubmitting={isSubmitting}
        errorMessage={modalError}
        onCancel={handleCancelModal}
        onConfirm={handleConfirm}
      />

      {/* Confirmation Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:max-w-sm z-40 rounded-xl bg-emerald-deep text-ivory px-4 py-3.5 shadow-xl border border-gold/40 flex items-start gap-3"
          >
            <CheckCircle2
              className="w-5 h-5 text-gold-soft shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-sm leading-snug">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
