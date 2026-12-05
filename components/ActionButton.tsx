import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowRightLeft,
  Gamepad2,
  Globe,
  Layers,
  Send,
  Wallet,
} from 'lucide-react';
import {
  ButtonColor,
  ButtonIconKey,
  ButtonShape,
  ButtonStyleConfig,
  ButtonVariant,
  Language,
  PageId,
  SiteButtonConfig,
} from '../types';
import { sanitizeHref } from '../src/defaultAssets';

export function renderButtonIcon(icon: ButtonIconKey, className = 'w-4 h-4') {
  switch (icon) {
    case 'arrow-right':
      return <ArrowRight className={className} />;
    case 'external':
      return <ArrowUpRight className={className} />;
    case 'telegram':
    case 'send':
      return <Send className={className} />;
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'wallet':
      return <Wallet className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'exchange':
      return <ArrowRightLeft className={className} />;
    case 'none':
    default:
      return null;
  }
}

const SHAPE_CLASSES: Record<ButtonShape, string> = {
  rounded: 'rounded-xl',
  pill: 'rounded-full',
  square: 'rounded-none',
  'soft-square': 'rounded-md',
};

const COLOR_MAP: Record<
  ButtonColor,
  {
    solid: string;
    outline: string;
    soft: string;
    gradient: string;
    ghost: string;
  }
> = {
  accent: {
    solid: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-[var(--accent-primary)] text-[var(--accent-text)] hover:bg-[var(--accent-soft)]',
    soft: 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-transparent hover:opacity-90',
    gradient: 'bg-gradient-to-r from-[var(--accent-primary)] to-indigo-600 hover:opacity-95 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-[var(--accent-text)] hover:bg-[var(--accent-soft)] border border-transparent',
  },
  blue: {
    solid: 'bg-blue-600 hover:bg-blue-700 text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-blue-600 dark:border-blue-400 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40',
    soft: 'bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-600/20 hover:bg-blue-600/25',
    gradient: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-blue-700 dark:text-blue-300 hover:bg-blue-600/10 border border-transparent',
  },
  emerald: {
    solid: 'bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40',
    soft: 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-600/20 hover:bg-emerald-600/25',
    gradient: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/10 border border-transparent',
  },
  indigo: {
    solid: 'bg-indigo-600 hover:bg-indigo-700 text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-indigo-600 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40',
    soft: 'bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 border border-indigo-600/20 hover:bg-indigo-600/25',
    gradient: 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600/10 border border-transparent',
  },
  amber: {
    solid: 'bg-amber-600 hover:bg-amber-700 text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-amber-600 dark:border-amber-400 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40',
    soft: 'bg-amber-600/15 text-amber-800 dark:text-amber-300 border border-amber-600/25 hover:bg-amber-600/25',
    gradient: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-amber-700 dark:text-amber-300 hover:bg-amber-600/10 border border-transparent',
  },
  rose: {
    solid: 'bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-rose-600 dark:border-rose-400 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40',
    soft: 'bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-600/20 hover:bg-rose-600/25',
    gradient: 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-rose-700 dark:text-rose-300 hover:bg-rose-600/10 border border-transparent',
  },
  slate: {
    solid: 'bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 border border-transparent shadow-sm',
    outline: 'bg-white/90 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-slate-500 dark:hover:border-slate-500',
    soft: 'bg-slate-200/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-transparent hover:bg-slate-300/80 dark:hover:bg-slate-700',
    gradient: 'bg-gradient-to-r from-slate-800 to-slate-950 dark:from-slate-100 dark:to-slate-300 text-white dark:text-slate-950 border border-transparent shadow-sm',
    ghost: 'bg-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 border border-transparent',
  },
  telegram: {
    solid: 'bg-[#0088cc] hover:bg-[#0077b3] text-white border border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-[#0088cc] text-[#0077b3] dark:text-[#38bdf8] hover:bg-[#0088cc]/10',
    soft: 'bg-[#0088cc]/15 text-[#0077b3] dark:text-[#38bdf8] border border-[#0088cc]/25 hover:bg-[#0088cc]/25',
    gradient: 'bg-gradient-to-r from-[#0088cc] to-[#0284c7] hover:opacity-95 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent text-[#0077b3] dark:text-[#38bdf8] hover:bg-[#0088cc]/10 border border-transparent',
  },
  x: {
    solid: 'bg-neutral-950 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 border border-neutral-800 dark:border-transparent shadow-sm',
    outline: 'bg-transparent border-2 border-neutral-900 dark:border-white text-neutral-950 dark:text-white hover:bg-neutral-900/10 dark:hover:bg-white/10',
    soft: 'bg-neutral-900/10 dark:bg-white/10 text-neutral-950 dark:text-white border border-neutral-900/15 dark:border-white/15 hover:bg-neutral-900/20 dark:hover:bg-white/20',
    gradient: 'bg-gradient-to-r from-neutral-900 to-slate-800 dark:from-white dark:to-slate-200 text-white dark:text-neutral-950 border border-transparent shadow-sm',
    ghost: 'bg-transparent text-neutral-900 dark:text-white hover:bg-neutral-900/10 dark:hover:bg-white/10 border border-transparent',
  },
};

export function getButtonClasses(style: Partial<ButtonStyleConfig> | undefined): string {
  const variant: ButtonVariant = style?.variant || 'solid';
  const color: ButtonColor = style?.color || 'accent';
  const shape: ButtonShape = style?.shape || 'rounded';

  const colorClasses = (COLOR_MAP[color] || COLOR_MAP.accent)[variant] || COLOR_MAP.accent.solid;
  const shapeClass = SHAPE_CLASSES[shape] || SHAPE_CLASSES.rounded;

  return `inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${shapeClass} ${colorClasses}`;
}

interface ActionButtonProps {
  button: SiteButtonConfig;
  lang: Language;
  onNavigateTarget: (page: PageId, sectionId?: string) => void;
  className?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  button,
  lang,
  onNavigateTarget,
  className = '',
}) => {
  const label = button.label[lang] || button.label.es || 'Botón';
  const classes = `${getButtonClasses(button)} ${className}`.trim();
  const iconEl = button.icon !== 'none' ? renderButtonIcon(button.icon, 'w-4 h-4 shrink-0') : null;
  const iconOnLeft = button.icon === 'telegram' || button.icon === 'x' || button.icon === 'send' || button.icon === 'wallet' || button.icon === 'gamepad' || button.icon === 'layers' || button.icon === 'globe' || button.icon === 'exchange';

  if (button.targetType === 'url') {
    const safeUrl = sanitizeHref(button.targetUrl);
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {iconOnLeft && iconEl}
        <span>{label}</span>
        {!iconOnLeft && iconEl}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        onNavigateTarget(
          button.targetPage || 'home',
          button.targetType === 'section' ? button.targetSectionId : undefined
        )
      }
      className={classes}
    >
      {iconOnLeft && iconEl}
      <span>{label}</span>
      {!iconOnLeft && iconEl}
    </button>
  );
};

export default ActionButton;
