'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Calendar, Loader2, X } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import type { Guest } from '@/lib/types';

interface ConfirmModalProps {
  guest: Guest | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  guest,
  isSubmitting,
  errorMessage,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const { modal } = weddingContent.rsvp;
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!guest) return;

    // Focus cancel button on open for accessibility
    const timer = window.setTimeout(() => {
      cancelButtonRef.current?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [guest, isSubmitting, onCancel]);

  return (
    <AnimatePresence>
      {guest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-rsvp-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              if (!isSubmitting) onCancel();
            }}
            className="fixed inset-0 bg-emerald-deep/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-sand shadow-2xl overflow-hidden"
          >
            {/* Top gold accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-emerald-deep via-gold to-emerald-deep" />

            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-gold font-medium">
                    {weddingContent.couple.names}
                  </p>
                  <h3
                    id="confirm-rsvp-modal-title"
                    className="mt-1 font-serif text-2xl sm:text-3xl text-emerald-deep"
                  >
                    {modal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isSubmitting}
                  aria-label="Cerrar ventana"
                  className="rounded-lg p-1.5 text-muted hover:text-ink hover:bg-ivory transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-4 text-sm text-muted">{modal.subtitle}</p>

              {/* Guest & Date Summary Box */}
              <div className="mt-3 rounded-xl border border-sand bg-ivory/70 px-4 py-3.5">
                <p className="font-serif text-2xl text-emerald-deep font-medium leading-snug">
                  {guest.full_name}
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm text-muted">
                  <Calendar className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                  <span>
                    {modal.eventDateLabel}:{' '}
                    <strong className="font-medium text-ink">
                      {modal.eventDateValue}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Amber/Gold Irreversible Warning Box */}
              <div
                role="note"
                className="mt-4 rounded-xl border border-[#D4A64A]/55 bg-[#FDF8EC] px-4 py-3.5 flex items-start gap-3"
              >
                <AlertTriangle
                  className="w-5 h-5 text-[#A7761F] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#6B4B12]">
                  {modal.warning}
                </p>
              </div>

              {/* Inline Error if RPC fails */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-error/30 bg-error/[0.06] px-4 py-3 text-xs sm:text-sm text-error"
                >
                  {errorMessage}
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                <button
                  ref={cancelButtonRef}
                  type="button"
                  onClick={onCancel}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto rounded-xl border border-sand bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ivory disabled:opacity-50 cursor-pointer"
                >
                  {modal.cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory shadow-xs transition-colors hover:bg-emerald-hover disabled:opacity-70 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold-soft" />
                      <span>{modal.confirmingLabel}</span>
                    </>
                  ) : (
                    <span>{modal.confirmLabel}</span>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
