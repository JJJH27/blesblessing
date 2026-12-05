import React from 'react';
import { GameItem, ImagesConfig, Language, LocaleCopy } from '../types';
import { ArrowUpRight, Check, Gamepad2, Ticket } from 'lucide-react';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';

interface GamesSectionProps {
  t: LocaleCopy['gamesSection'];
  games: GameItem[];
  images: ImagesConfig;
  lang: Language;
  tokenSymbol: string;
}

const PoolWinVisual: React.FC<{ tokenSymbol: string; lang: Language }> = ({
  tokenSymbol,
  lang,
}) => (
  <div className="w-full h-full min-h-[260px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080E1C] p-6 flex flex-col justify-between">
    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
      <span>{lang === 'es' ? 'Ronda On-Chain' : 'On-Chain Round'}</span>
      <span className="font-mono-data">2h / 95% Pool</span>
    </div>

    <div className="my-6 flex flex-col items-center text-center gap-3">
      <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
        <Ticket className="w-8 h-8" />
      </div>
      <div className="font-mono-data text-3xl font-bold text-slate-950 dark:text-white">
        0.1 {tokenSymbol}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'es' ? 'Valor actual por ticket' : 'Current value per ticket'}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
      <div>
        <div className="text-slate-500 dark:text-slate-400">
          {lang === 'es' ? 'Premio Ganador' : 'Winner Share'}
        </div>
        <div className="font-mono-data font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
          95%
        </div>
      </div>
      <div className="text-right">
        <div className="text-slate-500 dark:text-slate-400">
          {lang === 'es' ? 'Mínimo Ronda' : 'Round Min.'}
        </div>
        <div className="font-mono-data font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
          2 {lang === 'es' ? 'Usuarios' : 'Users'}
        </div>
      </div>
    </div>
  </div>
);

const GamesSection: React.FC<GamesSectionProps> = ({
  t,
  games,
  images,
  lang,
  tokenSymbol,
}) => {
  return (
    <div className="pt-28 md:pt-36 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header & Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-sm text-[var(--accent-text)] font-medium">
              <Gamepad2 className="w-4 h-4" />
              <span>Web3 Gaming</span>
            </div>
            <h1 className="type-hero-title font-bold tracking-tight text-slate-950 dark:text-white">
              {t.title}
            </h1>
            <p className="type-body text-slate-700 dark:text-slate-300 max-w-2xl">
              {t.introText}
            </p>
          </div>

          <div className="lg:col-span-5">
            {images.gamesHero ? (
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424]">
                <SmartImage
                  src={images.gamesHero}
                  fallbackVariant="game"
                  alt={t.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <div className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  {t.subtitle}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'es'
                    ? 'Conecta tu cartera MetaMask en la red TuxaChain y utiliza tus tokens Bles en rondas transparentes verificables on-chain.'
                    : 'Connect your MetaMask wallet on TuxaChain and use your Bles tokens in transparent on-chain verifiable rounds.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Games List */}
        <div className="space-y-10">
          {games.map((game) => {
            const title = game.title[lang] || game.title.es;
            const description = game.description[lang] || game.description.es;
            const points = game.points[lang] || game.points.es || [];
            const linkLabel = game.linkLabel[lang] || game.linkLabel.es;
            const safeUrl = sanitizeHref(game.url);
            const customImg =
              game.image || (game.id === 'game-pool-win' ? images.poolWinLogo : '');

            return (
              <article
                key={game.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 md:p-10 shadow-sm"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                  {/* Left Visual + Direct Link */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                    {customImg ? (
                      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                        <SmartImage
                          src={customImg}
                          fallbackVariant="game"
                          alt={title}
                          className="w-full h-72 object-contain p-4"
                        />
                      </div>
                    ) : (
                      <PoolWinVisual tokenSymbol={tokenSymbol} lang={lang} />
                    )}

                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                    >
                      <span>{linkLabel}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Right Rules & Details */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
                      <h2 className="type-section-title font-bold text-slate-950 dark:text-white tracking-tight">
                        {title}
                      </h2>
                      <p className="type-body text-slate-700 dark:text-slate-300">
                        {description}
                      </p>
                    </div>

                    <ul className="space-y-4">
                      {points.map((point, i) => (
                        <li key={i} className="flex items-start gap-3.5">
                          <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                          <p className="type-body text-slate-600 dark:text-slate-300">
                            {point}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GamesSection;