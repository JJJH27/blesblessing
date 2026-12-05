import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Cog,
  Link as LinkIcon,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ButtonTargetType,
  CustomSection,
  Language,
  PageId,
  ShowcaseBlock,
  ShowcaseCardItem,
  ShowcaseCardShape,
  ShowcaseColor,
  ShowcaseStatus,
  SiteConfig,
} from '../../types';
import { FieldWrapper, ImageField, SliderField, inputBaseClass } from './AdminHelpers';

interface ShowcaseEditorProps {
  draft: SiteConfig;
  editLang: Language;
  adminToken: string;
  availablePages: Array<{ value: PageId; label: string }>;
  customSections: CustomSection[];
  updateDraft: (updater: (next: SiteConfig) => SiteConfig) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const SHOWCASE_COLOR_OPTIONS: Array<{
  value: ShowcaseColor;
  label: string;
  swatch: string;
}> = [
  { value: 'emerald', label: 'Esmeralda', swatch: '#10b981' },
  { value: 'blue', label: 'Azul Zafiro', swatch: '#2563eb' },
  { value: 'indigo', label: 'Índigo', swatch: '#4f46e5' },
  { value: 'cyan', label: 'Cian Eléctrico', swatch: '#0891b2' },
  { value: 'amber', label: 'Ámbar / Dorado', swatch: '#d97706' },
  { value: 'violet', label: 'Violeta', swatch: '#7c3aed' },
  { value: 'rose', label: 'Rosa / Carmesí', swatch: '#e11d48' },
  { value: 'slate', label: 'Acero / Neutro', swatch: '#475569' },
  { value: 'custom', label: 'Color Personalizado (Hex)', swatch: '#2563eb' },
];

const SHOWCASE_SHAPE_OPTIONS: Array<{ value: ShowcaseCardShape; label: string }> = [
  { value: 'classic', label: '1. Clásica Redondeada (Borde)' },
  { value: 'chamfer', label: '2. Biselada Cyber / Sci-Fi' },
  { value: 'hex-shield', label: '3. Escudo / Emblema RPG' },
  { value: 'ticket', label: '4. Ticket / Pase Coleccionable' },
  { value: 'capsule', label: '5. Arco / Cápsula Moderna' },
];

const SIZE_PRESETS: Array<{ label: string; px: number }> = [
  { label: 'Mini (200px)', px: 200 },
  { label: 'Compacta (240px)', px: 240 },
  { label: 'Mediana (300px)', px: 300 },
  { label: 'Grande (370px)', px: 370 },
];

const BUILTIN_SECTIONS_MAP: Record<string, Array<{ id: string; label: string }>> = {
  home: [
    { id: 'hero', label: 'Portada (Hero)' },
    { id: 'features', label: 'Pilares del Ecosistema' },
    { id: 'dapps', label: 'DApps (Staking / Market)' },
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

function isoToDatetimeLocal(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function datetimeLocalToIso(localVal: string): string {
  if (!localVal) return '';
  const d = new Date(localVal);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString();
}

function createSampleCard(preset: 'ready' | 'upcoming'): ShowcaseCardItem {
  const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  if (preset === 'ready') {
    return {
      id: `sc-${Date.now()}`,
      title: { es: 'Nuevo Lanzamiento Disponible', en: 'New Live Release' },
      category: { es: 'Disponible', en: 'Live' },
      description: {
        es: 'Breve explicación de esta función o plataforma que ya está activa para la comunidad.',
        en: 'Brief explanation of this feature or platform already live for the community.',
      },
      status: 'ready',
      statusLabel: { es: 'Listo / Disponible', en: 'Live & Ready' },
      image: 'asset:exchange',
      color: 'emerald',
      customHex: '#10b981',
      countdownEnabled: false,
      countdownTarget: '',
      countdownLabel: { es: 'Lanzamiento en', en: 'Launching in' },
      hasLink: false,
      linkType: 'url',
      linkUrl: '',
      linkPage: 'home',
      linkSectionId: '',
      linkLabel: { es: 'Explorar', en: 'Explore' },
    };
  }
  return {
    id: `sc-${Date.now()}`,
    title: { es: 'Próximo Proyecto en Preparación', en: 'Upcoming Release in Preparation' },
    category: { es: 'Próximamente', en: 'Upcoming' },
    description: {
      es: 'Breve explicación de lo que estamos configurando y qué traerá esta nueva actualización.',
      en: 'Brief explanation of what we are configuring and what this upcoming release brings.',
    },
    status: 'preparing',
    statusLabel: { es: 'Configurando', en: 'Configuring' },
    image: 'asset:utility',
    color: 'amber',
    customHex: '#d97706',
    countdownEnabled: true,
    countdownTarget: futureIso,
    countdownLabel: { es: 'Disponible en', en: 'Available in' },
    hasLink: false,
    linkType: 'url',
    linkUrl: '',
    linkPage: 'home',
    linkSectionId: '',
    linkLabel: { es: 'Más Detalles', en: 'Learn More' },
  };
}

export const ShowcaseEditor: React.FC<ShowcaseEditorProps> = ({
  draft,
  editLang,
  adminToken,
  availablePages,
  customSections,
  updateDraft,
  onNotify,
}) => {
  const blocks = draft.showcaseBlocks || [];

  const addBlock = () => {
    const newBlock: ShowcaseBlock = {
      id: `showcase-${Date.now()}`,
      page: availablePages[0]?.value || 'home',
      title: {
        es: 'Lo Creado y Lo Que Viene',
        en: 'Built & Coming Soon',
      },
      subtitle: {
        es: 'Descubre los productos activos y las novedades que estamos configurando para la comunidad.',
        en: 'Discover active products and upcoming milestones currently in preparation.',
      },
      accentColor: 'blue',
      cardWidthPx: 240,
      defaultShape: 'classic',
      showFilters: true,
      items: [createSampleCard('ready'), createSampleCard('upcoming')],
    };

    updateDraft((d) => {
      d.showcaseBlocks.push(newBlock);
      return d;
    });
    onNotify('success', 'Nueva presentación de tarjetas agregada.');
  };

  const moveCard = (bIdx: number, cIdx: number, dir: -1 | 1) => {
    const list = blocks[bIdx]?.items || [];
    const target = cIdx + dir;
    if (target < 0 || target >= list.length) return;
    updateDraft((d) => {
      const [removed] = d.showcaseBlocks[bIdx].items.splice(cIdx, 1);
      d.showcaseBlocks[bIdx].items.splice(target, 0, removed);
      return d;
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">
              Presentación: Lo Creado y Lo Que Viene ({blocks.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Crea vitrinas tipo cartas de juego con señal de Listo o En Preparación, imagen, colores personalizables, cuenta regresiva opcional, explicación y enlace en cualquier página.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={addBlock}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Presentación</span>
        </button>
      </section>

      {blocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-[#0D1424]/70 p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No hay bloques de presentación configurados.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Haz clic en "Nueva Presentación" para agregar tarjetas interactivas de lanzamientos listos y próximos en cualquier página.
          </p>
        </div>
      ) : (
        blocks.map((block, bIdx) => (
          <section
            key={block.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-6"
          >
            {/* Block Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-mono-data text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-600/10 text-blue-700 dark:text-blue-300">
                  Bloque #{bIdx + 1}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {block.items.length} tarjeta(s)
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateDraft((d) => {
                    d.showcaseBlocks = d.showcaseBlocks.filter((b) => b.id !== block.id);
                    return d;
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar Bloque</span>
              </button>
            </div>

            {/* Block Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FieldWrapper label="Página donde se mostrará">
                <select
                  value={block.page}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.showcaseBlocks[bIdx].page = e.target.value as PageId;
                      return d;
                    })
                  }
                  className={inputBaseClass}
                >
                  {availablePages.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </FieldWrapper>

              <FieldWrapper label={`Título de la Presentación (${editLang.toUpperCase()})`}>
                <input
                  type="text"
                  value={block.title[editLang]}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.showcaseBlocks[bIdx].title[editLang] = e.target.value;
                      return d;
                    })
                  }
                  className={inputBaseClass}
                />
              </FieldWrapper>

              <FieldWrapper label="Pestañas de Filtro (Todos / Disponible / Próximamente)">
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.showcaseBlocks[bIdx].showFilters = !block.showFilters;
                      return d;
                    })
                  }
                  className={`w-full h-[42px] px-3.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    block.showFilters
                      ? 'border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090F1E] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {block.showFilters ? 'Filtros Activos' : 'Filtros Ocultos'}
                </button>
              </FieldWrapper>
            </div>

            <FieldWrapper label={`Subtítulo / Introducción (${editLang.toUpperCase()})`}>
              <input
                type="text"
                value={block.subtitle[editLang]}
                onChange={(e) =>
                  updateDraft((d) => {
                    d.showcaseBlocks[bIdx].subtitle[editLang] = e.target.value;
                    return d;
                  })
                }
                className={inputBaseClass}
              />
            </FieldWrapper>

            {/* Card Size & Shape Controls (Block Defaults) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="space-y-2.5">
                <SliderField
                  label="Tamaño de las Cartas (la imagen se adapta automáticamente)"
                  value={block.cardWidthPx ?? 240}
                  min={180}
                  max={420}
                  unit="px"
                  onChange={(val) =>
                    updateDraft((d) => {
                      d.showcaseBlocks[bIdx].cardWidthPx = val;
                      return d;
                    })
                  }
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {SIZE_PRESETS.map((preset) => {
                    const active = (block.cardWidthPx ?? 240) === preset.px;
                    return (
                      <button
                        key={preset.px}
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.showcaseBlocks[bIdx].cardWidthPx = preset.px;
                            return d;
                          })
                        }
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C] p-4 space-y-3">
                <FieldWrapper
                  label="Forma Predeterminada de las Cartas"
                  hint="5 formas adaptables con borde"
                >
                  <select
                    value={block.defaultShape || 'classic'}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.showcaseBlocks[bIdx].defaultShape =
                          e.target.value as ShowcaseCardShape;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  >
                    {SHOWCASE_SHAPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  También puedes asignar una forma diferente a cada tarjeta individual abajo.
                </p>
              </div>
            </div>

            {/* Cards List Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Tarjetas Interactivas ({block.items.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.showcaseBlocks[bIdx].items.push(createSampleCard('ready'));
                      return d;
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>+ Tarjeta Lista</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.showcaseBlocks[bIdx].items.push(createSampleCard('upcoming'));
                      return d;
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 cursor-pointer whitespace-nowrap"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>+ Tarjeta Próximamente</span>
                </button>
              </div>
            </div>

            {/* Individual Game-Style Cards */}
            <div className="space-y-5">
              {block.items.map((card, cIdx) => {
                const targetPg = card.linkPage || 'home';
                const sectionOptions = [
                  ...(BUILTIN_SECTIONS_MAP[targetPg] || [
                    { id: 'contact', label: 'Contacto y Footer' },
                  ]),
                  ...blocks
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
                    key={card.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C] p-5 space-y-5"
                  >
                    {/* Card Top Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-data text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Tarjeta #{cIdx + 1}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                            card.status === 'ready'
                              ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                              : card.status === 'preparing'
                              ? 'bg-amber-600/15 text-amber-700 dark:text-amber-300'
                              : 'bg-indigo-600/15 text-indigo-700 dark:text-indigo-300'
                          }`}
                        >
                          {card.status === 'ready' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : card.status === 'preparing' ? (
                            <Cog className="w-3 h-3" />
                          ) : (
                            <Rocket className="w-3 h-3" />
                          )}
                          <span>
                            {card.status === 'ready'
                              ? 'Listo'
                              : card.status === 'preparing'
                              ? 'Configurando'
                              : 'Próximamente'}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveCard(bIdx, cIdx, -1)}
                          disabled={cIdx === 0}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                          aria-label="Mover arriba"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCard(bIdx, cIdx, 1)}
                          disabled={cIdx === block.items.length - 1}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                          aria-label="Mover abajo"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items = d.showcaseBlocks[bIdx].items.filter(
                                (item) => item.id !== card.id
                              );
                              return d;
                            })
                          }
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          aria-label="Eliminar tarjeta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Title & Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldWrapper label={`Título de la Tarjeta (${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={card.title[editLang]}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items[cIdx].title[editLang] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>

                      <FieldWrapper label={`Categoría / Etiqueta (${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={card.category[editLang]}
                          placeholder="Ej: DeFi · Juego · NFT"
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items[cIdx].category[editLang] =
                                e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                    </div>

                    {/* Brief Explanation */}
                    <FieldWrapper label={`Breve Explicación (${editLang.toUpperCase()})`}>
                      <textarea
                        rows={2}
                        value={card.description[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.showcaseBlocks[bIdx].items[cIdx].description[editLang] =
                              e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>

                    {/* Status Signal, Shape & Custom Color */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <FieldWrapper label="Señal / Estado">
                        <select
                          value={card.status}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items[cIdx].status =
                                e.target.value as ShowcaseStatus;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        >
                          <option value="ready">Listo / Disponible (Check)</option>
                          <option value="preparing">En Preparación / Configurando (Engranaje)</option>
                          <option value="coming_soon">Próximamente (Cohete)</option>
                        </select>
                      </FieldWrapper>

                      <FieldWrapper label={`Texto de la Señal (${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={card.statusLabel[editLang]}
                          placeholder="Ej: Disponible / Configurando"
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items[cIdx].statusLabel[editLang] =
                                e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>

                      <FieldWrapper label="Forma de esta Carta">
                        <select
                          value={card.shape || 'inherit'}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items[cIdx].shape = e.target.value as
                                | ShowcaseCardShape
                                | 'inherit';
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        >
                          <option value="inherit">Usar forma del bloque</option>
                          {SHOWCASE_SHAPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </FieldWrapper>

                      <FieldWrapper label="Color y Borde">
                        <div className="flex items-center gap-2">
                          <select
                            value={card.color}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.showcaseBlocks[bIdx].items[cIdx].color =
                                  e.target.value as ShowcaseColor;
                                return d;
                              })
                            }
                            className={inputBaseClass}
                          >
                            {SHOWCASE_COLOR_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {card.color === 'custom' && (
                            <input
                              type="color"
                              value={card.customHex || '#2563eb'}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.showcaseBlocks[bIdx].items[cIdx].customHex = e.target.value;
                                  return d;
                                })
                              }
                              aria-label="Seleccionar color personalizado"
                              className="h-[42px] w-12 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer shrink-0 p-1"
                            />
                          )}
                        </div>
                      </FieldWrapper>
                    </div>

                    {/* Image Upload / URL */}
                    <ImageField
                      label="Imagen de la Tarjeta"
                      value={card.image}
                      defaultValue="asset:utility"
                      fallbackAssetKey="asset:utility"
                      adminToken={adminToken}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.showcaseBlocks[bIdx].items[cIdx].image = url;
                          return d;
                        })
                      }
                      onError={(msg) => onNotify('error', msg)}
                    />

                    {/* Optional Countdown Section */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          <Clock className="w-4 h-4 text-amber-500" />
                          <span>Cuenta Regresiva (Opcional)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              const nextEnabled = !card.countdownEnabled;
                              d.showcaseBlocks[bIdx].items[cIdx].countdownEnabled = nextEnabled;
                              if (nextEnabled && !card.countdownTarget) {
                                d.showcaseBlocks[bIdx].items[cIdx].countdownTarget = new Date(
                                  Date.now() + 7 * 24 * 60 * 60 * 1000
                                ).toISOString();
                              }
                              return d;
                            })
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            card.countdownEnabled
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {card.countdownEnabled ? 'Activada' : 'Desactivada'}
                        </button>
                      </div>

                      {card.countdownEnabled && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                          <FieldWrapper label="Fecha y Hora Objetivo">
                            <input
                              type="datetime-local"
                              value={isoToDatetimeLocal(card.countdownTarget)}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.showcaseBlocks[bIdx].items[cIdx].countdownTarget =
                                    datetimeLocalToIso(e.target.value);
                                  return d;
                                })
                              }
                              className={inputBaseClass}
                            />
                          </FieldWrapper>

                          <FieldWrapper label={`Etiqueta del Conteo (${editLang.toUpperCase()})`}>
                            <input
                              type="text"
                              value={card.countdownLabel[editLang]}
                              placeholder="Ej: Lanzamiento en"
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.showcaseBlocks[bIdx].items[cIdx].countdownLabel[editLang] =
                                    e.target.value;
                                  return d;
                                })
                              }
                              className={inputBaseClass}
                            />
                          </FieldWrapper>
                        </div>
                      )}
                    </div>

                    {/* Optional Link Section */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          <LinkIcon className="w-4 h-4 text-blue-500" />
                          <span>Enlace / Botón de la Tarjeta (Opcional)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.showcaseBlocks[bIdx].items[cIdx].hasLink = !card.hasLink;
                              return d;
                            })
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            card.hasLink
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {card.hasLink ? 'Con Enlace' : 'Sin Enlace'}
                        </button>
                      </div>

                      {card.hasLink && (
                        <div className="space-y-3 pt-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FieldWrapper label={`Texto del Botón (${editLang.toUpperCase()})`}>
                              <input
                                type="text"
                                value={card.linkLabel[editLang]}
                                placeholder="Ej: Abrir Plataforma"
                                onChange={(e) =>
                                  updateDraft((d) => {
                                    d.showcaseBlocks[bIdx].items[cIdx].linkLabel[editLang] =
                                      e.target.value;
                                    return d;
                                  })
                                }
                                className={inputBaseClass}
                              />
                            </FieldWrapper>

                            <FieldWrapper label="Tipo de Destino">
                              <select
                                value={card.linkType}
                                onChange={(e) => {
                                  const nextType = e.target.value as ButtonTargetType;
                                  updateDraft((d) => {
                                    d.showcaseBlocks[bIdx].items[cIdx].linkType = nextType;
                                    if (nextType === 'section' && !card.linkSectionId) {
                                      d.showcaseBlocks[bIdx].items[cIdx].linkSectionId = 'contact';
                                    }
                                    return d;
                                  });
                                }}
                                className={inputBaseClass}
                              >
                                <option value="url">Enlace Externo (URL)</option>
                                <option value="page">Pestaña / Página del Sitio</option>
                                <option value="section">Sección dentro de una Página</option>
                              </select>
                            </FieldWrapper>
                          </div>

                          {card.linkType === 'url' && (
                            <FieldWrapper label="URL Externa">
                              <input
                                type="url"
                                value={card.linkUrl}
                                placeholder="https://..."
                                onChange={(e) =>
                                  updateDraft((d) => {
                                    d.showcaseBlocks[bIdx].items[cIdx].linkUrl = e.target.value;
                                    return d;
                                  })
                                }
                                className={inputBaseClass}
                              />
                            </FieldWrapper>
                          )}

                          {card.linkType === 'page' && (
                            <FieldWrapper label="Página Destino">
                              <select
                                value={card.linkPage}
                                onChange={(e) =>
                                  updateDraft((d) => {
                                    d.showcaseBlocks[bIdx].items[cIdx].linkPage = e.target
                                      .value as PageId;
                                    return d;
                                  })
                                }
                                className={inputBaseClass}
                              >
                                {availablePages.map((p) => (
                                  <option key={p.value} value={p.value}>
                                    {p.label}
                                  </option>
                                ))}
                              </select>
                            </FieldWrapper>
                          )}

                          {card.linkType === 'section' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <FieldWrapper label="Página">
                                <select
                                  value={card.linkPage}
                                  onChange={(e) => {
                                    const nextPg = e.target.value as PageId;
                                    updateDraft((d) => {
                                      d.showcaseBlocks[bIdx].items[cIdx].linkPage = nextPg;
                                      d.showcaseBlocks[bIdx].items[cIdx].linkSectionId =
                                        BUILTIN_SECTIONS_MAP[nextPg]?.[0]?.id || 'contact';
                                      return d;
                                    });
                                  }}
                                  className={inputBaseClass}
                                >
                                  {availablePages.map((p) => (
                                    <option key={p.value} value={p.value}>
                                      {p.label}
                                    </option>
                                  ))}
                                </select>
                              </FieldWrapper>

                              <FieldWrapper label="Sección">
                                <select
                                  value={card.linkSectionId}
                                  onChange={(e) =>
                                    updateDraft((d) => {
                                      d.showcaseBlocks[bIdx].items[cIdx].linkSectionId =
                                        e.target.value;
                                      return d;
                                    })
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
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
};
