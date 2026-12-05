import React from 'react';
import { ImagesConfig, Language, LocaleCopy, WalletItem } from '../types';
import { ArrowUpRight, Smartphone, Globe, Monitor, Wallet } from 'lucide-react';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';

interface UtilitySectionProps {
  t: LocaleCopy['utilitySection'];
  wallets: WalletItem[];
  images: ImagesConfig;
  lang: Language;
}

const renderPlatformIcon = (platform: WalletItem['platform']) => {
  switch (platform) {
    case 'android':
    case 'ios':
      return <Smartphone className="w-6 h-6" />;
    case 'desktop':
      return <Monitor className="w-6 h-6" />;
    case 'web':
      return <Globe className="w-6 h-6" />;
    default:
      return <Wallet className="w-6 h-6" />;
  }
};

const UtilitySection: React.FC<UtilitySectionProps> = ({ t, wallets, images, lang }) => {
  return (
    <div className="pt-28 md:pt-36 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <h1 className="type-hero-title font-bold tracking-tight text-slate-950 dark:text-white">
            {t.title}
          </h1>
          <p className="type-body text-slate-600 dark:text-slate-400">{t.subtitle}</p>
        </div>

        {/* Main Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 md:p-10 space-y-6">
            {t.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="type-body text-slate-700 dark:text-slate-300">
                {paragraph}
              </p>
            ))}

            {t.highlightParagraph && (
              <div className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/80 dark:bg-blue-950/30 p-5">
                <p className="type-body font-medium text-slate-900 dark:text-blue-100">
                  {t.highlightParagraph}
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424]">
              <SmartImage
                src={images.utilityHero}
                fallbackAssetKey="asset:utility"
                alt={t.title}
                className="w-full h-full min-h-[320px] object-cover"
              />
            </div>
          </div>
        </div>

        {/* Wallets Section */}
        <section className="space-y-8 pt-4">
          <h2 className="type-section-title font-bold tracking-tight text-slate-950 dark:text-white">
            {t.walletsTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wallets.map((wallet) => {
              const safeUrl = sanitizeHref(wallet.url);
              const walletImage =
                wallet.image ||
                (wallet.id === 'wallet-web'
                  ? images.walletWebLogo
                  : wallet.id === 'wallet-android'
                  ? images.walletAndroidLogo
                  : '');
              return (
                <a
                  key={wallet.id}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 flex items-center justify-between gap-6 hover:border-[var(--accent-primary)] transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-5 min-w-0">
                    {walletImage ? (
                      <SmartImage
                        src={walletImage}
                        fallbackVariant="wallet"
                        alt={wallet.name[lang] || wallet.name.es}
                        className="w-16 h-16 rounded-xl object-contain shrink-0 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                        {renderPlatformIcon(wallet.platform)}
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <h3 className="type-card-title font-bold text-slate-950 dark:text-white group-hover:text-[var(--accent-text)] transition-colors truncate">
                        {wallet.name[lang] || wallet.name.es}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {wallet.subtitle[lang] || wallet.subtitle.es}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-[var(--accent-text)] shrink-0 transition-colors" />
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default UtilitySection;