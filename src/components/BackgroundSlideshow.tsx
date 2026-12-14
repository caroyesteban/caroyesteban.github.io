'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { withBasePath } from '@/lib/assets';

interface BackgroundSlideshowProps {
  photos: string[];
  intervalMs?: number;
}

export function BackgroundSlideshow({
  photos,
  intervalMs = 7000,
}: BackgroundSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (photos.length <= 1) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [photos.length, intervalMs]);

  // Preload the next image so crossfades are seamless
  useEffect(() => {
    if (photos.length <= 1) return;
    const nextIdx = (currentIndex + 1) % photos.length;
    const img = new window.Image();
    img.src = withBasePath(`/images/engagement/${photos[nextIdx]}`);
  }, [currentIndex, photos]);

  if (photos.length === 0) {
    return null;
  }

  const activePhoto = photos[currentIndex % photos.length];
  const activeSrc = withBasePath(`/images/engagement/${activePhoto}`);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
      data-testid="background-slideshow"
    >
      {photos.length === 1 ? (
        <motion.img
          src={activeSrc}
          alt=""
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{
            opacity: 1,
            scale: [1.04, 1.09, 1.04],
          }}
          transition={{
            opacity: { duration: 1.2, ease: 'easeOut' },
            scale: { duration: 22, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <AnimatePresence initial={false} mode="sync">
          <motion.img
            key={activePhoto}
            src={activeSrc}
            alt=""
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0, scale: 1 }}
            transition={{
              opacity: { duration: 1.8, ease: 'easeInOut' },
              scale: { duration: intervalMs / 1000 + 1.8, ease: 'easeOut' },
            }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>
      )}

      {/* Light Editorial Warm Ivory Veil — lets the photography shine clearly while keeping text legible */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(250, 247, 242, 0.34) 0%, rgba(250, 247, 242, 0.44) 50%, rgba(250, 247, 242, 0.56) 100%)',
        }}
      />
      {/* Gentle edge vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgba(250, 247, 242, 0.08) 0%, rgba(27, 48, 34, 0.12) 100%)',
        }}
      />
    </div>
  );
}
