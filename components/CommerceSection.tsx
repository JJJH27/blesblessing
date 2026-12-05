import React from 'react';
import { ButtonStyleConfig, LocaleCopy } from '../types';
import { ArrowRightLeft, ArrowUpRight } from 'lucide-react';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';
import { getButtonClasses, renderButtonIcon } from './ActionButton';

interface CommerceProps {
  t: LocaleCopy['commerce'];
  exchangePreview: string;
  buttonStyle?: ButtonStyleConfig;
}

const CommerceSection: React.FC<CommerceProps> = ({ t, exchangePreview, buttonStyle }) => {
  const safeUrl = sanitizeHref(t.exchangeUrl);
  const effectiveStyle = buttonStyle || {
    variant: 'solid' as const,
    color: 'accent' as const,
    shape: 'rounded' as const,
    icon: 'external' as const,
  };

  return (
    <section
      id="commerce"
      className="py-20 md:py-24 border-t border-slate-200/80 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--accent-text)]">
              <ArrowRightLeft className="w-4 h-4" />
              <span>Web3 DEX</span>
            </div>
            <h2 className="type-section-title font-bold tracking-tight text-slate-950 dark:text-white">
              {t.title}
            </h2>
            <p className="type-body text-slate-600 dark:text-slate-400">
              {t.subtitle}
            </p>
          </div>

          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${getButtonClasses(effectiveStyle)} self-start md:self-auto`}
          >
            <span>{t.ctaLabel}</span>
            {effectiveStyle.icon !== 'none' &&
              renderButtonIcon(effectiveStyle.icon, 'w-4 h-4 shrink-0')}
          </a>
        </div>

        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 relative shadow-sm"
        >
          <SmartImage
            src={exchangePreview}
            fallbackAssetKey="asset:exchange"
            alt="Blessing Exchange"
            className="w-full h-[300px] sm:h-[420px] md:h-[480px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex items-end p-6 sm:p-10">
            <div className="flex items-center justify-between w-full gap-4">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Blessing Exchange
                </div>
                <p className="text-sm text-slate-200 mt-1">
                  {t.subtitle}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center shrink-0 group-hover:bg-[var(--accent-primary)] group-hover:border-transparent transition-colors">
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </div>
          </div>
        </a>
      </div>
    </section>
  );
};

export default CommerceSection;