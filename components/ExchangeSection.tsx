import React from 'react';
import { ButtonStyleConfig, ImagesConfig, LocaleCopy } from '../types';
import { ArrowRightLeft } from 'lucide-react';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';
import { getButtonClasses, renderButtonIcon } from './ActionButton';

interface ExchangeSectionProps {
  t: LocaleCopy['exchangeSection'];
  images: ImagesConfig;
  buttonStyle?: ButtonStyleConfig;
}

const ExchangeSection: React.FC<ExchangeSectionProps> = ({ t, images, buttonStyle }) => {
  const safeUrl = sanitizeHref(t.exchangeUrl);
  const effectiveStyle = buttonStyle || {
    variant: 'solid' as const,
    color: 'accent' as const,
    shape: 'rounded' as const,
    icon: 'external' as const,
  };

  return (
    <div id="exchange" className="pt-28 md:pt-36 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--accent-text)]">
            <ArrowRightLeft className="w-4 h-4" />
            <span>Decentralized Exchange · 0.01% Fee</span>
          </div>
          <h1 className="type-hero-title font-bold tracking-tight text-slate-950 dark:text-white">
            {t.title}
          </h1>
          <p className="type-body text-slate-600 dark:text-slate-400">{t.subtitle}</p>
        </div>

        {/* Info Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 md:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <p className="type-card-title font-semibold text-slate-950 dark:text-white">
                {t.p1}
              </p>
              <p className="type-body text-slate-700 dark:text-slate-300">{t.p2}</p>
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-5">
                <p className="type-body text-slate-800 dark:text-emerald-100">{t.p3}</p>
              </div>
            </div>

            <div>
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClasses(effectiveStyle)}
              >
                <span>{t.ctaButton}</span>
                {effectiveStyle.icon !== 'none' &&
                  renderButtonIcon(effectiveStyle.icon, 'w-4 h-4 shrink-0')}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
              <SmartImage
                src={images.exchangeHero}
                fallbackAssetKey="asset:exchange"
                alt={t.title}
                className="w-full h-full min-h-[300px] object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width Exchange Preview */}
        <div className="space-y-5">
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 relative shadow-sm"
          >
            <SmartImage
              src={images.exchangePreview}
              fallbackAssetKey="asset:exchange"
              alt={t.imageLabel}
              className="w-full h-[300px] sm:h-[440px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex items-end justify-between p-6 sm:p-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {t.imageLabel}
              </h2>
              <span className={getButtonClasses(effectiveStyle)}>
                <span>{t.ctaButton}</span>
                {effectiveStyle.icon !== 'none' &&
                  renderButtonIcon(effectiveStyle.icon, 'w-4 h-4 shrink-0')}
              </span>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default ExchangeSection;