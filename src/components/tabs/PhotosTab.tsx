'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import { withBasePath } from '@/lib/assets';
import { BotanicalDivider } from '../BotanicalFlourish';

interface PhotosTabProps {
  photos: string[];
}

interface PhotoItem {
  filename: string;
  originalIndex: number;
}

export function PhotosTab({ photos }: PhotosTabProps) {
  const { photos: copy } = weddingContent;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const total = photos.length;
  const hasPhotos = total > 0;

  const { topRow, bottomRow } = useMemo(() => {
    const items: PhotoItem[] = photos.map((filename, originalIndex) => ({
      filename,
      originalIndex,
    }));

    if (items.length < 6) {
      return { topRow: items, bottomRow: [] as PhotoItem[] };
    }

    const mid = Math.ceil(items.length / 2);
    return {
      topRow: items.slice(0, mid),
      bottomRow: items.slice(mid),
    };
  }, [photos]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current - 1 + total) % total;
    });
  }, [total]);

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current + 1) % total;
    });
  }, [total]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        showPrev();
      } else if (e.key === 'ArrowRight') {
        showNext();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showNext, showPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;

    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(delta) < 42) return;
    if (delta > 0) {
      showPrev();
    } else {
      showNext();
    }
  };

  const renderMarqueeRow = (
    items: PhotoItem[],
    direction: 'left' | 'right',
    secondsPerPhoto: number
  ) => {
    if (items.length === 0) return null;
    // Duplicate track for a seamless 50% infinite loop
    const repeated = [...items, ...items];
    const durationSec = Math.max(24, Math.round(items.length * secondsPerPhoto));

    return (
      <div className="marquee-group marquee-fade-edges w-full overflow-hidden py-2">
        <div
          className={`flex w-max ${
            direction === 'left' ? 'marquee-track-left' : 'marquee-track-right'
          }`}
          style={
            {
              '--marquee-duration': `${durationSec}s`,
            } as React.CSSProperties
          }
        >
          {repeated.map((item, idx) => (
            <button
              key={`${item.filename}-${idx}`}
              type="button"
              onClick={() => setLightboxIndex(item.originalIndex)}
              aria-label={`Ver fotografía ${item.originalIndex + 1} de ${total}`}
              className="group relative mr-4 sm:mr-5 w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/70 shadow-[0_14px_30px_-14px_rgba(27,48,34,0.38)] transition-transform duration-300 ease-out hover:scale-[1.03] hover:ring-gold focus-visible:ring-2 focus-visible:ring-gold cursor-pointer bg-ivory/40"
            >
              <img
                src={withBasePath(`/images/engagement/${item.filename}`)}
                alt={`Caro y Esteban — foto de compromiso ${item.originalIndex + 1}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-[50%_28%] transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section
      id="panel-fotos"
      role="tabpanel"
      aria-labelledby="tab-desktop-fotos"
      className="space-y-6 sm:space-y-8"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto rounded-2xl bg-ivory/60 backdrop-blur-xs border border-sand/60 px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-semibold">
          {copy.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-emerald-deep">
          {copy.heading}
        </h2>
        <p className="mt-3 text-sm sm:text-[15px] text-ink/80 leading-relaxed">
          {copy.intro}
        </p>
      </div>

      {!hasPhotos ? (
        /* Graceful Editorial Empty State */
        <div className="editorial-card rounded-2xl px-6 py-14 sm:px-10 sm:py-16 text-center max-w-xl mx-auto">
          <div className="mx-auto w-14 h-14 rounded-full bg-ivory border border-gold/40 flex items-center justify-center mb-5">
            <Camera className="w-6 h-6 text-gold" aria-hidden="true" />
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl text-emerald-deep">
            {copy.emptyTitle}
          </h3>
          <BotanicalDivider className="my-4" />
          <p className="text-sm sm:text-[15px] text-muted leading-relaxed max-w-md mx-auto">
            {copy.emptyDescription}
          </p>
        </div>
      ) : (
        /* Seamless Floating Square Marquee Carousel — blends directly with the site */
        <div className="-mx-4 sm:-mx-6 space-y-2 sm:space-y-3">
          {renderMarqueeRow(topRow, 'left', 4.4)}
          {renderMarqueeRow(bottomRow, 'right', 5.0)}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Galería de fotos en pantalla completa"
            onClick={closeLightbox}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 bg-[#111A14]/94 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          >
            {/* Top Bar: Counter & Close */}
            <div
              className="absolute top-0 inset-x-0 flex items-center justify-between px-4 py-4 sm:px-6 text-ivory/90 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs sm:text-sm font-medium tracking-wider tabular-nums">
                {lightboxIndex + 1} / {total}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label={copy.lightboxClose}
                className="rounded-full bg-white/10 p-2.5 text-ivory hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Previous Button */}
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label={copy.lightboxPrev}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/12 p-2.5 sm:p-3 text-ivory hover:bg-white/25 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Active Photo */}
            <motion.div
              key={photos[lightboxIndex]}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl max-h-[82dvh] flex items-center justify-center"
            >
              <img
                src={withBasePath(`/images/engagement/${photos[lightboxIndex]}`)}
                alt={`Caro y Esteban — foto de compromiso ${lightboxIndex + 1}`}
                className="max-h-[82dvh] max-w-full w-auto h-auto rounded-xl object-contain shadow-2xl border border-white/10"
              />
            </motion.div>

            {/* Next Button */}
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label={copy.lightboxNext}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/12 p-2.5 sm:p-3 text-ivory hover:bg-white/25 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
