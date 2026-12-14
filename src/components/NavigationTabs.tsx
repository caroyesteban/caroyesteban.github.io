'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  Gift,
  MapPin,
  Shirt,
  type LucideIcon,
} from 'lucide-react';
import { weddingContent } from '@/config/weddingContent';
import type { TabId } from '@/lib/types';

interface NavigationTabsProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  unconfirmedCount?: number;
}

const TAB_ICONS: Record<TabId, LucideIcon> = {
  lugar: MapPin,
  vestimenta: Shirt,
  regalos: Gift,
  confirmacion: CheckCircle2,
  fotos: Camera,
};

export function NavigationTabs({
  activeTab,
  onSelectTab,
  unconfirmedCount = 0,
}: NavigationTabsProps) {
  return (
    <>
      {/* Desktop Sticky Top Navigation */}
      <nav
        aria-label="Secciones de la invitación"
        className="hidden md:block sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-y border-sand/90"
      >
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex items-center justify-center gap-2 lg:gap-6" role="tablist">
            {weddingContent.navigation.map((tab) => {
              const Icon = TAB_ICONS[tab.id];
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  id={`tab-desktop-${tab.id}`}
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative inline-flex items-center gap-2 px-4 py-4 text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                    isActive
                      ? 'text-emerald-deep'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-gold' : 'text-muted/80'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                  {tab.id === 'confirmacion' && unconfirmedCount > 0 && (
                    <span
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-deep/10 px-1.5 text-[11px] font-semibold text-emerald-deep"
                      title={`${unconfirmedCount} pendiente(s)`}
                    >
                      {unconfirmedCount}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="activeDesktopTabUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-gold"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-8px_24px_-12px_rgba(27,48,34,0.16)] pb-safe"
      >
        <div className="grid grid-cols-5 px-1 pt-1.5" role="tablist">
          {weddingContent.navigation.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                id={`tab-mobile-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg transition-colors cursor-pointer ${
                  isActive ? 'text-emerald-deep' : 'text-muted'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeMobileTabIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute top-0 inset-x-3 h-[2px] rounded-full bg-gold"
                  />
                )}
                <span className="relative">
                  <Icon
                    className={`w-[18px] h-[18px] ${
                      isActive ? 'text-emerald-deep' : 'text-muted'
                    }`}
                    strokeWidth={isActive ? 2.1 : 1.75}
                    aria-hidden="true"
                  />
                  {tab.id === 'confirmacion' && unconfirmedCount > 0 && (
                    <span
                      className="absolute -top-1 -right-2 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-white"
                      aria-hidden="true"
                    >
                      {unconfirmedCount}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] leading-tight truncate max-w-full ${
                    isActive ? 'font-semibold text-emerald-deep' : 'font-normal'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
