import React from 'react';
import { DappItem, Language, LocaleCopy } from '../types';
import { Layers, TrendingUp, Check, ArrowUp, ArrowDown } from 'lucide-react';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';
import { getButtonClasses, renderButtonIcon } from './ActionButton';

interface DappsProps {
  header: LocaleCopy['dappsHeader'];
  dapps: DappItem[];
  lang: Language;
  tokenSymbol: string;
}

const StakingNodeVisual: React.FC<{ tokenSymbol: string; lang: Language }> = ({
  tokenSymbol,
  lang,
}) => (
  <div className="w-full h-full min-h-[300px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080E1C] p-6 flex flex-col justify-between">
    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
      <span className="font-medium">
        {lang === 'es' ? 'Arquitectura de Nodos Stake' : 'Stake Node Topology'}
      </span>
      <span className="font-mono-data">{tokenSymbol.toUpperCase()}</span>
    </div>

    <div className="relative my-6 flex items-center justify-center">
      <svg
        viewBox="0 0 320 200"
        className="w-full max-w-[300px] h-auto"
        aria-hidden="true"
      >
        {/* Connection edges */}
        <line x1="160" y1="100" x2="58" y2="48" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="160" y1="100" x2="262" y2="48" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="160" y1="100" x2="58" y2="154" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="160" y1="100" x2="262" y2="154" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Outer ring */}
        <circle cx="160" cy="100" r="64" fill="none" className="stroke-blue-600/20 dark:stroke-blue-400/20" strokeWidth="1.5" />

        {/* Central Master Node */}
        <circle cx="160" cy="100" r="38" className="fill-blue-600 dark:fill-blue-500" />
        <text
          x="160"
          y="105"
          textAnchor="middle"
          className="fill-white font-display font-bold"
          style={{ fontSize: '15px' }}
        >
          {tokenSymbol.toUpperCase()}
        </text>

        {/* Subnodes */}
        {[
          { cx: 58, cy: 48, label: 'N1' },
          { cx: 262, cy: 48, label: 'N2' },
          { cx: 58, cy: 154, label: 'N3' },
          { cx: 262, cy: 154, label: 'N4' },
        ].map((node) => (
          <g key={node.label}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="20"
              className="fill-white dark:fill-[#0F172A] stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <text
              x={node.cx}
              y={node.cy + 4}
              textAnchor="middle"
              className="fill-slate-700 dark:fill-slate-200 font-mono"
              style={{ fontSize: '11px', fontWeight: 600 }}
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>

    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
      <div>
        <div className="text-slate-500 dark:text-slate-400">
          {lang === 'es' ? 'Modelo' : 'Model'}
        </div>
        <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
          {lang === 'es' ? 'Nodos y Subnodos' : 'Nodes & Sub-nodes'}
        </div>
      </div>
      <div className="text-right">
        <div className="text-slate-500 dark:text-slate-400">
          {lang === 'es' ? 'Distribución' : 'Distribution'}
        </div>
        <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
          {lang === 'es' ? 'Recompensa Comunitaria' : 'Community Yield'}
        </div>
      </div>
    </div>
  </div>
);

const PredictionMarketVisual: React.FC<{ tokenSymbol: string; lang: Language }> = ({
  tokenSymbol,
  lang,
}) => {
  const candles = [
    { bottom: 18, height: 22, wickBottom: 12, wickHeight: 34, up: true },
    { bottom: 34, height: 15, wickBottom: 30, wickHeight: 24, up: false },
    { bottom: 29, height: 28, wickBottom: 24, wickHeight: 38, up: true },
    { bottom: 48, height: 18, wickBottom: 44, wickHeight: 26, up: true },
    { bottom: 58, height: 12, wickBottom: 53, wickHeight: 22, up: false },
    { bottom: 52, height: 24, wickBottom: 48, wickHeight: 34, up: true },
  ];

  return (
    <div className="w-full h-full min-h-[300px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080E1C] p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="font-mono-data font-semibold text-slate-800 dark:text-slate-200">
          {tokenSymbol.toUpperCase()} / USDT
        </span>
        <span>{lang === 'es' ? 'Mercado Predictivo' : 'Prediction Market'}</span>
      </div>

      <div className="h-44 relative flex items-end gap-4 my-5">
        {/* Horizontal reference lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="border-t border-dashed border-slate-200 dark:border-slate-800"
            />
          ))}
        </div>

        {/* Candlesticks */}
        <div className="relative z-10 flex items-end justify-between w-2/3 h-full pr-4 border-r border-dashed border-slate-300 dark:border-slate-700">
          {candles.map((c, i) => (
            <div key={i} className="relative flex-1 mx-1 h-full">
              <div
                className={`absolute w-[1.5px] left-1/2 -translate-x-1/2 ${
                  c.up ? 'bg-emerald-600/60 dark:bg-emerald-400/60' : 'bg-rose-600/60 dark:bg-rose-400/60'
                }`}
                style={{ bottom: `${c.wickBottom}%`, height: `${c.wickHeight}%` }}
              />
              <div
                className={`absolute w-full rounded-[2px] ${
                  c.up ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-rose-600 dark:bg-rose-400'
                }`}
                style={{ bottom: `${c.bottom}%`, height: `${c.height}%` }}
              />
            </div>
          ))}
        </div>

        {/* Directional Forecast */}
        <div className="relative z-10 flex-1 h-full flex flex-col items-center justify-center gap-2">
          <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
            <ArrowUp className="w-4 h-4" />
            <span>{lang === 'es' ? 'Alza' : 'Up'}</span>
          </div>
          <span className="font-display text-3xl font-bold text-slate-900 dark:text-white">?</span>
          <div className="flex items-center gap-1 text-rose-700 dark:text-rose-400 text-xs font-semibold">
            <ArrowDown className="w-4 h-4" />
            <span>{lang === 'es' ? 'Baja' : 'Down'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
        <div>
          <div className="text-slate-500 dark:text-slate-400">
            {lang === 'es' ? 'Participación' : 'Participation'}
          </div>
          <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {lang === 'es' ? 'Trading & Liquidez' : 'Trading & Liquidity'}
          </div>
        </div>
        <div className="text-right">
          <div className="text-slate-500 dark:text-slate-400">
            {lang === 'es' ? 'Creación' : 'Creation'}
          </div>
          <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {lang === 'es' ? 'Mercados Abiertos' : 'Open Markets'}
          </div>
        </div>
      </div>
    </div>
  );
};

const Dapps: React.FC<DappsProps> = ({ header, dapps, lang, tokenSymbol }) => {
  return (
    <section id="dapps" className="py-20 md:py-24 border-t border-slate-200/80 dark:border-slate-800/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <h2 className="type-section-title font-bold tracking-tight text-slate-950 dark:text-white">
            {header.title}
          </h2>
          <p className="type-body text-slate-600 dark:text-slate-400">
            {header.subtitle}
          </p>
        </div>

        <div className="space-y-10">
          {dapps.map((dapp, index) => {
            const title = dapp.title[lang] || dapp.title.es;
            const description = dapp.description[lang] || dapp.description.es;
            const featuresTitle = dapp.featuresTitle[lang] || dapp.featuresTitle.es;
            const featureList = dapp.features[lang] || dapp.features.es || [];
            const ctaText = dapp.ctaButton[lang] || dapp.ctaButton.es;
            const safeUrl = sanitizeHref(dapp.ctaUrl);
            const reverse = index % 2 === 1;

            return (
              <div
                key={dapp.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 md:p-10 shadow-sm"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                  {/* Text & Action Column */}
                  <div
                    className={`lg:col-span-7 flex flex-col justify-between space-y-7 ${
                      reverse ? 'lg:order-2' : ''
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                          {dapp.visualType === 'prediction' ? (
                            <TrendingUp className="w-5 h-5" />
                          ) : (
                            <Layers className="w-5 h-5" />
                          )}
                        </div>
                        <h3 className="type-section-title font-bold text-slate-950 dark:text-white tracking-tight">
                          {title}
                        </h3>
                      </div>

                      <p className="type-body text-slate-700 dark:text-slate-300">
                        {description}
                      </p>

                      {featureList.length > 0 && (
                        <div className="pt-2 space-y-3">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {featuresTitle}
                          </div>
                          <ul className="space-y-2.5">
                            {featureList.map((point, idx) => (
                              <li key={idx} className="flex items-start gap-3">
                                <Check className="w-4 h-4 text-[var(--accent-text)] mt-1 shrink-0" />
                                <span className="type-body text-slate-600 dark:text-slate-300">
                                  {point}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="pt-2">
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={getButtonClasses(
                          dapp.buttonStyle || {
                            variant: 'solid',
                            color: 'accent',
                            shape: 'rounded',
                            icon: 'external',
                          }
                        )}
                      >
                        {dapp.buttonStyle?.icon &&
                          dapp.buttonStyle.icon !== 'none' &&
                          dapp.buttonStyle.icon !== 'arrow-right' &&
                          dapp.buttonStyle.icon !== 'external' &&
                          renderButtonIcon(dapp.buttonStyle.icon, 'w-4 h-4 shrink-0')}
                        <span>{ctaText}</span>
                        {(!dapp.buttonStyle ||
                          dapp.buttonStyle.icon === 'external' ||
                          dapp.buttonStyle.icon === 'arrow-right') &&
                          renderButtonIcon(dapp.buttonStyle?.icon || 'external', 'w-4 h-4 shrink-0')}
                      </a>
                    </div>
                  </div>

                  {/* Visual Column */}
                  <div className={`lg:col-span-5 flex ${reverse ? 'lg:order-1' : ''}`}>
                    {dapp.visualType === 'image' && dapp.imageUrl ? (
                      <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <SmartImage
                          src={dapp.imageUrl}
                          fallbackAssetKey="asset:utility"
                          alt={title}
                          className="w-full h-full min-h-[280px] object-cover"
                        />
                      </div>
                    ) : dapp.visualType === 'prediction' ? (
                      <PredictionMarketVisual tokenSymbol={tokenSymbol} lang={lang} />
                    ) : (
                      <StakingNodeVisual tokenSymbol={tokenSymbol} lang={lang} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Dapps;