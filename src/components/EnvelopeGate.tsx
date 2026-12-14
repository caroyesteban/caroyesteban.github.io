'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { ArrowRight, Loader2, Lock } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import {
  getPartyByCode,
  isValidHexCode,
  normalizeHexCode,
} from '@/lib/rsvpService';
import type { Party } from '@/lib/types';
import { BotanicalDivider, BotanicalSprig } from './BotanicalFlourish';

interface EnvelopeGateProps {
  onUnlocked: (party: Party) => void;
}

export function EnvelopeGate({ onUnlocked }: EnvelopeGateProps) {
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockedParty, setUnlockedParty] = useState<Party | null>(null);

  const shakeControls = useAnimationControls();
  const inputRef = useRef<HTMLInputElement>(null);

  // Pre-fill code from ?code= query parameter if present
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get('code');
    if (urlCode) {
      setCode(normalizeHexCode(urlCode));
    }
  }, []);

  const triggerShake = async () => {
    await shakeControls.start({
      x: [0, -10, 10, -8, 8, -4, 4, 0],
      transition: { duration: 0.45, ease: 'easeInOut' },
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = normalizeHexCode(e.target.value);
    setCode(cleaned);
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isChecking || isUnlocking) return;

    const cleanCode = normalizeHexCode(code);
    setCode(cleanCode);

    if (!isValidHexCode(cleanCode)) {
      setErrorMessage(weddingContent.envelope.invalidMessage);
      void triggerShake();
      inputRef.current?.focus();
      return;
    }

    setIsChecking(true);
    setErrorMessage(null);

    try {
      const party = await getPartyByCode(cleanCode);
      if (!party) {
        setErrorMessage(weddingContent.envelope.invalidMessage);
        setIsChecking(false);
        void triggerShake();
        inputRef.current?.focus();
        return;
      }

      setUnlockedParty(party);
      setIsChecking(false);
      setIsUnlocking(true);

      // Allow the 3D wax-seal + flap + rising card sequence to play before entering the app
      window.setTimeout(() => {
        onUnlocked(party);
      }, 1150);
    } catch {
      setErrorMessage(weddingContent.envelope.connectionError);
      setIsChecking(false);
      void triggerShake();
    }
  };

  return (
    <main className="relative min-h-dvh w-full flex flex-col items-center justify-center px-4 py-10 sm:py-14 overflow-x-clip">
      {/* Decorative botanical corners */}
      <BotanicalSprig className="pointer-events-none fixed top-0 right-0 w-36 h-36 sm:w-52 sm:h-52 text-emerald-deep/[0.06] -translate-y-4 translate-x-4" />
      <BotanicalSprig className="pointer-events-none fixed bottom-0 left-0 w-36 h-36 sm:w-52 sm:h-52 text-gold/[0.12] rotate-180 translate-y-4 -translate-x-4" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md flex flex-col items-center"
      >
        {/* Couple Title Header above Envelope */}
        <div className="text-center mb-6 sm:mb-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-deep font-semibold mb-2.5 drop-shadow-[0_1px_10px_rgba(250,247,242,0.95)]">
            {weddingContent.envelope.eyebrow}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-emerald-deep leading-tight drop-shadow-[0_2px_14px_rgba(250,247,242,0.95)]">
            {weddingContent.couple.names}
          </h1>
          <p className="mt-2 font-serif italic text-lg sm:text-xl text-ink drop-shadow-[0_1px_10px_rgba(250,247,242,0.95)]">
            {weddingContent.couple.dateDisplay}
          </p>
          <BotanicalDivider className="mt-4" />
        </div>

        {/* Tactile 3D Luxury Envelope */}
        <motion.div
          animate={shakeControls}
          className="w-full"
        >
          <motion.div
            animate={
              isUnlocking
                ? { scale: 1.03, opacity: 0, y: -12 }
                : { scale: 1, opacity: 1, y: 0 }
            }
            transition={
              isUnlocking
                ? { delay: 0.85, duration: 0.3, ease: 'easeIn' }
                : { duration: 0.4 }
            }
            className="relative w-full"
          >
            {/* Envelope visual stage (top half with 3D flap + rising inner card + embossed wax seal) */}
            <div
              className="relative mx-auto w-full h-44 sm:h-48 select-none"
              style={{ perspective: '1200px' }}
              aria-hidden="true"
            >
              {/* Back interior of envelope */}
              <div className="absolute inset-x-0 bottom-0 h-40 sm:h-44 rounded-t-xl bg-[#EFE9DF] border border-b-0 border-sand shadow-inner overflow-visible">
                {/* Rising inner invitation card */}
                <motion.div
                  initial={{ y: 18, opacity: 0.92 }}
                  animate={
                    isUnlocking
                      ? { y: -62, opacity: 1 }
                      : { y: 18, opacity: 0.92 }
                  }
                  transition={{
                    delay: isUnlocking ? 0.36 : 0,
                    duration: 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mx-auto w-[86%] h-36 rounded-t-lg bg-white border border-gold/40 shadow-md px-5 py-4 text-center flex flex-col items-center justify-start"
                >
                  <span className="text-[10px] uppercase tracking-[0.25em] text-gold">
                    {weddingContent.couple.dateDisplay}
                  </span>
                  <span className="font-serif text-2xl text-emerald-deep mt-1">
                    {weddingContent.couple.names}
                  </span>
                  {unlockedParty && (
                    <span className="mt-1.5 text-xs text-muted truncate max-w-full">
                      {unlockedParty.party_name}
                    </span>
                  )}
                </motion.div>

                {/* Envelope front pocket diagonal folds */}
                <svg
                  viewBox="0 0 400 176"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                >
                  <polygon
                    points="0,176 0,16 196,112"
                    fill="#F7F2EA"
                    stroke="#E5DCCE"
                    strokeWidth="1"
                  />
                  <polygon
                    points="400,176 400,16 204,112"
                    fill="#F4EEE4"
                    stroke="#E5DCCE"
                    strokeWidth="1"
                  />
                  <polygon
                    points="0,176 200,88 400,176"
                    fill="#FFFFFF"
                    stroke="#E8E0D5"
                    strokeWidth="1"
                  />
                </svg>

                {/* Top Triangular Flap (rotates open in 3D) */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={isUnlocking ? { rotateX: -172 } : { rotateX: 0 }}
                  transition={{
                    delay: isUnlocking ? 0.14 : 0,
                    duration: 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="absolute inset-x-0 top-0 h-28 sm:h-32 z-20"
                >
                  <svg
                    viewBox="0 0 400 124"
                    preserveAspectRatio="none"
                    className="w-full h-full drop-shadow-[0_6px_12px_rgba(27,48,34,0.08)]"
                  >
                    <polygon
                      points="0,0 400,0 200,118"
                      fill="#FDFBF7"
                      stroke="#E5DCCE"
                      strokeWidth="1.2"
                    />
                    <polyline
                      points="18,4 200,109 382,4"
                      fill="none"
                      stroke="rgba(197, 160, 89, 0.38)"
                      strokeWidth="0.9"
                    />
                  </svg>
                </motion.div>

                {/* Embossed Gold Wax Seal (C & E) */}
                <motion.div
                  initial={{ scale: 1, opacity: 1, rotate: 0 }}
                  animate={
                    isUnlocking
                      ? { scale: 1.22, opacity: 0, rotate: -14 }
                      : { scale: 1, opacity: 1, rotate: 0 }
                  }
                  transition={{ duration: 0.32, ease: 'easeOut' }}
                  className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2 z-30"
                >
                  <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-gradient-to-br from-[#DFC384] via-[#C5A059] to-[#9A7837] shadow-[0_8px_18px_-4px_rgba(27,48,34,0.35),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-3px_6px_rgba(92,68,24,0.45)] flex items-center justify-center border border-[#E7D09B]/60">
                    <div className="w-12 h-12 sm:w-[56px] sm:h-[56px] rounded-full border border-[#FAF7F2]/40 flex items-center justify-center shadow-[inset_0_1px_3px_rgba(92,68,24,0.35)]">
                      <span className="font-serif font-semibold text-base sm:text-lg tracking-wider text-[#FAF7F2] drop-shadow-[0_1px_1px_rgba(92,68,24,0.55)]">
                        {weddingContent.couple.monogram}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Lower Card Body with Code Form */}
            <div className="relative z-20 -mt-px rounded-b-xl bg-white border border-t-0 border-sand shadow-[0_20px_45px_-22px_rgba(27,48,34,0.22)] px-6 sm:px-8 pt-6 pb-8">
              <div className="gold-hairline mb-6" />

              <p className="text-center text-sm sm:text-[15px] text-ink/90 leading-relaxed mb-5">
                {weddingContent.envelope.subtitle}
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="wedding-hex-code"
                    className="sr-only"
                  >
                    {weddingContent.envelope.inputLabel}
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-gold/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      ref={inputRef}
                      id="wedding-hex-code"
                      name="hexCode"
                      type="text"
                      inputMode="text"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      maxLength={8}
                      value={code}
                      onChange={handleInputChange}
                      disabled={isChecking || isUnlocking}
                      placeholder={weddingContent.envelope.inputPlaceholder}
                      aria-invalid={Boolean(errorMessage)}
                      aria-describedby={
                        errorMessage ? 'wedding-code-error' : 'wedding-code-hint'
                      }
                      className={`w-full rounded-lg border bg-ivory/60 pl-10 pr-4 py-3.5 text-center font-mono text-lg sm:text-xl tracking-[0.28em] uppercase text-ink placeholder:text-muted/45 placeholder:tracking-[0.2em] transition-colors focus:bg-white focus:outline-none ${
                        errorMessage
                          ? 'border-error focus:border-error ring-1 ring-error/20'
                          : 'border-sand focus:border-gold'
                      }`}
                    />
                  </div>

                  {errorMessage ? (
                    <p
                      id="wedding-code-error"
                      role="alert"
                      className="mt-2.5 text-center text-xs sm:text-sm text-error font-medium"
                    >
                      {errorMessage}
                    </p>
                  ) : (
                    <p
                      id="wedding-code-hint"
                      className="mt-2.5 text-center text-xs text-muted"
                    >
                      {weddingContent.envelope.hint}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isChecking || isUnlocking}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg bg-emerald-deep px-5 py-3.5 text-sm font-medium tracking-wide text-ivory shadow-sm transition-all hover:bg-emerald-hover active:scale-[0.99] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isChecking ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold-soft" />
                      <span>{weddingContent.envelope.loadingLabel}</span>
                    </>
                  ) : isUnlocking ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold-soft" />
                      <span>Abriendo invitación...</span>
                    </>
                  ) : (
                    <>
                      <span>{weddingContent.envelope.submitLabel}</span>
                      <ArrowRight className="w-4 h-4 text-gold-soft" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </main>
  );
}
