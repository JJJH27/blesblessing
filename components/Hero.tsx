import React from 'react';
import { Language, LocaleCopy, PageId, SiteButtonConfig } from '../types';
import SmartImage from './SmartImage';
import ActionButton from './ActionButton';

interface HeroProps {
  t: LocaleCopy['hero'];
  brandName: string;
  heroLogo: string;
  heroButtons: SiteButtonConfig[];
  onNavigateTarget: (page: PageId, sectionId?: string) => void;
  lang: Language;
}

const Hero: React.FC<HeroProps> = ({
  t,
  brandName,
  heroLogo,
  heroButtons,
  onNavigateTarget,
  lang,
}) => {
  return (
    <section id="hero" className="relative pt-28 pb-20 md:pt-36 md:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Core Proposition & Configurable Buttons */}
          <div className="lg:col-span-7 space-y-7">
            <div className="space-y-4">
              <h1 className="type-hero-title font-bold tracking-tight text-slate-950 dark:text-white">
                {t.title}
              </h1>
              <p className="type-hero-subtitle font-medium text-[var(--accent-text)] tracking-tight">
                {t.subtitle}
              </p>
            </div>

            <p className="type-body text-slate-700 dark:text-slate-300 max-w-2xl">
              {t.description}
            </p>

            {/* Configurable Hero Action Buttons */}
            {heroButtons.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {heroButtons.map((btn) => (
                  <ActionButton
                    key={btn.id}
                    button={btn}
                    lang={lang}
                    onNavigateTarget={onNavigateTarget}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Official Project Icon (Synced with Browser Tab Favicon) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0C1322]/90 p-6 md:p-8 shadow-sm">
              <div className="aspect-square rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-950 flex items-center justify-center">
                <SmartImage
                  src={heroLogo}
                  fallbackAssetKey="asset:token"
                  fallbackVariant="token"
                  alt={brandName}
                  className="w-full h-full object-cover animate-float-slow"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;