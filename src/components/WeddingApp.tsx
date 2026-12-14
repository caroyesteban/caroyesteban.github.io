'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Loader2 } from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import {
  getPartyByCode,
  isMockMode,
  SAVED_CODE_STORAGE_KEY,
} from '@/lib/rsvpService';
import type { Guest, Party, TabId } from '@/lib/types';
import { BackgroundSlideshow } from './BackgroundSlideshow';
import { BotanicalDivider } from './BotanicalFlourish';
import { EnvelopeGate } from './EnvelopeGate';
import { HeroHeader } from './HeroHeader';
import { NavigationTabs } from './NavigationTabs';
import { DressCodeTab } from './tabs/DressCodeTab';
import { GiftsTab } from './tabs/GiftsTab';
import { PhotosTab } from './tabs/PhotosTab';
import { RsvpTab } from './tabs/RsvpTab';
import { VenueTab } from './tabs/VenueTab';

interface WeddingAppProps {
  engagementPhotos: string[];
}

export function WeddingApp({ engagementPhotos }: WeddingAppProps) {
  const [party, setParty] = useState<Party | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('lugar');

  // Always hydrate fresh RSVP state from the backend using only the saved hex_code
  useEffect(() => {
    let isCancelled = false;

    async function hydrateFromSavedCode() {
      if (typeof window === 'undefined') return;

      const savedCode = window.localStorage.getItem(SAVED_CODE_STORAGE_KEY);
      if (!savedCode) {
        if (!isCancelled) setIsHydrating(false);
        return;
      }

      try {
        const freshParty = await getPartyByCode(savedCode);
        if (isCancelled) return;

        if (freshParty) {
          setParty(freshParty);
        } else {
          window.localStorage.removeItem(SAVED_CODE_STORAGE_KEY);
        }
      } catch {
        if (isCancelled) return;
        // If hydration fails, fall back cleanly to envelope gate
        window.localStorage.removeItem(SAVED_CODE_STORAGE_KEY);
      } finally {
        if (!isCancelled) {
          setIsHydrating(false);
        }
      }
    }

    void hydrateFromSavedCode();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleUnlocked = useCallback((unlockedParty: Party) => {
    if (typeof window !== 'undefined') {
      // Persist ONLY the validated hex_code — never cache RSVP status as truth
      window.localStorage.setItem(
        SAVED_CODE_STORAGE_KEY,
        unlockedParty.hex_code
      );
    }
    setParty(unlockedParty);
    setActiveTab('lugar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResetCode = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SAVED_CODE_STORAGE_KEY);
    }
    setParty(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGuestConfirmed = useCallback((updatedGuest: Guest) => {
    setParty((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        guests: prev.guests.map((g) =>
          g.id === updatedGuest.id ? updatedGuest : g
        ),
      };
    });
  }, []);

  const handleSelectTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
  }, []);

  if (isHydrating) {
    return (
      <>
        <BackgroundSlideshow photos={engagementPhotos} />
        <div className="relative z-10 min-h-dvh flex flex-col items-center justify-center px-4 text-center">
          <p className="font-serif text-3xl text-emerald-deep">
            {weddingContent.couple.names}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-muted">
            <Loader2 className="w-4 h-4 animate-spin text-gold" />
            <span>Cargando tu invitación...</span>
          </div>
        </div>
      </>
    );
  }

  if (!party) {
    return (
      <>
        <BackgroundSlideshow photos={engagementPhotos} />
        <div className="relative z-10">
          <EnvelopeGate onUnlocked={handleUnlocked} />
        </div>
      </>
    );
  }

  const unconfirmedCount = party.guests.filter((g) => !g.is_confirmed).length;

  return (
    <>
      <BackgroundSlideshow photos={engagementPhotos} />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 min-h-dvh flex flex-col pb-24 md:pb-0"
      >
        {/* Hero Section */}
        <HeroHeader partyName={party.party_name} />

        {/* Responsive Navigation (Sticky Desktop Top Bar / Fixed Mobile Bottom Bar) */}
        <NavigationTabs
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          unconfirmedCount={unconfirmedCount}
        />

        {/* Main Content Area */}
        <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === 'lugar' && <VenueTab />}
              {activeTab === 'vestimenta' && <DressCodeTab />}
              {activeTab === 'regalos' && <GiftsTab />}
              {activeTab === 'confirmacion' && (
                <RsvpTab
                  party={party}
                  onGuestConfirmed={handleGuestConfirmed}
                />
              )}
              {activeTab === 'fotos' && <PhotosTab photos={engagementPhotos} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Editorial Footer */}
        <footer className="mt-auto border-t border-sand/85 bg-ivory/75 backdrop-blur-sm px-4 py-8 sm:py-10 text-center">
          <div className="mx-auto max-w-4xl flex flex-col items-center">
            <p className="font-serif text-xl sm:text-2xl text-emerald-deep">
              {weddingContent.couple.names}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.22em] text-muted">
              {weddingContent.couple.dateDisplay}
            </p>
            <BotanicalDivider className="my-4" />
            <p className="text-xs text-muted">{weddingContent.footer.note}</p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetCode}
                className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white/90 px-4 py-2 text-xs font-medium text-muted transition-colors hover:border-gold hover:text-emerald-deep cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                <span>{weddingContent.footer.changeCodeLabel}</span>
              </button>

              {isMockMode() && (
                <span className="inline-flex items-center rounded-full border border-gold/40 bg-ivory/90 px-3 py-1.5 text-[11px] text-muted">
                  {weddingContent.footer.mockBadge}
                </span>
              )}
            </div>
          </div>
        </footer>
      </motion.div>
    </>
  );
}
