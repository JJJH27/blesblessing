import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TokenSection from './components/TokenSection';
import UtilitySection from './components/UtilitySection';
import GamesSection from './components/GamesSection';
import ExchangeSection from './components/ExchangeSection';
import Features from './components/Features';
import Dapps from './components/Dapps';
import CommerceSection from './components/CommerceSection';
import ContactFooter from './components/ContactFooter';
import CustomSectionsRenderer from './components/CustomSectionsRenderer';
import ShowcaseSection from './components/ShowcaseSection';
import CustomPageView from './components/CustomPageView';
import ActionButton from './components/ActionButton';
import AdminPanel from './components/admin/AdminPanel';
import { ACCENT_PRESETS, DEFAULT_SITE_CONFIG, mergeSiteConfig } from './constants';
import { resolveImageUrl } from './src/defaultAssets';
import {
  BuiltInPageId,
  ButtonPlacement,
  CustomPageConfig,
  Language,
  PageId,
  SiteButtonConfig,
  SiteConfig,
  ThemeMode,
} from './types';

type RouteState = PageId | 'admin';

const BUILTIN_PAGES: BuiltInPageId[] = ['home', 'token', 'utility', 'games', 'exchange'];

function isBuiltInPageActive(cfg: SiteConfig, id: BuiltInPageId): boolean {
  const meta = cfg.builtInPagesMeta?.[id];
  if (!meta) return true;
  return !meta.deleted && meta.enabled;
}

function isCustomPageActive(page: CustomPageConfig): boolean {
  return page.enabled !== false && Boolean(page.slug.trim());
}

function getDefaultActivePage(cfg: SiteConfig): PageId {
  const firstBuiltIn = BUILTIN_PAGES.find((id) => isBuiltInPageActive(cfg, id));
  if (firstBuiltIn) return firstBuiltIn;
  const firstCustom = (cfg.customPages || []).find((p) => isCustomPageActive(p));
  if (firstCustom) return firstCustom.slug;
  return 'home';
}

function parseRouteFromPath(pathname: string, cfg: SiteConfig): RouteState {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
  if (clean === '' || clean === '/') return getDefaultActivePage(cfg);
  const slug = clean.slice(1);
  if (BUILTIN_PAGES.includes(slug as BuiltInPageId)) {
    const builtInId = slug as BuiltInPageId;
    if (isBuiltInPageActive(cfg, builtInId)) {
      return builtInId;
    }
    return getDefaultActivePage(cfg);
  }
  const customMatch = (cfg.customPages || []).find(
    (p) => p.slug.toLowerCase() === slug && isCustomPageActive(p)
  );
  if (customMatch) return customMatch.slug;
  return getDefaultActivePage(cfg);
}

function routeToPath(route: RouteState): string {
  return route === 'home' ? '/' : `/${route}`;
}

interface ExtraButtonStripProps {
  buttons: SiteButtonConfig[];
  lang: Language;
  onNavigateTarget: (page: PageId, sectionId?: string) => void;
  topPadding?: boolean;
}

const ExtraButtonStrip: React.FC<ExtraButtonStripProps> = ({
  buttons,
  lang,
  onNavigateTarget,
  topPadding = false,
}) => {
  if (!buttons.length) return null;
  return (
    <div
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
        topPadding ? 'pt-28 pb-4' : 'py-8'
      }`}
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        {buttons.map((btn) => (
          <ActionButton
            key={btn.id}
            button={btn}
            lang={lang}
            onNavigateTarget={onNavigateTarget}
          />
        ))}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [config, setConfig] = useState<SiteConfig>(() => structuredClone(DEFAULT_SITE_CONFIG));
  const [lang, setLang] = useState<Language>('es');
  const [route, setRoute] = useState<RouteState>(() =>
    parseRouteFromPath(window.location.pathname, DEFAULT_SITE_CONFIG)
  );
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('blessing_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access restrictions
    }
    return DEFAULT_SITE_CONFIG.theme.defaultMode;
  });
  const [userChoseTheme, setUserChoseTheme] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('blessing_theme');
      return saved === 'light' || saved === 'dark';
    } catch {
      return false;
    }
  });
  const userChoseThemeRef = useRef<boolean>(userChoseTheme);
  userChoseThemeRef.current = userChoseTheme;

  // Admin session token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Load persisted site config once on mount (API first, then static /site-config.json fallback)
  useEffect(() => {
    let active = true;

    const tryFetchJson = async (url: string): Promise<unknown> => {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return null;
        return await res.json();
      } catch {
        return null;
      }
    };

    const loadConfig = async () => {
      const apiData = (await tryFetchJson('/api/site-config')) as {
        config?: Partial<SiteConfig> | null;
      } | null;

      let rawConfig: Partial<SiteConfig> | null =
        apiData && apiData.config && typeof apiData.config === 'object'
          ? apiData.config
          : null;

      if (!rawConfig) {
        const staticData = (await tryFetchJson('/site-config.json')) as
          | Partial<SiteConfig>
          | null;
        if (staticData && typeof staticData === 'object' && !Array.isArray(staticData)) {
          rawConfig = staticData;
        }
      }

      if (!active || !rawConfig) return;
      const merged = mergeSiteConfig(rawConfig);
      setConfig(merged);
      setRoute(parseRouteFromPath(window.location.pathname, merged));
      if (!userChoseThemeRef.current) {
        setTheme(merged.theme.defaultMode);
      }
    };

    loadConfig();
    return () => {
      active = false;
    };
  }, []);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname, config));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [config]);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Sync browser tab/window favicon with the main Hero icon (config.images.heroLogo)
  useEffect(() => {
    const iconUrl = resolveImageUrl(config.images.heroLogo, 'asset:token');
    if (!iconUrl) return;

    const updateFavicon = (rel: string) => {
      let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.href = iconUrl;
    };

    updateFavicon('icon');
    updateFavicon('shortcut icon');
    updateFavicon('apple-touch-icon');
  }, [config.images.heroLogo]);

  // Sync dynamic typography & accent CSS variables on <html>
  useEffect(() => {
    const root = document.documentElement;
    const ty = config.typography;
    root.style.setProperty('--fs-hero-title', `${ty.heroTitlePx}px`);
    root.style.setProperty('--fs-hero-subtitle', `${ty.heroSubtitlePx}px`);
    root.style.setProperty('--fs-section-title', `${ty.sectionTitlePx}px`);
    root.style.setProperty('--fs-card-title', `${ty.cardTitlePx}px`);
    root.style.setProperty('--fs-body', `${ty.bodyPx}px`);
    root.style.setProperty('--fs-nav', `${ty.navPx}px`);

    const accent = ACCENT_PRESETS[config.theme.accent] || ACCENT_PRESETS.sapphire;
    root.style.setProperty('--accent-primary', accent.primary);
    root.style.setProperty('--accent-hover', accent.hover);
    root.style.setProperty('--accent-soft', accent.soft);
    root.style.setProperty(
      '--accent-text',
      theme === 'dark' ? accent.darkText : accent.lightText
    );
  }, [config.typography, config.theme.accent, theme]);

  const navigateTo = useCallback((nextRoute: RouteState) => {
    const nextPath = routeToPath(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
  }, []);

  const navigateToTarget = useCallback(
    (targetPage: PageId, sectionId?: string) => {
      navigateTo(targetPage);
      if (sectionId) {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [navigateTo]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      setUserChoseTheme(true);
      try {
        window.localStorage.setItem('blessing_theme', next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  if (route === 'admin') {
    return (
      <AdminPanel
        config={config}
        onConfigSaved={(saved) => setConfig(saved)}
        onPreviewDraft={(draft) => setConfig(draft)}
        theme={theme}
        toggleTheme={toggleTheme}
        adminToken={adminToken}
        setAdminToken={setAdminToken}
        onExitAdmin={(page = 'home') => navigateTo(page)}
      />
    );
  }

  const t = config.locales[lang];
  const bgUrl = resolveImageUrl(config.images.background, 'asset:backdrop');

  // Resolve active page (fallback to first remaining active page if a main or custom page was deleted)
  const fallbackPage = getDefaultActivePage(config);
  const isBuiltIn = BUILTIN_PAGES.includes(route as BuiltInPageId);
  const matchedCustomPage = config.customPages.find(
    (p) => p.slug.toLowerCase() === String(route).toLowerCase() && isCustomPageActive(p)
  );
  const currentPage: PageId = isBuiltIn
    ? isBuiltInPageActive(config, route as BuiltInPageId)
      ? route
      : fallbackPage
    : matchedCustomPage
    ? matchedCustomPage.slug
    : fallbackPage;

  const activeCustomPage =
    !BUILTIN_PAGES.includes(currentPage as BuiltInPageId)
      ? config.customPages.find(
          (p) =>
            p.slug.toLowerCase() === String(currentPage).toLowerCase() &&
            isCustomPageActive(p)
        )
      : undefined;

  const pageCustomSections = config.customSections.filter((s) => s.page === currentPage);
  const pageShowcaseBlocks = (config.showcaseBlocks || []).filter((b) => b.page === currentPage);

  // Compute dynamic navigation menu links from non-deleted built-in pages + active custom pages in menu
  const navLinks: Array<{ name: string; id: PageId }> = [
    ...BUILTIN_PAGES.filter((id) => {
      const meta = config.builtInPagesMeta?.[id];
      if (!meta) return true;
      return !meta.deleted && meta.enabled && meta.showInMenu;
    }).map((id) => ({
      id,
      name: t.nav[id],
    })),
    ...(config.customPages || [])
      .filter((p) => isCustomPageActive(p) && p.showInMenu)
      .map((p) => ({
        id: p.slug,
        name: p.navLabel[lang] || p.navLabel.es || p.title[lang] || p.title.es || p.slug,
      })),
  ];

  const getExtraButtons = (placement: ButtonPlacement) =>
    config.extraButtons.filter((b) => {
      if (b.placement !== placement) return false;
      if (placement === 'page-top' || placement === 'page-bottom') {
        return (b.displayPage || 'home') === currentPage;
      }
      return true;
    });

  const homeVis = config.homeSectionsVisibility || {
    hero: true,
    features: true,
    dapps: true,
    commerce: true,
  };

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white transition-colors duration-200">
      {/* Fixed Dual-Theme Backdrop with Measured Contrast Scrim */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        {config.theme.showBackgroundImage && bgUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.01]"
            style={{ backgroundImage: `url("${bgUrl}")` }}
          />
        )}
        {/* Adaptive Light/Dark Overlay for Guaranteed Text Readability */}
        <div
          className="absolute inset-0 transition-colors duration-200"
          style={{
            backgroundColor:
              theme === 'dark'
                ? `rgba(7, 11, 20, ${config.theme.darkOverlayOpacity / 100})`
                : `rgba(248, 250, 252, ${config.theme.lightOverlayOpacity / 100})`,
          }}
        />
        {/* Subtle Architectural Protocol Grid */}
        <div className="absolute inset-0 bg-protocol-grid pointer-events-none" />
      </div>

      {/* Subtle return-to-admin floating bar only if currently signed in as admin */}
      {adminToken && (
        <div className="fixed bottom-5 right-5 z-50">
          <button
            type="button"
            onClick={() => navigateTo('admin')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold shadow-lg border border-slate-700 dark:border-slate-200 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Volver al Panel Admin
          </button>
        </div>
      )}

      <Navbar
        brandName={config.branding.name}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        t={t.nav}
        navLinks={navLinks}
        currentPage={currentPage}
        onNavigate={(page) => navigateTo(page)}
      />

      <main>
        <ExtraButtonStrip
          buttons={getExtraButtons('page-top')}
          lang={lang}
          onNavigateTarget={navigateToTarget}
          topPadding
        />

        {currentPage === 'home' && (
          <>
            {homeVis.hero && (
              <Hero
                t={t.hero}
                brandName={config.branding.name}
                heroLogo={config.images.heroLogo}
                heroButtons={config.heroButtons}
                onNavigateTarget={navigateToTarget}
                lang={lang}
              />
            )}
            {homeVis.features && (
              <Features
                header={t.featuresHeader}
                features={config.features}
                lang={lang}
              />
            )}
            <ExtraButtonStrip
              buttons={getExtraButtons('home-after-features')}
              lang={lang}
              onNavigateTarget={navigateToTarget}
            />
            {homeVis.dapps && (
              <Dapps
                header={t.dappsHeader}
                dapps={config.dapps}
                lang={lang}
                tokenSymbol={config.tokenInfo.symbol}
              />
            )}
            <ExtraButtonStrip
              buttons={getExtraButtons('home-after-dapps')}
              lang={lang}
              onNavigateTarget={navigateToTarget}
            />
            <ShowcaseSection
              blocks={pageShowcaseBlocks}
              lang={lang}
              onNavigateTarget={navigateToTarget}
            />
            {homeVis.commerce && (
              <CommerceSection
                t={t.commerce}
                exchangePreview={config.images.exchangePreview}
                buttonStyle={config.commerceButtonStyle}
              />
            )}
            <ExtraButtonStrip
              buttons={getExtraButtons('home-after-commerce')}
              lang={lang}
              onNavigateTarget={navigateToTarget}
            />
          </>
        )}

        {currentPage === 'token' && (
          <TokenSection
            t={t.tokenSection}
            tokenInfo={config.tokenInfo}
            tokenomics={config.tokenomics}
            images={config.images}
            lang={lang}
          />
        )}

        {currentPage === 'utility' && (
          <UtilitySection
            t={t.utilitySection}
            wallets={config.wallets}
            images={config.images}
            lang={lang}
          />
        )}

        {currentPage === 'games' && (
          <GamesSection
            t={t.gamesSection}
            games={config.games}
            images={config.images}
            lang={lang}
            tokenSymbol={config.tokenInfo.symbol}
          />
        )}

        {currentPage === 'exchange' && (
          <ExchangeSection
            t={t.exchangeSection}
            images={config.images}
            buttonStyle={config.exchangeButtonStyle}
          />
        )}

        {activeCustomPage && (
          <CustomPageView page={activeCustomPage} lang={lang} />
        )}

        {currentPage !== 'home' && (
          <ShowcaseSection
            blocks={pageShowcaseBlocks}
            lang={lang}
            onNavigateTarget={navigateToTarget}
          />
        )}

        <CustomSectionsRenderer sections={pageCustomSections} lang={lang} />

        <ExtraButtonStrip
          buttons={getExtraButtons('page-bottom')}
          lang={lang}
          onNavigateTarget={navigateToTarget}
        />
      </main>

      <ContactFooter
        brandName={config.branding.name}
        tContact={t.contact}
        tFooter={t.footer}
        socials={config.socials}
        lang={lang}
      />
    </div>
  );
};

export default App;