import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FilePlus2,
  Globe,
  LayoutGrid,
  Menu as MenuIcon,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  BuiltInPageId,
  CustomPageConfig,
  HomeSectionKey,
  Language,
  PageId,
  SiteConfig,
} from '../../types';
import { FieldWrapper, ImageField, inputBaseClass } from './AdminHelpers';

interface PagesManagerProps {
  draft: SiteConfig;
  editLang: Language;
  adminToken: string;
  updateDraft: (updater: (next: SiteConfig) => SiteConfig) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
  onPreviewPage: (page: PageId) => void;
}

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'uploads',
  'home',
  'token',
  'utility',
  'games',
  'exchange',
]);

const HOME_SECTIONS: Array<{ key: HomeSectionKey; title: string; desc: string }> = [
  {
    key: 'hero',
    title: 'Portada Principal (Hero)',
    desc: 'Título principal, subtítulo, descripción, icono de Blessing y botones principales.',
  },
  {
    key: 'features',
    title: 'Pilares del Ecosistema (Features)',
    desc: 'Tarjetas de Impacto Social, Entretenimiento, Comunidad y Economía Social.',
  },
  {
    key: 'dapps',
    title: 'Aplicaciones Descentralizadas (DApps)',
    desc: 'Sección de Blessing Staking y Blessing Market Prediction.',
  },
  {
    key: 'commerce',
    title: 'Comercio / Exchange',
    desc: 'Bloque inferior con acceso directo y vista previa de Blessing Exchange.',
  },
];

const BUILTIN_PAGE_LIST: Array<{ id: BuiltInPageId; label: string; route: string }> = [
  { id: 'home', label: 'Inicio', route: '/' },
  { id: 'token', label: 'Token Bles', route: '/token' },
  { id: 'utility', label: 'Utilidad', route: '/utility' },
  { id: 'games', label: 'Juegos', route: '/games' },
  { id: 'exchange', label: 'Blessing Exchange', route: '/exchange' },
];

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

export const PagesManager: React.FC<PagesManagerProps> = ({
  draft,
  editLang,
  adminToken,
  updateDraft,
  onNotify,
  onPreviewPage,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [slugDrafts, setSlugDrafts] = useState<Record<string, string>>({});

  const isCustomEnabled = (pg: CustomPageConfig): boolean => pg.enabled !== false;
  const isCustomInMainPages = (pg: CustomPageConfig): boolean =>
    pg.inMainPages ?? pg.showInMenu;

  const activeBuiltInCount = BUILTIN_PAGE_LIST.filter((pg) => {
    const meta = draft.builtInPagesMeta?.[pg.id];
    return meta ? !meta.deleted && meta.enabled : true;
  }).length;
  const activeCustomCount = draft.customPages.filter(isCustomEnabled).length;
  const totalActivePages = activeBuiltInCount + activeCustomCount;

  const activeBuiltInPages = BUILTIN_PAGE_LIST.filter(
    (pg) => !draft.builtInPagesMeta?.[pg.id]?.deleted
  );
  const deletedBuiltInPages = BUILTIN_PAGE_LIST.filter(
    (pg) => Boolean(draft.builtInPagesMeta?.[pg.id]?.deleted)
  );
  const mainCustomPages = draft.customPages.filter(isCustomInMainPages);
  const nonMainCustomPages = draft.customPages.filter((pg) => !isCustomInMainPages(pg));

  const deleteBuiltInPage = (pgId: BuiltInPageId, label: string) => {
    const meta = draft.builtInPagesMeta?.[pgId];
    const countsAsActive = meta ? !meta.deleted && meta.enabled : true;
    if (countsAsActive && totalActivePages <= 1) {
      onNotify('error', 'Debe quedar al menos una página activa en el sitio.');
      setConfirmDeleteId(null);
      return;
    }
    updateDraft((d) => {
      d.builtInPagesMeta[pgId] = {
        enabled: false,
        showInMenu: false,
        deleted: true,
      };
      return d;
    });
    setConfirmDeleteId(null);
    onNotify('success', `Página "${label}" eliminada del sitio y del menú.`);
  };

  const restoreBuiltInPage = (pgId: BuiltInPageId, label: string) => {
    updateDraft((d) => {
      d.builtInPagesMeta[pgId] = {
        enabled: true,
        showInMenu: true,
        deleted: false,
      };
      return d;
    });
    onNotify('success', `Página "${label}" restaurada al sitio y al menú.`);
  };

  const createCustomPage = () => {
    const existingSlugs = new Set(draft.customPages.map((p) => p.slug));
    let n = draft.customPages.length + 1;
    let slug = `pagina-${n}`;
    while (existingSlugs.has(slug) || RESERVED_SLUGS.has(slug)) {
      n += 1;
      slug = `pagina-${n}`;
    }

    const newPage: CustomPageConfig = {
      id: `page-${Date.now()}`,
      slug,
      enabled: true,
      inMainPages: true,
      showInMenu: true,
      navLabel: { es: `Nueva Página ${n}`, en: `New Page ${n}` },
      title: { es: `Nueva Página ${n}`, en: `New Page ${n}` },
      subtitle: { es: 'Ecosistema Blessing', en: 'Blessing Ecosystem' },
      description: {
        es: 'Agrega aquí la introducción de esta página. Luego puedes añadirle tarjetas de Creado y Próximamente, secciones personalizadas y botones.',
        en: 'Add the introduction for this page here. You can then attach Live & Upcoming showcases, custom sections, and buttons.',
      },
      heroImage: '',
    };

    updateDraft((d) => {
      d.customPages.push(newPage);
      return d;
    });
    onNotify('success', `Página "/${slug}" creada y agregada a Páginas Principales y Menú de Navegación.`);
  };

  const setCustomInMainPages = (pageId: string, include: boolean, slug: string) => {
    updateDraft((d) => {
      const target = d.customPages.find((p) => p.id === pageId);
      if (!target) return d;
      target.inMainPages = include;
      target.showInMenu = include;
      if (include) {
        target.enabled = true;
      }
      return d;
    });
    onNotify(
      'success',
      include
        ? `Página "/${slug}" agregada a Páginas Principales y Menú de Navegación.`
        : `Página "/${slug}" quitada de Páginas Principales y Menú de Navegación.`
    );
  };

  const moveCustomPage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.customPages.length) return;
    updateDraft((d) => {
      const [removed] = d.customPages.splice(idx, 1);
      d.customPages.splice(target, 0, removed);
      return d;
    });
  };

  const deleteCustomPage = (page: CustomPageConfig) => {
    if (isCustomEnabled(page) && totalActivePages <= 1) {
      onNotify('error', 'Debe quedar al menos una página activa en el sitio.');
      return;
    }
    updateDraft((d) => {
      d.customPages = d.customPages.filter((p) => p.id !== page.id);
      d.customSections = d.customSections.filter((s) => s.page !== page.slug);
      d.showcaseBlocks = d.showcaseBlocks.filter((b) => b.page !== page.slug);
      return d;
    });
    onNotify('success', `Página "/${page.slug}" eliminada del sitio y del menú.`);
  };

  return (
    <div className="space-y-8">
      {/* 1. Home Page Built-in Sections Visibility */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">
              Secciones de la Página Principal (Activar / Quitar)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Activa o quita cualquier bloque de la página de Inicio sin perder tu contenido guardado.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {HOME_SECTIONS.map((sec) => {
            const visible = draft.homeSectionsVisibility?.[sec.key] !== false;
            return (
              <div
                key={sec.key}
                className={`rounded-xl border p-4 flex items-start justify-between gap-4 transition-colors ${
                  visible
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C]'
                    : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-slate-900/40 opacity-75'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {sec.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{sec.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.homeSectionsVisibility[sec.key] = !visible;
                      return d;
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    visible
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{visible ? 'Visible' : 'Quitada'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Built-in Pages & Menu Visibility */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <MenuIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">
              Páginas Principales y Menú de Navegación
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Controla qué páginas principales y páginas creadas aparecen en el menú de navegación, desactívalas, quítalas de principales o elimínalas.
            </p>
          </div>
        </div>

        {activeBuiltInPages.length === 0 && mainCustomPages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No hay páginas en Principales y Menú de Navegación. Puedes restaurar una página principal o agregar una de tus páginas creadas abajo.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {activeBuiltInPages.map((pg) => {
              const meta = draft.builtInPagesMeta?.[pg.id] || {
                enabled: true,
                showInMenu: true,
                deleted: false,
              };
              const navLabel = draft.locales[editLang].nav[pg.id] || pg.label;
              const isConfirming = confirmDeleteId === pg.id;

              return (
                <div
                  key={pg.id}
                  className="p-4 bg-slate-50/50 dark:bg-[#080E1C] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {navLabel}
                      </span>
                      <span className="font-mono-data text-[11px] px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {pg.route}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {meta.enabled
                        ? 'Página activa y accesible.'
                        : 'Página desactivada temporalmente.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!meta.enabled}
                      onClick={() =>
                        updateDraft((d) => {
                          d.builtInPagesMeta[pg.id].showInMenu = !meta.showInMenu;
                          return d;
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap ${
                        meta.showInMenu && meta.enabled
                          ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <MenuIcon className="w-3.5 h-3.5" />
                      <span>{meta.showInMenu ? 'En el Menú' : 'Oculta del Menú'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (meta.enabled && totalActivePages <= 1) {
                          onNotify('error', 'Debe quedar al menos una página activa en el sitio.');
                          return;
                        }
                        updateDraft((d) => {
                          const nextEnabled = !meta.enabled;
                          d.builtInPagesMeta[pg.id].enabled = nextEnabled;
                          if (!nextEnabled) {
                            d.builtInPagesMeta[pg.id].showInMenu = false;
                          }
                          return d;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        meta.enabled
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {meta.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{meta.enabled ? 'Activa' : 'Oculta'}</span>
                    </button>

                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => deleteBuiltInPage(pg.id, navLabel)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer whitespace-nowrap"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(pg.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {mainCustomPages.map((pg) => {
              const enabled = isCustomEnabled(pg);
              const navLabel =
                pg.navLabel[editLang] || pg.navLabel.es || pg.title[editLang] || pg.slug;

              return (
                <div
                  key={pg.id}
                  className="p-4 bg-slate-50/50 dark:bg-[#080E1C] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {navLabel}
                      </span>
                      <span className="font-mono-data text-[11px] px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        /{pg.slug}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                        Creada
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {enabled
                        ? 'Página activa y accesible desde su enlace.'
                        : 'Página desactivada temporalmente.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() =>
                        updateDraft((d) => {
                          const target = d.customPages.find((p) => p.id === pg.id);
                          if (target) {
                            target.showInMenu = !pg.showInMenu;
                          }
                          return d;
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap ${
                        pg.showInMenu && enabled
                          ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <MenuIcon className="w-3.5 h-3.5" />
                      <span>{pg.showInMenu ? 'En el Menú' : 'Oculta del Menú'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (enabled && totalActivePages <= 1) {
                          onNotify('error', 'Debe quedar al menos una página activa en el sitio.');
                          return;
                        }
                        updateDraft((d) => {
                          const target = d.customPages.find((p) => p.id === pg.id);
                          if (target) {
                            const nextEnabled = !enabled;
                            target.enabled = nextEnabled;
                            if (!nextEnabled) {
                              target.showInMenu = false;
                            }
                          }
                          return d;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        enabled
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{enabled ? 'Activa' : 'Oculta'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPreviewPage(pg.slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Ver</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCustomInMainPages(pg.id, false, pg.slug)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer whitespace-nowrap"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Quitar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {nonMainCustomPages.length > 0 && (
          <div className="rounded-xl border border-dashed border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Páginas creadas disponibles para poner en Páginas Principales y Menú ({nonMainCustomPages.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {nonMainCustomPages.map((pg) => {
                const label =
                  pg.navLabel[editLang] || pg.navLabel.es || pg.title[editLang] || pg.slug;
                return (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => setCustomInMainPages(pg.id, true, pg.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-400/60 dark:border-blue-700 bg-white dark:bg-slate-900 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      Poner {label} (/{pg.slug})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {deletedBuiltInPages.length > 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#080E1C]/60 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Páginas principales eliminadas ({deletedBuiltInPages.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {deletedBuiltInPages.map((pg) => {
                const label = draft.locales[editLang].nav[pg.id] || pg.label;
                return (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => restoreBuiltInPage(pg.id, label)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restaurar {label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. Create & Manage Custom Pages */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FilePlus2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">
                Páginas Personalizadas ({draft.customPages.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Crea nuevas páginas con su propia ruta URL, agrégalas al menú superior y añádeles tarjetas de Creado y Próximamente, secciones o botones.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={createCustomPage}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Nueva Página</span>
          </button>
        </div>

        {draft.customPages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Todavía no has creado páginas personalizadas.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Por ejemplo, puedes crear páginas para Hoja de Ruta (/roadmap), Comunidad, NFTs o Anuncios y colocarlas directamente en el menú.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {draft.customPages.map((pg, idx) => (
              <div
                key={pg.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="font-mono-data text-xs font-semibold text-slate-700 dark:text-slate-200">
                      /{pg.slug}
                    </span>
                    {isCustomInMainPages(pg) && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                        En Principales y Menú
                      </span>
                    )}
                    {pg.showInMenu && isCustomEnabled(pg) && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-600/15 text-blue-700 dark:text-blue-300">
                        Visible en Menú
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomInMainPages(pg.id, !isCustomInMainPages(pg), pg.slug)
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isCustomInMainPages(pg)
                          ? 'border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                          : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <MenuIcon className="w-3.5 h-3.5" />
                      <span>
                        {isCustomInMainPages(pg)
                          ? 'Quitar de Principales y Menú'
                          : 'Poner en Principales y Menú'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewPage(pg.slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver Página</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCustomPage(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      aria-label="Subir en el menú"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCustomPage(idx, 1)}
                      disabled={idx === draft.customPages.length - 1}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      aria-label="Bajar en el menú"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomPage(pg)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FieldWrapper
                    label="Ruta URL (slug)"
                    hint="Solo letras, números y guiones"
                  >
                    <input
                      type="text"
                      value={slugDrafts[pg.id] ?? pg.slug}
                      onChange={(e) => {
                        const rawTyped = e.target.value
                          .toLowerCase()
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .replace(/[^a-z0-9-]+/g, '-')
                          .replace(/-{2,}/g, '-')
                          .slice(0, 48);

                        setSlugDrafts((prev) => ({ ...prev, [pg.id]: rawTyped }));

                        const clean = sanitizeSlug(rawTyped);
                        if (!clean || RESERVED_SLUGS.has(clean)) {
                          return;
                        }
                        const duplicate = draft.customPages.some(
                          (other) => other.id !== pg.id && other.slug === clean
                        );
                        if (duplicate) {
                          onNotify('error', `La ruta "/${clean}" ya está en uso por otra página.`);
                          return;
                        }
                        const oldSlug = pg.slug;
                        if (clean === oldSlug) return;
                        updateDraft((d) => {
                          d.customPages[idx].slug = clean;
                          // Keep sections, showcases, and buttons linked to this page in sync
                          d.customSections.forEach((s) => {
                            if (s.page === oldSlug) s.page = clean;
                          });
                          d.showcaseBlocks.forEach((b) => {
                            if (b.page === oldSlug) b.page = clean;
                          });
                          d.extraButtons.forEach((b) => {
                            if (b.displayPage === oldSlug) b.displayPage = clean;
                            if (b.targetPage === oldSlug) b.targetPage = clean;
                          });
                          d.heroButtons.forEach((b) => {
                            if (b.targetPage === oldSlug) b.targetPage = clean;
                          });
                          return d;
                        });
                      }}
                      onBlur={() => {
                        const raw = slugDrafts[pg.id];
                        if (raw !== undefined) {
                          const clean = sanitizeSlug(raw);
                          if (RESERVED_SLUGS.has(clean)) {
                            onNotify('error', `La ruta "/${clean}" está reservada por el sistema.`);
                          }
                        }
                        setSlugDrafts((prev) => {
                          const next = { ...prev };
                          delete next[pg.id];
                          return next;
                        });
                      }}
                      className={`${inputBaseClass} font-mono-data`}
                    />
                  </FieldWrapper>

                  <FieldWrapper label={`Nombre en Menú (${editLang.toUpperCase()})`}>
                    <input
                      type="text"
                      value={pg.navLabel[editLang]}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.customPages[idx].navLabel[editLang] = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <FieldWrapper label="Páginas Principales y Menú">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomInMainPages(pg.id, !isCustomInMainPages(pg), pg.slug)
                      }
                      className={`w-full h-[42px] px-3.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isCustomInMainPages(pg)
                          ? 'border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090F1E] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <MenuIcon className="w-3.5 h-3.5" />
                      <span>
                        {isCustomInMainPages(pg)
                          ? 'En Principales y Menú'
                          : 'Fuera de Principales y Menú'}
                      </span>
                    </button>
                  </FieldWrapper>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label={`Título de la Página (${editLang.toUpperCase()})`}>
                    <input
                      type="text"
                      value={pg.title[editLang]}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.customPages[idx].title[editLang] = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <FieldWrapper label={`Subtítulo (${editLang.toUpperCase()})`}>
                    <input
                      type="text"
                      value={pg.subtitle[editLang]}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.customPages[idx].subtitle[editLang] = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>

                <FieldWrapper label={`Descripción Principal (${editLang.toUpperCase()})`}>
                  <textarea
                    rows={3}
                    value={pg.description[editLang]}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.customPages[idx].description[editLang] = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>

                <ImageField
                  label="Imagen de Portada de la Página (Opcional)"
                  value={pg.heroImage}
                  defaultValue=""
                  fallbackAssetKey="asset:utility"
                  adminToken={adminToken}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.customPages[idx].heroImage = url;
                      return d;
                    })
                  }
                  onError={(msg) => onNotify('error', msg)}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
