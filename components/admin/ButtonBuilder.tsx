import React from 'react';
import {
  ButtonColor,
  ButtonIconKey,
  ButtonPlacement,
  ButtonShape,
  ButtonStyleConfig,
  ButtonTargetType,
  ButtonVariant,
  CustomSection,
  Language,
  PageId,
  ShowcaseBlock,
  SiteButtonConfig,
} from '../../types';
import { ArrowDown, ArrowUp, Plus, Send, Trash2 } from 'lucide-react';
import { FieldWrapper, inputBaseClass } from './AdminHelpers';
import { getButtonClasses, renderButtonIcon } from '../ActionButton';

export const BUTTON_VARIANT_OPTIONS: Array<{ value: ButtonVariant; label: string }> = [
  { value: 'solid', label: '1. Sólido (Relleno)' },
  { value: 'outline', label: '2. Contorno (Borde)' },
  { value: 'soft', label: '3. Suave (Translúcido)' },
  { value: 'gradient', label: '4. Degradado' },
  { value: 'ghost', label: '5. Minimalista (Ghost)' },
];

export const BUTTON_COLOR_OPTIONS: Array<{ value: ButtonColor; label: string; swatch: string }> = [
  { value: 'accent', label: 'Acento del Tema', swatch: '#2563eb' },
  { value: 'blue', label: 'Azul Zafiro', swatch: '#2563eb' },
  { value: 'emerald', label: 'Verde Esmeralda', swatch: '#059669' },
  { value: 'indigo', label: 'Índigo', swatch: '#4f46e5' },
  { value: 'amber', label: 'Ámbar / Dorado', swatch: '#d97706' },
  { value: 'rose', label: 'Rosa / Carmesí', swatch: '#e11d48' },
  { value: 'slate', label: 'Neutro (Oscuro/Claro)', swatch: '#334155' },
  { value: 'telegram', label: 'Telegram Oficial', swatch: '#0088cc' },
  { value: 'x', label: 'X (Monocromo)', swatch: '#171717' },
];

export const BUTTON_SHAPE_OPTIONS: Array<{ value: ButtonShape; label: string }> = [
  { value: 'rounded', label: 'Redondeado Estándar' },
  { value: 'pill', label: 'Cápsula (Pill)' },
  { value: 'square', label: 'Recto / Cuadrado' },
  { value: 'soft-square', label: 'Esquinas Suaves' },
];

export const BUTTON_ICON_OPTIONS: Array<{ value: ButtonIconKey; label: string }> = [
  { value: 'none', label: 'Sin icono' },
  { value: 'arrow-right', label: 'Flecha derecha (→)' },
  { value: 'external', label: 'Enlace externo (↗)' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'x', label: 'X (Twitter)' },
  { value: 'wallet', label: 'Cartera' },
  { value: 'globe', label: 'Globo / Web' },
  { value: 'gamepad', label: 'Juegos' },
  { value: 'layers', label: 'Capas / Staking' },
  { value: 'exchange', label: 'Intercambio' },
  { value: 'send', label: 'Enviar' },
];

export const PAGE_OPTIONS: Array<{ value: PageId; label: string }> = [
  { value: 'home', label: 'Inicio' },
  { value: 'token', label: 'Token Bles' },
  { value: 'utility', label: 'Utilidad' },
  { value: 'games', label: 'Juegos' },
  { value: 'exchange', label: 'Blessing Exchange' },
];

export const PLACEMENT_OPTIONS: Array<{ value: ButtonPlacement; label: string }> = [
  { value: 'home-after-features', label: 'Inicio — Debajo de Pilares' },
  { value: 'home-after-dapps', label: 'Inicio — Debajo de DApps' },
  { value: 'home-after-commerce', label: 'Inicio — Debajo de Comercio' },
  { value: 'page-top', label: 'Parte superior de una pestaña' },
  { value: 'page-bottom', label: 'Parte inferior de una pestaña' },
];

const BUILTIN_SECTIONS_BY_PAGE: Record<string, Array<{ id: string; label: string }>> = {
  home: [
    { id: 'hero', label: 'Hero (Inicio superior)' },
    { id: 'features', label: 'Pilares del Ecosistema' },
    { id: 'dapps', label: 'Aplicaciones (Staking / Market)' },
    { id: 'commerce', label: 'Comercio / Exchange' },
    { id: 'contact', label: 'Contacto y Footer' },
  ],
  token: [
    { id: 'token', label: 'Propiedades del Token' },
    { id: 'contact', label: 'Contacto y Footer' },
  ],
  utility: [{ id: 'contact', label: 'Contacto y Footer' }],
  games: [{ id: 'contact', label: 'Contacto y Footer' }],
  exchange: [
    { id: 'exchange', label: 'Blessing Exchange' },
    { id: 'contact', label: 'Contacto y Footer' },
  ],
};

interface StyleControlsProps {
  style: ButtonStyleConfig;
  onChange: (next: ButtonStyleConfig) => void;
  previewLabel: string;
}

export const ButtonStyleControls: React.FC<StyleControlsProps> = ({
  style,
  onChange,
  previewLabel,
}) => {
  const iconEl = style.icon !== 'none' ? renderButtonIcon(style.icon, 'w-4 h-4 shrink-0') : null;
  const iconOnLeft =
    style.icon === 'telegram' ||
    style.icon === 'x' ||
    style.icon === 'send' ||
    style.icon === 'wallet' ||
    style.icon === 'gamepad' ||
    style.icon === 'layers' ||
    style.icon === 'globe' ||
    style.icon === 'exchange';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <FieldWrapper label="Tipo de Botón">
          <select
            value={style.variant}
            onChange={(e) => onChange({ ...style, variant: e.target.value as ButtonVariant })}
            className={inputBaseClass}
          >
            {BUTTON_VARIANT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FieldWrapper>

        <FieldWrapper label="Color">
          <select
            value={style.color}
            onChange={(e) => onChange({ ...style, color: e.target.value as ButtonColor })}
            className={inputBaseClass}
          >
            {BUTTON_COLOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FieldWrapper>

        <FieldWrapper label="Forma">
          <select
            value={style.shape}
            onChange={(e) => onChange({ ...style, shape: e.target.value as ButtonShape })}
            className={inputBaseClass}
          >
            {BUTTON_SHAPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FieldWrapper>

        <FieldWrapper label="Icono">
          <select
            value={style.icon}
            onChange={(e) => onChange({ ...style, icon: e.target.value as ButtonIconKey })}
            className={inputBaseClass}
          >
            {BUTTON_ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FieldWrapper>
      </div>

      {/* Live Visual Preview */}
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#070B14] px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Vista previa del botón:
        </span>
        <span className={`${getButtonClasses(style)} pointer-events-none`}>
          {iconOnLeft && iconEl}
          <span>{previewLabel || 'Botón'}</span>
          {!iconOnLeft && iconEl}
        </span>
      </div>
    </div>
  );
};

interface ButtonListEditorProps {
  title: string;
  subtitle: string;
  buttons: SiteButtonConfig[];
  editLang: Language;
  mode: 'hero' | 'extra';
  telegramUrl: string;
  xUrl: string;
  customSections: CustomSection[];
  showcaseBlocks?: ShowcaseBlock[];
  availablePages?: Array<{ value: PageId; label: string }>;
  onChange: (nextButtons: SiteButtonConfig[]) => void;
}

export const ButtonListEditor: React.FC<ButtonListEditorProps> = ({
  title,
  subtitle,
  buttons,
  editLang,
  mode,
  telegramUrl,
  xUrl,
  customSections,
  showcaseBlocks = [],
  availablePages,
  onChange,
}) => {
  const pageOptions = availablePages && availablePages.length > 0 ? availablePages : PAGE_OPTIONS;
  const createButton = (preset: 'custom' | 'telegram' | 'x'): SiteButtonConfig => {
    const basePlacement: ButtonPlacement = mode === 'hero' ? 'hero' : 'home-after-features';
    if (preset === 'telegram') {
      return {
        id: `btn-tg-${Date.now()}`,
        label: { es: 'Telegram', en: 'Telegram' },
        variant: 'solid',
        color: 'telegram',
        shape: 'pill',
        icon: 'telegram',
        targetType: 'url',
        targetUrl: telegramUrl || 'https://t.me/BlessingLightning/',
        targetPage: 'home',
        targetSectionId: '',
        placement: basePlacement,
        displayPage: 'home',
      };
    }
    if (preset === 'x') {
      return {
        id: `btn-x-${Date.now()}`,
        label: { es: 'Seguir en X', en: 'Follow on X' },
        variant: 'solid',
        color: 'x',
        shape: 'pill',
        icon: 'x',
        targetType: 'url',
        targetUrl: xUrl || 'https://x.com/Blessingbles05',
        targetPage: 'home',
        targetSectionId: '',
        placement: basePlacement,
        displayPage: 'home',
      };
    }
    return {
      id: `btn-${Date.now()}`,
      label: { es: 'Nuevo Botón', en: 'New Button' },
      variant: 'solid',
      color: 'accent',
      shape: 'rounded',
      icon: 'arrow-right',
      targetType: 'page',
      targetUrl: '',
      targetPage: 'utility',
      targetSectionId: '',
      placement: basePlacement,
      displayPage: 'home',
    };
  };

  const addPreset = (preset: 'custom' | 'telegram' | 'x') => {
    onChange([...buttons, createButton(preset)]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= buttons.length) return;
    const next = [...buttons];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    onChange(next);
  };

  const updateAt = (idx: number, updater: (prev: SiteButtonConfig) => SiteButtonConfig) => {
    const next = [...buttons];
    next[idx] = updater(next[idx]);
    onChange(next);
  };

  const getShowOnPage = (btn: SiteButtonConfig): PageId => btn.displayPage || 'home';

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        {/* Quick-Add Buttons including Telegram & X */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addPreset('telegram')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#0088cc] hover:bg-[#0077b3] cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>+ Botón Telegram</span>
          </button>

          <button
            type="button"
            onClick={() => addPreset('x')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-neutral-900 dark:bg-white dark:text-neutral-950 hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>+ Botón X</span>
          </button>

          <button
            type="button"
            onClick={() => addPreset('custom')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Botón Nuevo</span>
          </button>
        </div>
      </div>

      {buttons.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No hay botones configurados en esta ubicación. Usa los botones superiores para colocar Telegram, X o un botón personalizado.
        </div>
      ) : (
        <div className="space-y-4">
          {buttons.map((btn, idx) => {
            const targetPg = btn.targetPage || 'home';
            const sectionOptions = [
              ...(BUILTIN_SECTIONS_BY_PAGE[targetPg] || [{ id: 'contact', label: 'Contacto y Footer' }]),
              ...showcaseBlocks
                .filter((sb) => sb.page === targetPg)
                .map((sb) => ({
                  id: sb.id,
                  label: `Presentación: ${sb.title[editLang] || sb.title.es}`,
                })),
              ...customSections
                .filter((s) => s.page === targetPg)
                .map((s) => ({
                  id: s.id,
                  label: `Personalizada: ${s.title[editLang] || s.title.es}`,
                })),
            ];

            return (
              <div
                key={btn.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono-data text-xs font-semibold text-slate-500">
                    Botón #{idx + 1}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateAt(idx, () => ({ ...createButton('telegram'), id: btn.id, placement: btn.placement }))}
                      className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                      title="Sustituir este botón por Telegram"
                    >
                      Sustituir por Telegram
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAt(idx, () => ({ ...createButton('x'), id: btn.id, placement: btn.placement }))}
                      className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                      title="Sustituir este botón por X"
                    >
                      Sustituir por X
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      aria-label="Subir"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === buttons.length - 1}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      aria-label="Bajar"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange(buttons.filter((b) => b.id !== btn.id))}
                      className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      aria-label="Eliminar botón"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Label & Destination */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label={`Texto del Botón (${editLang.toUpperCase()})`}>
                    <input
                      type="text"
                      value={btn.label[editLang]}
                      onChange={(e) =>
                        updateAt(idx, (prev) => ({
                          ...prev,
                          label: { ...prev.label, [editLang]: e.target.value },
                        }))
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <FieldWrapper label="Acción / Destino del Botón">
                    <select
                      value={btn.targetType}
                      onChange={(e) => {
                        const nextType = e.target.value as ButtonTargetType;
                        updateAt(idx, (prev) => ({
                          ...prev,
                          targetType: nextType,
                          targetSectionId:
                            nextType === 'section' && !prev.targetSectionId
                              ? 'features'
                              : prev.targetSectionId,
                        }));
                      }}
                      className={inputBaseClass}
                    >
                      <option value="url">Enlace Externo (URL)</option>
                      <option value="page">Ir a una Pestaña / Página</option>
                      <option value="section">Ir a una Sección de Página</option>
                    </select>
                  </FieldWrapper>
                </div>

                {/* Target Inputs */}
                {btn.targetType === 'url' && (
                  <FieldWrapper label="URL de Destino">
                    <input
                      type="url"
                      value={btn.targetUrl}
                      onChange={(e) =>
                        updateAt(idx, (prev) => ({ ...prev, targetUrl: e.target.value }))
                      }
                      placeholder="https://..."
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                )}

                {btn.targetType === 'page' && (
                  <FieldWrapper label="Pestaña / Página Destino">
                    <select
                      value={btn.targetPage}
                      onChange={(e) =>
                        updateAt(idx, (prev) => ({
                          ...prev,
                          targetPage: e.target.value as PageId,
                        }))
                      }
                      className={inputBaseClass}
                    >
                      {pageOptions.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </FieldWrapper>
                )}

                {btn.targetType === 'section' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWrapper label="Página">
                      <select
                        value={btn.targetPage}
                        onChange={(e) => {
                          const nextPage = e.target.value as PageId;
                          const firstSec = BUILTIN_SECTIONS_BY_PAGE[nextPage]?.[0]?.id || 'contact';
                          updateAt(idx, (prev) => ({
                            ...prev,
                            targetPage: nextPage,
                            targetSectionId: firstSec,
                          }));
                        }}
                        className={inputBaseClass}
                      >
                        {pageOptions.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </FieldWrapper>
                    <FieldWrapper label="Sección dentro de la página">
                      <select
                        value={btn.targetSectionId}
                        onChange={(e) =>
                          updateAt(idx, (prev) => ({ ...prev, targetSectionId: e.target.value }))
                        }
                        className={inputBaseClass}
                      >
                        {sectionOptions.map((sec) => (
                          <option key={sec.id} value={sec.id}>
                            {sec.label}
                          </option>
                        ))}
                      </select>
                    </FieldWrapper>
                  </div>
                )}

                {/* Placement selector when mode === 'extra' */}
                {mode === 'extra' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWrapper label="Ubicación en el Sitio">
                      <select
                        value={btn.placement}
                        onChange={(e) =>
                          updateAt(idx, (prev) => ({
                            ...prev,
                            placement: e.target.value as ButtonPlacement,
                          }))
                        }
                        className={inputBaseClass}
                      >
                        {PLACEMENT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </FieldWrapper>

                    {(btn.placement === 'page-top' || btn.placement === 'page-bottom') && (
                      <FieldWrapper label="Mostrar en Pestaña">
                        <select
                          value={getShowOnPage(btn)}
                          onChange={(e) =>
                            updateAt(idx, (prev) => ({
                              ...prev,
                              displayPage: e.target.value as PageId,
                            }))
                          }
                          className={inputBaseClass}
                        >
                          {pageOptions.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </FieldWrapper>
                    )}
                  </div>
                )}

                {/* Style, Color, Shape, Icon + Live Preview */}
                <ButtonStyleControls
                  style={{
                    variant: btn.variant,
                    color: btn.color,
                    shape: btn.shape,
                    icon: btn.icon,
                  }}
                  previewLabel={btn.label[editLang] || btn.label.es}
                  onChange={(nextStyle) =>
                    updateAt(idx, (prev) => ({
                      ...prev,
                      ...nextStyle,
                    }))
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
