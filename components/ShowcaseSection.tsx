import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cog,
  Rocket,
  Sparkles,
} from 'lucide-react';
import {
  Language,
  PageId,
  ShowcaseBlock,
  ShowcaseCardItem,
  ShowcaseCardShape,
  ShowcaseColor,
  ShowcaseStatus,
} from '../types';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';

interface ShowcaseSectionProps {
  blocks: ShowcaseBlock[];
  lang: Language;
  onNavigateTarget: (page: PageId, sectionId?: string) => void;
}

type FilterMode = 'all' | 'ready' | 'upcoming';

const SAFE_HEX_RE = /^#[0-9a-fA-F]{6}$/;
const DEFAULT_CARD_WIDTH_PX = 240;

const COLOR_HEX_MAP: Record<Exclude<ShowcaseColor, 'custom'>, string> = {
  emerald: '#10b981',
  blue: '#2563eb',
  indigo: '#4f46e5',
  amber: '#d97706',
  rose: '#e11d48',
  cyan: '#0891b2',
  violet: '#7c3aed',
  slate: '#475569',
};

function resolveAccentHex(color: ShowcaseColor, customHex?: string): string {
  if (color === 'custom') {
    return customHex && SAFE_HEX_RE.test(customHex) ? customHex : '#2563eb';
  }
  return COLOR_HEX_MAP[color] || '#2563eb';
}

function clampCardWidth(raw?: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return DEFAULT_CARD_WIDTH_PX;
  return Math.max(180, Math.min(420, Math.round(raw)));
}

function getRemainingParts(targetStr: string, nowMs: number) {
  if (!targetStr) return null;
  const targetMs = Date.parse(targetStr);
  if (Number.isNaN(targetMs)) return null;
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    expired: false,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

function getDefaultStatusLabel(status: ShowcaseStatus, lang: Language): string {
  if (status === 'ready') return lang === 'es' ? 'Disponible' : 'Live';
  if (status === 'preparing') return lang === 'es' ? 'Configurando' : 'Preparing';
  return lang === 'es' ? 'Próximamente' : 'Soon';
}

function getStatusBadgeClasses(status: ShowcaseStatus): string {
  if (status === 'ready') return 'bg-emerald-600 text-white border-emerald-400/70';
  if (status === 'preparing') return 'bg-amber-600 text-white border-amber-300/70';
  return 'bg-indigo-600 text-white border-indigo-400/70';
}

const StatusIcon: React.FC<{ status: ShowcaseStatus }> = ({ status }) => {
  if (status === 'ready') {
    return <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />;
  }
  if (status === 'preparing') {
    return <Cog className="w-3 h-3 shrink-0 animate-spin-slow" aria-hidden="true" />;
  }
  return <Rocket className="w-3 h-3 shrink-0" aria-hidden="true" />;
};

interface ShowcaseCardProps {
  card: ShowcaseCardItem;
  shape: ShowcaseCardShape;
  cardWidth: number;
  lang: Language;
  nowMs: number;
  onNavigateTarget: (page: PageId, sectionId?: string) => void;
}

const ShowcaseCard: React.FC<ShowcaseCardProps> = React.memo(
  ({ card, shape, cardWidth, lang, nowMs, onNavigateTarget }) => {
    const accentHex = resolveAccentHex(card.color, card.customHex);
    const title = card.title[lang] || card.title.es;
    const category = card.category[lang] || card.category.es;
    const description = card.description[lang] || card.description.es;
    const statusText =
      (card.statusLabel[lang] || card.statusLabel.es || '').trim() ||
      getDefaultStatusLabel(card.status, lang);
    const countdownTitle =
      (card.countdownLabel[lang] || card.countdownLabel.es || '').trim() ||
      (lang === 'es' ? 'Cuenta regresiva' : 'Countdown');
    const linkLabel =
      (card.linkLabel[lang] || card.linkLabel.es || '').trim() ||
      (lang === 'es' ? 'Ver más' : 'Explore');

    const remaining = card.countdownEnabled
      ? getRemainingParts(card.countdownTarget, nowMs)
      : null;

    const safeExternalUrl = card.linkType === 'url' ? sanitizeHref(card.linkUrl) : '#';
    const showLink =
      card.hasLink &&
      (card.linkType !== 'url' || (Boolean(card.linkUrl.trim()) && safeExternalUrl !== '#'));

    const isCompact = cardWidth <= 265;
    const isLarge = cardWidth >= 340;

    const timeUnits =
      remaining && !remaining.expired
        ? [
            { val: remaining.days, label: lang === 'es' ? 'D' : 'D' },
            { val: remaining.hours, label: 'H' },
            { val: remaining.minutes, label: 'M' },
            { val: remaining.seconds, label: 'S' },
          ]
        : [];

    const innerContent = (
      <>
        {/* Adaptive Media Window */}
        <div
          className={`relative aspect-[16/10] w-full overflow-hidden bg-slate-900 shrink-0 ${
            shape === 'capsule' ? 'rounded-t-[1.95rem]' : ''
          }`}
        >
          <SmartImage
            src={card.image}
            fallbackAssetKey="asset:utility"
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover"
          />

          {/* Solid lightweight top/bottom scrim (zero backdrop-blur) */}
          <div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-950/75 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Status & Category Overlay */}
          <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1.5">
            {category ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-950/88 text-slate-100 border border-white/20 truncate max-w-[50%]">
                {category}
              </span>
            ) : (
              <span />
            )}

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap shrink-0 ${getStatusBadgeClasses(
                card.status
              )}`}
            >
              <StatusIcon status={card.status} />
              <span>{statusText}</span>
            </span>
          </div>
        </div>

        {/* Ticket-shape perforated divider with side edge notches */}
        {shape === 'ticket' ? (
          <div className="relative flex items-center py-0.5 bg-white dark:bg-[#0C1324]">
            <span
              className="w-2.5 h-4 -ml-[2px] rounded-r-full border-y-2 border-r-2 bg-slate-100 dark:bg-[#070B14] shrink-0"
              style={{ borderColor: accentHex }}
              aria-hidden="true"
            />
            <div
              className="flex-1 border-t-2 border-dashed mx-1.5 opacity-60"
              style={{ borderColor: accentHex }}
            />
            <span
              className="w-2.5 h-4 -mr-[2px] rounded-l-full border-y-2 border-l-2 bg-slate-100 dark:bg-[#070B14] shrink-0"
              style={{ borderColor: accentHex }}
              aria-hidden="true"
            />
          </div>
        ) : (
          <div
            className="h-[2px] w-full shrink-0 opacity-85"
            style={{ backgroundColor: accentHex }}
          />
        )}

        {/* Card Body */}
        <div
          className={`flex-1 flex flex-col ${
            isCompact ? 'p-3.5 gap-2.5' : isLarge ? 'p-5 gap-3.5' : 'p-4 gap-3'
          } ${shape === 'hex-shield' ? 'pb-7 text-center' : ''}`}
        >
          <div className="space-y-1">
            <h3
              className={`font-display font-bold text-slate-950 dark:text-white leading-snug tracking-tight ${
                isCompact ? 'text-sm sm:text-[15px]' : isLarge ? 'text-lg' : 'text-base'
              }`}
            >
              {title}
            </h3>
            {description && (
              <p
                className={`text-slate-600 dark:text-slate-300 leading-relaxed ${
                  isCompact ? 'text-xs' : 'text-sm'
                }`}
              >
                {description}
              </p>
            )}
          </div>

          {/* Optional Compact Live Countdown */}
          {remaining && (
            <div
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070C18] p-2 space-y-1.5"
              style={{ borderColor: `${accentHex}55` }}
            >
              <div
                className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 ${
                  shape === 'hex-shield' ? 'justify-center' : ''
                }`}
              >
                <Clock className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
                <span className="truncate">{countdownTitle}</span>
              </div>

              {remaining.expired ? (
                <div
                  className={`flex items-center gap-1.5 text-[11px] font-bold ${
                    shape === 'hex-shield' ? 'justify-center' : ''
                  }`}
                  style={{ color: accentHex }}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'es' ? '¡Disponible ahora!' : 'Available now!'}</span>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-1">
                  {timeUnits.map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1426] py-1 px-0.5 text-center"
                    >
                      <div
                        className={`font-mono-data font-bold leading-none tabular-nums ${
                          isCompact ? 'text-xs' : 'text-sm'
                        }`}
                        style={{ color: accentHex }}
                      >
                        {String(unit.val).padStart(2, '0')}
                      </div>
                      <div className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Optional Action Link */}
          {showLink && (
            <div className={`mt-auto pt-1 ${shape === 'hex-shield' ? 'px-3' : ''}`}>
              {card.linkType === 'url' ? (
                <a
                  href={safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full inline-flex items-center justify-center gap-1.5 font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap ${
                    isCompact ? 'px-3 py-1.5 text-xs rounded-lg' : 'px-3.5 py-2 text-xs sm:text-sm rounded-xl'
                  }`}
                  style={{ backgroundColor: accentHex }}
                >
                  <span className="truncate">{linkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTarget(
                      card.linkPage || 'home',
                      card.linkType === 'section' ? card.linkSectionId : undefined
                    )
                  }
                  className={`w-full inline-flex items-center justify-center gap-1.5 font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap ${
                    isCompact ? 'px-3 py-1.5 text-xs rounded-lg' : 'px-3.5 py-2 text-xs sm:text-sm rounded-xl'
                  }`}
                  style={{ backgroundColor: accentHex }}
                >
                  <span className="truncate">{linkLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          )}
        </div>
      </>
    );

    // Shapes using clip-path wrap an inner card inside a 2px colored border shell
    if (shape === 'chamfer' || shape === 'hex-shield') {
      const outerClip =
        shape === 'chamfer' ? 'showcase-shape-chamfer' : 'showcase-shape-shield';
      const innerClip =
        shape === 'chamfer' ? 'showcase-shape-chamfer-inner' : 'showcase-shape-shield-inner';

      return (
        <article
          className={`showcase-card-enter p-[2px] transition-transform duration-200 hover:-translate-y-1 ${outerClip}`}
          style={{ backgroundColor: accentHex }}
        >
          <div
            className={`h-full flex flex-col overflow-hidden bg-white dark:bg-[#0C1324] ${innerClip}`}
          >
            {innerContent}
          </div>
        </article>
      );
    }

    // Bordered rounded/ticket/capsule shapes
    const shapeClass =
      shape === 'capsule'
        ? 'rounded-t-[2.1rem] rounded-b-xl'
        : shape === 'ticket'
        ? 'rounded-xl'
        : 'rounded-2xl';

    return (
      <article
        className={`showcase-card-enter flex flex-col overflow-hidden border-2 bg-white dark:bg-[#0C1324] transition-transform duration-200 hover:-translate-y-1 ${shapeClass}`}
        style={{ borderColor: accentHex }}
      >
        {innerContent}
      </article>
    );
  }
);

ShowcaseCard.displayName = 'ShowcaseCard';

interface ShowcaseBlockViewProps {
  block: ShowcaseBlock;
  lang: Language;
  nowMs: number;
  onNavigateTarget: (page: PageId, sectionId?: string) => void;
}

const ShowcaseBlockView: React.FC<ShowcaseBlockViewProps> = ({
  block,
  lang,
  nowMs,
  onNavigateTarget,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');

  const title = block.title[lang] || block.title.es;
  const subtitle = block.subtitle[lang] || block.subtitle.es;
  const cardWidth = clampCardWidth(block.cardWidthPx);
  const blockShape: ShowcaseCardShape = block.defaultShape || 'classic';

  const readyCount = block.items.filter((i) => i.status === 'ready').length;
  const upcomingCount = block.items.filter((i) => i.status !== 'ready').length;

  const filteredItems = useMemo(() => {
    if (filter === 'ready') return block.items.filter((i) => i.status === 'ready');
    if (filter === 'upcoming') return block.items.filter((i) => i.status !== 'ready');
    return block.items;
  }, [block.items, filter]);

  const filterTabs: Array<{ id: FilterMode; label: string; count: number }> = [
    { id: 'all', label: lang === 'es' ? 'Todos' : 'All', count: block.items.length },
    { id: 'ready', label: lang === 'es' ? 'Disponible' : 'Live', count: readyCount },
    { id: 'upcoming', label: lang === 'es' ? 'Próximamente' : 'Upcoming', count: upcomingCount },
  ];

  const maxTrackWidth = Math.min(cardWidth + 32, 460);

  return (
    <section
      id={block.id}
      className="py-12 sm:py-16 scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      {/* Header + Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
        <div className="max-w-3xl space-y-2">
          <h2 className="type-section-title font-display font-bold text-slate-950 dark:text-white tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="type-body text-slate-600 dark:text-slate-300">{subtitle}</p>
          )}
        </div>

        {block.showFilters && block.items.length > 0 && (
          <div
            role="tablist"
            aria-label={lang === 'es' ? 'Filtrar elementos' : 'Filter items'}
            className="inline-flex items-center p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] self-start lg:self-auto"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono-data text-[11px] px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Adaptive Sized Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/80 dark:bg-[#0D1424]/80 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
          {lang === 'es'
            ? 'No hay elementos en esta categoría por el momento.'
            : 'No items in this category at the moment.'}
        </div>
      ) : (
        <div
          key={filter}
          className="grid gap-4 justify-center"
          style={{
            gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${cardWidth}px), ${maxTrackWidth}px))`,
          }}
        >
          {filteredItems.map((card) => {
            const effectiveShape: ShowcaseCardShape =
              card.shape && card.shape !== 'inherit' ? card.shape : blockShape;
            return (
              <ShowcaseCard
                key={card.id}
                card={card}
                shape={effectiveShape}
                cardWidth={cardWidth}
                lang={lang}
                nowMs={nowMs}
                onNavigateTarget={onNavigateTarget}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};

const ShowcaseSection: React.FC<ShowcaseSectionProps> = ({
  blocks,
  lang,
  onNavigateTarget,
}) => {
  const hasActiveCountdown = useMemo(() => {
    const now = Date.now();
    return blocks.some((b) =>
      b.items.some((item) => {
        if (!item.countdownEnabled || !item.countdownTarget) return false;
        const target = Date.parse(item.countdownTarget);
        return !Number.isNaN(target) && target > now;
      })
    );
  }, [blocks]);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!hasActiveCountdown) return;
    let timer: number | undefined;

    const start = () => {
      if (timer !== undefined) return;
      setNowMs(Date.now());
      timer = window.setInterval(() => {
        setNowMs(Date.now());
      }, 1000);
    };

    const stop = () => {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasActiveCountdown]);

  if (!blocks.length) return null;

  return (
    <div>
      {blocks.map((block) => (
        <ShowcaseBlockView
          key={block.id}
          block={block}
          lang={lang}
          nowMs={nowMs}
          onNavigateTarget={onNavigateTarget}
        />
      ))}
    </div>
  );
};

export default ShowcaseSection;
