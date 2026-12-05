import React, { useEffect, useRef, useState } from 'react';
import {
  AccentPreset,
  CustomSection,
  DappItem,
  FeatureIconKey,
  FeatureItem,
  GameItem,
  Language,
  PageId,
  SiteConfig,
  SocialItem,
  ThemeMode,
  TokenomicsItem,
  WalletItem,
} from '../../types';
import { ACCENT_PRESETS, DEFAULT_SITE_CONFIG, mergeSiteConfig } from '../../constants';
import {
  Palette,
  Image as ImageIcon,
  Layout,
  Grid,
  Cpu,
  Coins,
  Wallet,
  Gamepad2,
  ArrowRightLeft,
  PlusSquare,
  Share2,
  Shield,
  Save,
  Eye,
  LogOut,
  Plus,
  Trash2,
  Sun,
  Moon,
  Check,
  AlertCircle,
  Download,
  Upload,
  RotateCcw,
  Lock,
  KeyRound,
  Loader2,
  MousePointerClick,
  Send,
  FilePlus2,
  Sparkles,
} from 'lucide-react';
import { FieldWrapper, ImageField, SliderField, inputBaseClass } from './AdminHelpers';
import { ButtonListEditor, ButtonStyleControls } from './ButtonBuilder';
import { PagesManager } from './PagesManager';
import { ShowcaseEditor } from './ShowcaseEditor';

type AdminTab =
  | 'design'
  | 'pages'
  | 'showcase'
  | 'images'
  | 'hero'
  | 'buttons'
  | 'features'
  | 'dapps'
  | 'token'
  | 'utility'
  | 'games'
  | 'exchange'
  | 'custom'
  | 'contact'
  | 'security';

interface AdminPanelProps {
  config: SiteConfig;
  onConfigSaved: (nextConfig: SiteConfig) => void;
  onPreviewDraft: (draft: SiteConfig) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  onExitAdmin: (page?: PageId) => void;
}

const FEATURE_ICON_OPTIONS: Array<{ value: FeatureIconKey; label: string }> = [
  { value: 'heart', label: 'Corazón (Social)' },
  { value: 'gamepad', label: 'Control (Juegos)' },
  { value: 'users', label: 'Comunidad' },
  { value: 'globe', label: 'Globo (Economía)' },
  { value: 'shield', label: 'Escudo (Seguridad)' },
  { value: 'zap', label: 'Rayo (Velocidad)' },
  { value: 'layers', label: 'Capas (Blockchain)' },
  { value: 'coins', label: 'Monedas (Token)' },
  { value: 'cpu', label: 'Nodo / Tecnología' },
  { value: 'lock', label: 'Candado (Privacidad)' },
];

const TOKENOMICS_COLOR_OPTIONS: Array<{ value: TokenomicsItem['color']; label: string }> = [
  { value: 'blue', label: 'Azul Zafiro' },
  { value: 'cyan', label: 'Cian' },
  { value: 'indigo', label: 'Índigo' },
  { value: 'emerald', label: 'Esmeralda' },
  { value: 'amber', label: 'Ámbar' },
  { value: 'rose', label: 'Rosa' },
];

const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  onConfigSaved,
  onPreviewDraft,
  theme,
  toggleTheme,
  adminToken,
  setAdminToken,
  onExitAdmin,
}) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);

  // Auth form states
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Editor states
  const [draft, setDraft] = useState<SiteConfig>(() => structuredClone(config));
  const [activeTab, setActiveTab] = useState<AdminTab>('design');
  const [editLang, setEditLang] = useState<Language>('es');
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Password change states
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [newPwConfirm, setNewPwConfirm] = useState('');

  const lastPreviewedRef = useRef<SiteConfig | null>(null);
  const onPreviewDraftRef = useRef(onPreviewDraft);
  onPreviewDraftRef.current = onPreviewDraft;
  const localEditTickRef = useRef<number>(0);
  const [localEditTick, setLocalEditTick] = useState(0);

  useEffect(() => {
    // Skip re-cloning when `config` updated directly from our own live preview
    if (config === lastPreviewedRef.current) {
      return;
    }
    setDraft(structuredClone(config));
  }, [config]);

  useEffect(() => {
    if (localEditTick === 0) return;
    lastPreviewedRef.current = draft;
    onPreviewDraftRef.current(draft);
  }, [draft, localEditTick]);

  useEffect(() => {
    let mounted = true;
    const checkStatus = async () => {
      setAuthLoading(true);
      try {
        const headers: Record<string, string> = {};
        if (adminToken) {
          headers.Authorization = `Bearer ${adminToken}`;
        }
        const res = await fetch('/api/admin/status', { headers, cache: 'no-store' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          throw new Error('NO_BACKEND');
        }
        const data = await res.json();
        if (!mounted) return;
        setNeedsSetup(Boolean(data.needsSetup));
        setEnvManaged(Boolean(data.envManaged));
        if (!data.authenticated && adminToken) {
          setAdminToken(null);
        }
      } catch {
        if (mounted) {
          setAuthError(
            'El servidor backend de administración (/api) no está activo en este hosting. Para editar y guardar en vivo usa Node (npm start) o edita en tu PC y sube los archivos actualizados a GitHub.'
          );
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };
    checkStatus();
    return () => {
      mounted = false;
    };
  }, [adminToken, setAdminToken]);

  const notify = (type: 'success' | 'error', message: string) => {
    setStatusBanner({ type, message });
    setTimeout(() => setStatusBanner(null), 5000);
  };

  const updateDraft = (updater: (prev: SiteConfig) => SiteConfig) => {
    setDraft((prev) => updater(structuredClone(prev)));
    localEditTickRef.current += 1;
    setLocalEditTick(localEditTickRef.current);
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 8) {
      setAuthError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Las contraseñas no coinciden.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Error al configurar contraseña.');
      } else {
        setAdminToken(data.token);
        setNeedsSetup(false);
        setPasswordInput('');
        setConfirmPasswordInput('');
      }
    } catch {
      setAuthError('Error de conexión al guardar la contraseña.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Contraseña incorrecta.');
      } else {
        setAdminToken(data.token);
        setPasswordInput('');
      }
    } catch {
      setAuthError('Error de conexión con el servidor.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
  };

  const handleSaveConfig = async () => {
    if (!adminToken) return;
    setSaving(true);
    try {
      const res = await fetch('/api/site-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ config: draft }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        return;
      }
      if (!res.ok) {
        notify('error', data.error || 'Error al guardar cambios.');
      } else {
        const merged = mergeSiteConfig(data.config);
        lastPreviewedRef.current = merged;
        setDraft(merged);
        onConfigSaved(merged);
        notify(
          'success',
          'Cambios guardados en el servidor (data/site-config.json y public/site-config.json).'
        );
      }
    } catch {
      notify('error', 'Error de red al guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminToken) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/reset-config', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const fresh = structuredClone(DEFAULT_SITE_CONFIG);
        setDraft(fresh);
        onConfigSaved(fresh);
        notify('success', 'El sitio se restauró a su configuración original.');
      } else {
        notify('error', 'No se pudo restaurar la configuración.');
      }
    } catch {
      notify('error', 'Error de conexión al restaurar.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    if (newPw.length < 8) {
      notify('error', 'La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (newPw !== newPwConfirm) {
      notify('error', 'La confirmación de la nueva contraseña no coincide.');
      return;
    }
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'No se pudo cambiar la contraseña.');
      } else {
        setCurrentPw('');
        setNewPw('');
        setNewPwConfirm('');
        notify('success', 'Contraseña de administrador actualizada correctamente.');
      }
    } catch {
      notify('error', 'Error al actualizar la contraseña.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `site-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportConstantsTs = () => {
    const fileContent = [
      "import { AccentPreset, SiteConfig } from './types';",
      '',
      `export const ACCENT_PRESETS: Record<`,
      `  AccentPreset,`,
      `  { label: string; primary: string; hover: string; soft: string; lightText: string; darkText: string }`,
      `> = ${JSON.stringify(ACCENT_PRESETS, null, 2)};`,
      '',
      `export const DEFAULT_SITE_CONFIG: SiteConfig = ${JSON.stringify(draft, null, 2)};`,
      '',
      'export function mergeSiteConfig(incoming: Partial<SiteConfig> | null | undefined): SiteConfig {',
      "  if (!incoming || typeof incoming !== 'object') {",
      '    return structuredClone(DEFAULT_SITE_CONFIG);',
      '  }',
      '  const base = structuredClone(DEFAULT_SITE_CONFIG);',
      '  return {',
      '    ...base,',
      '    ...incoming,',
      '    branding: { ...base.branding, ...(incoming.branding || {}) },',
      '    typography: { ...base.typography, ...(incoming.typography || {}) },',
      '    theme: { ...base.theme, ...(incoming.theme || {}) },',
      '    images: { ...base.images, ...(incoming.images || {}) },',
      '    tokenInfo: { ...base.tokenInfo, ...(incoming.tokenInfo || {}) },',
      '    tokenomics: Array.isArray(incoming.tokenomics) ? incoming.tokenomics : base.tokenomics,',
      '    features: Array.isArray(incoming.features) ? incoming.features : base.features,',
      '    dapps: Array.isArray(incoming.dapps) ? incoming.dapps : base.dapps,',
      '    wallets: Array.isArray(incoming.wallets) ? incoming.wallets : base.wallets,',
      '    games: Array.isArray(incoming.games) ? incoming.games : base.games,',
      '    socials: Array.isArray(incoming.socials) ? incoming.socials : base.socials,',
      '    heroButtons: Array.isArray(incoming.heroButtons) ? incoming.heroButtons : base.heroButtons,',
      '    extraButtons: Array.isArray(incoming.extraButtons) ? incoming.extraButtons : base.extraButtons,',
      '    commerceButtonStyle: incoming.commerceButtonStyle',
      '      ? { ...base.commerceButtonStyle!, ...incoming.commerceButtonStyle }',
      '      : base.commerceButtonStyle,',
      '    exchangeButtonStyle: incoming.exchangeButtonStyle',
      '      ? { ...base.exchangeButtonStyle!, ...incoming.exchangeButtonStyle }',
      '      : base.exchangeButtonStyle,',
      '    homeSectionsVisibility: {',
      '      ...base.homeSectionsVisibility,',
      '      ...(incoming.homeSectionsVisibility || {}),',
      '    },',
      '    builtInPagesMeta: {',
      '      home: { ...base.builtInPagesMeta.home, ...(incoming.builtInPagesMeta?.home || {}) },',
      '      token: { ...base.builtInPagesMeta.token, ...(incoming.builtInPagesMeta?.token || {}) },',
      '      utility: { ...base.builtInPagesMeta.utility, ...(incoming.builtInPagesMeta?.utility || {}) },',
      '      games: { ...base.builtInPagesMeta.games, ...(incoming.builtInPagesMeta?.games || {}) },',
      '      exchange: { ...base.builtInPagesMeta.exchange, ...(incoming.builtInPagesMeta?.exchange || {}) },',
      '    },',
      '    customPages: Array.isArray(incoming.customPages) ? incoming.customPages : base.customPages,',
      '    showcaseBlocks: Array.isArray(incoming.showcaseBlocks) ? incoming.showcaseBlocks : base.showcaseBlocks,',
      '    customSections: Array.isArray(incoming.customSections) ? incoming.customSections : base.customSections,',
      '    locales: {',
      '      es: {',
      '        ...base.locales.es,',
      '        ...(incoming.locales?.es || {}),',
      '        nav: { ...base.locales.es.nav, ...(incoming.locales?.es?.nav || {}) },',
      '        hero: { ...base.locales.es.hero, ...(incoming.locales?.es?.hero || {}) },',
      '        featuresHeader: { ...base.locales.es.featuresHeader, ...(incoming.locales?.es?.featuresHeader || {}) },',
      '        dappsHeader: { ...base.locales.es.dappsHeader, ...(incoming.locales?.es?.dappsHeader || {}) },',
      '        tokenSection: { ...base.locales.es.tokenSection, ...(incoming.locales?.es?.tokenSection || {}) },',
      '        utilitySection: { ...base.locales.es.utilitySection, ...(incoming.locales?.es?.utilitySection || {}) },',
      '        gamesSection: { ...base.locales.es.gamesSection, ...(incoming.locales?.es?.gamesSection || {}) },',
      '        exchangeSection: { ...base.locales.es.exchangeSection, ...(incoming.locales?.es?.exchangeSection || {}) },',
      '        commerce: { ...base.locales.es.commerce, ...(incoming.locales?.es?.commerce || {}) },',
      '        contact: { ...base.locales.es.contact, ...(incoming.locales?.es?.contact || {}) },',
      '        footer: { ...base.locales.es.footer, ...(incoming.locales?.es?.footer || {}) },',
      '      },',
      '      en: {',
      '        ...base.locales.en,',
      '        ...(incoming.locales?.en || {}),',
      '        nav: { ...base.locales.en.nav, ...(incoming.locales?.en?.nav || {}) },',
      '        hero: { ...base.locales.en.hero, ...(incoming.locales?.en?.hero || {}) },',
      '        featuresHeader: { ...base.locales.en.featuresHeader, ...(incoming.locales?.en?.featuresHeader || {}) },',
      '        dappsHeader: { ...base.locales.en.dappsHeader, ...(incoming.locales?.en?.dappsHeader || {}) },',
      '        tokenSection: { ...base.locales.en.tokenSection, ...(incoming.locales?.en?.tokenSection || {}) },',
      '        utilitySection: { ...base.locales.en.utilitySection, ...(incoming.locales?.en?.utilitySection || {}) },',
      '        gamesSection: { ...base.locales.en.gamesSection, ...(incoming.locales?.en?.gamesSection || {}) },',
      '        exchangeSection: { ...base.locales.en.exchangeSection, ...(incoming.locales?.en?.exchangeSection || {}) },',
      '        commerce: { ...base.locales.en.commerce, ...(incoming.locales?.en?.commerce || {}) },',
      '        contact: { ...base.locales.en.contact, ...(incoming.locales?.en?.contact || {}) },',
      '        footer: { ...base.locales.en.footer, ...(incoming.locales?.en?.footer || {}) },',
      '      },',
      '    },',
      '  };',
      '}',
      '',
    ].join('\n');

    const blob = new Blob([fileContent], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'constants.ts';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const merged = mergeSiteConfig(parsed);
        setDraft(merged);
        onPreviewDraft(merged);
        notify('success', 'Respaldo importado en el editor. Presiona "Guardar Cambios" para publicar.');
      } catch {
        notify('error', 'El archivo JSON no tiene un formato válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Loading gate
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span>Verificando acceso de administrador...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated gate (Setup or Login)
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                {needsSetup ? <KeyRound className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  {needsSetup ? 'Configurar Administrador' : 'Panel de Administración'}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {draft.branding.name} · /admin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Cambiar tema"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {needsSetup
              ? 'Primera configuración de seguridad: crea la contraseña del administrador para proteger la edición de textos, tipografía, imágenes y secciones.'
              : 'Ingresa tu contraseña de administrador para editar textos, tamaños de letra, imágenes y secciones de toda la web.'}
          </p>

          {authError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form
            onSubmit={needsSetup ? handleSetupSubmit : handleLoginSubmit}
            className="space-y-4"
          >
            <FieldWrapper
              label={needsSetup ? 'Nueva Contraseña (mín. 8 caracteres)' : 'Contraseña'}
            >
              <input
                type="password"
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
                minLength={needsSetup ? 8 : 1}
                placeholder="••••••••"
                className={inputBaseClass}
              />
            </FieldWrapper>

            {needsSetup && (
              <FieldWrapper label="Confirmar Contraseña">
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className={inputBaseClass}
                />
              </FieldWrapper>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              {authBusy
                ? 'Procesando...'
                : needsSetup
                ? 'Crear Acceso Administrador'
                : 'Iniciar Sesión'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onExitAdmin('home')}
              className="text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-medium cursor-pointer"
            >
              ← Volver al sitio público
            </button>
            {envManaged && (
              <span className="text-slate-500 dark:text-slate-400">Clave por entorno</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'design', label: 'Diseño y Tipografía', icon: <Palette className="w-4 h-4" /> },
    { id: 'pages', label: 'Páginas y Secciones', icon: <FilePlus2 className="w-4 h-4" /> },
    { id: 'showcase', label: 'Creado y Próximamente', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'images', label: 'Imágenes y Medios', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'hero', label: 'Navegación y Hero', icon: <Layout className="w-4 h-4" /> },
    { id: 'buttons', label: 'Botones y Enlaces', icon: <MousePointerClick className="w-4 h-4" /> },
    { id: 'features', label: 'Pilares / Features', icon: <Grid className="w-4 h-4" /> },
    { id: 'dapps', label: 'DApps (Staking, Market)', icon: <Cpu className="w-4 h-4" /> },
    { id: 'token', label: 'Token y Tokenomics', icon: <Coins className="w-4 h-4" /> },
    { id: 'utility', label: 'Utilidad y Carteras', icon: <Wallet className="w-4 h-4" /> },
    { id: 'games', label: 'Juegos', icon: <Gamepad2 className="w-4 h-4" /> },
    { id: 'exchange', label: 'Exchange y Comercio', icon: <ArrowRightLeft className="w-4 h-4" /> },
    { id: 'custom', label: 'Secciones Nuevas', icon: <PlusSquare className="w-4 h-4" /> },
    { id: 'contact', label: 'Contacto y Footer', icon: <Share2 className="w-4 h-4" /> },
    { id: 'security', label: 'Cuenta y Respaldo', icon: <Shield className="w-4 h-4" /> },
  ];

  const activeTabInfo = tabs.find((t) => t.id === activeTab)!;
  const loc = draft.locales[editLang];
  const builtInPageOptions: Array<{ value: PageId; label: string; deleted?: boolean }> = [
    { value: 'home', label: `${loc.nav.home || 'Inicio'} (/)`, deleted: draft.builtInPagesMeta?.home?.deleted },
    { value: 'token', label: `${loc.nav.token || 'Token Bles'} (/token)`, deleted: draft.builtInPagesMeta?.token?.deleted },
    { value: 'utility', label: `${loc.nav.utility || 'Utilidad'} (/utility)`, deleted: draft.builtInPagesMeta?.utility?.deleted },
    { value: 'games', label: `${loc.nav.games || 'Juegos'} (/games)`, deleted: draft.builtInPagesMeta?.games?.deleted },
    { value: 'exchange', label: `${loc.nav.exchange || 'Blessing Exchange'} (/exchange)`, deleted: draft.builtInPagesMeta?.exchange?.deleted },
  ];
  const availablePages: Array<{ value: PageId; label: string }> = [
    ...builtInPageOptions.filter((p) => !p.deleted).map(({ value, label }) => ({ value, label })),
    ...(draft.customPages || []).map((p) => ({
      value: p.slug,
      label: `${p.navLabel[editLang] || p.navLabel.es || p.slug} (/${p.slug})`,
    })),
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A101F] flex flex-col">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="font-display font-bold text-base tracking-tight text-slate-950 dark:text-white truncate">
            {draft.branding.name} Admin
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Cambiar tema"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                  active
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex p-3 border-t border-slate-200 dark:border-slate-800 flex-col gap-2">
          <button
            type="button"
            onClick={() => onExitAdmin('home')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Ver Sitio en Vivo</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0A101F]/95 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Admin</span>
            <span className="text-slate-400 hidden sm:inline">/</span>
            <span className="font-display font-bold text-slate-950 dark:text-white truncate">
              {activeTabInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Edit Language Segmented Control */}
            <div className="flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {(['es', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setEditLang(l)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    editLang === l
                      ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onExitAdmin('home')}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ver</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveConfig}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
            </button>
          </div>
        </header>

        {/* Status Toast */}
        {statusBanner && (
          <div className="px-4 sm:px-8 pt-4">
            <div
              className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
                statusBanner.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              {statusBanner.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusBanner.message}</span>
            </div>
          </div>
        )}

        {/* Active Tab Content */}
        <div className="p-4 sm:p-8 max-w-5xl w-full space-y-8 pb-24">
          {/* TAB: PAGES & SECTIONS MANAGER */}
          {activeTab === 'pages' && (
            <PagesManager
              draft={draft}
              editLang={editLang}
              adminToken={adminToken}
              updateDraft={updateDraft}
              onNotify={notify}
              onPreviewPage={(slug) => onExitAdmin(slug)}
            />
          )}

          {/* TAB: LIVE & UPCOMING SHOWCASE CARDS */}
          {activeTab === 'showcase' && (
            <ShowcaseEditor
              draft={draft}
              editLang={editLang}
              adminToken={adminToken}
              availablePages={availablePages}
              customSections={draft.customSections}
              updateDraft={updateDraft}
              onNotify={notify}
            />
          )}

          {/* TAB 1: DESIGN & TYPOGRAPHY */}
          {activeTab === 'design' && (
            <div className="space-y-8">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
                <h2 className="font-display text-lg font-bold">Identidad y Tema Visual</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FieldWrapper label="Nombre de Marca (Header y Footer)">
                    <input
                      type="text"
                      value={draft.branding.name}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.branding.name = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <FieldWrapper label="Tema por Defecto para Visitantes">
                    <div className="grid grid-cols-2 gap-2">
                      {(['dark', 'light'] as ThemeMode[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.theme.defaultMode = m;
                              return d;
                            })
                          }
                          className={`py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                            draft.theme.defaultMode === m
                              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                              : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {m === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                          <span>{m === 'dark' ? 'Oscuro' : 'Claro'}</span>
                        </button>
                      ))}
                    </div>
                  </FieldWrapper>
                </div>

                <FieldWrapper label="Color de Acento Principal">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(Object.keys(ACCENT_PRESETS) as AccentPreset[]).map((presetKey) => {
                      const preset = ACCENT_PRESETS[presetKey];
                      const active = draft.theme.accent === presetKey;
                      return (
                        <button
                          key={presetKey}
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.theme.accent = presetKey;
                              return d;
                            })
                          }
                          className={`p-3 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800/80'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0"
                            style={{ backgroundColor: preset.primary }}
                          />
                          <span className="text-xs font-semibold truncate">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </FieldWrapper>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <SliderField
                    label="Opacidad de capa oscura (Tema Oscuro)"
                    value={draft.theme.darkOverlayOpacity}
                    min={30}
                    max={96}
                    unit="%"
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.theme.darkOverlayOpacity = v;
                        return d;
                      })
                    }
                  />
                  <SliderField
                    label="Opacidad de capa clara (Tema Claro)"
                    value={draft.theme.lightOverlayOpacity}
                    min={65}
                    max={98}
                    unit="%"
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.theme.lightOverlayOpacity = v;
                        return d;
                      })
                    }
                  />
                </div>

                <label className="flex items-center gap-3 text-sm cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={draft.theme.showBackgroundImage}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.theme.showBackgroundImage = e.target.checked;
                        return d;
                      })
                    }
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>Mostrar imagen de fondo en la página</span>
                </label>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold">Tamaños de Letra (Tipografía)</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Ajusta cada nivel tipográfico en píxeles. Los cambios se reflejan en todo el sitio.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        d.typography = { ...DEFAULT_SITE_CONFIG.typography };
                        return d;
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurar tamaños</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SliderField
                    label="Título Principal (Hero H1)"
                    value={draft.typography.heroTitlePx}
                    min={36}
                    max={96}
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.typography.heroTitlePx = v;
                        return d;
                      })
                    }
                  />
                  <SliderField
                    label="Subtítulo del Hero"
                    value={draft.typography.heroSubtitlePx}
                    min={14}
                    max={34}
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.typography.heroSubtitlePx = v;
                        return d;
                      })
                    }
                  />
                  <SliderField
                    label="Títulos de Secciones (H2)"
                    value={draft.typography.sectionTitlePx}
                    min={24}
                    max={60}
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.typography.sectionTitlePx = v;
                        return d;
                      })
                    }
                  />
                  <SliderField
                    label="Títulos de Tarjetas (H3)"
                    value={draft.typography.cardTitlePx}
                    min={16}
                    max={34}
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.typography.cardTitlePx = v;
                        return d;
                      })
                    }
                  />
                  <SliderField
                    label="Texto de Párrafos (Body)"
                    value={draft.typography.bodyPx}
                    min={13}
                    max={24}
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.typography.bodyPx = v;
                        return d;
                      })
                    }
                  />
                  <SliderField
                    label="Enlaces de Navegación"
                    value={draft.typography.navPx}
                    min={12}
                    max={22}
                    onChange={(v) =>
                      updateDraft((d) => {
                        d.typography.navPx = v;
                        return d;
                      })
                    }
                  />
                </div>

                {/* Live Typography Preview */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080E1C] p-6 space-y-3">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Vista previa tipográfica en tiempo real
                  </div>
                  <div
                    className="font-display font-bold text-slate-950 dark:text-white leading-tight"
                    style={{ fontSize: `${Math.min(draft.typography.heroTitlePx, 56)}px` }}
                  >
                    {loc.hero.title}
                  </div>
                  <div
                    className="font-medium text-blue-600 dark:text-blue-400"
                    style={{ fontSize: `${draft.typography.heroSubtitlePx}px` }}
                  >
                    {loc.hero.subtitle}
                  </div>
                  <p
                    className="text-slate-600 dark:text-slate-300"
                    style={{ fontSize: `${draft.typography.bodyPx}px` }}
                  >
                    {loc.hero.description}
                  </p>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: IMAGES & MEDIA */}
          {activeTab === 'images' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold">Gestor de Imágenes</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Sube archivos directamente desde tu dispositivo (se guardan directo en la carpeta <span className="font-mono-data">public/</span> para que funcionen en Vercel, GitHub o cualquier hosting) o pega una ruta como <span className="font-mono-data">/mi-imagen.png</span>.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {(
                  [
                    { key: 'background', label: 'Fondo Principal (fondominer / backdrop)', fallback: 'asset:backdrop' },
                    { key: 'heroLogo', label: 'Icono Principal del Hero y Pestaña del Navegador (Favicon)', fallback: 'asset:token' },
                    { key: 'tokenLogo', label: 'Logo del Token Bles (Solo Sección Token)', fallback: 'asset:token' },
                    { key: 'tuxaLogo', label: 'Imagen Red TuxaChain', fallback: 'asset:tuxa' },
                    { key: 'explorerLogo', label: 'Icono Explorador Blockchain (opcional)', fallback: undefined },
                    { key: 'utilityHero', label: 'Imagen Sección Utilidad', fallback: 'asset:utility' },
                    { key: 'walletWebLogo', label: 'Icono Bles Wallet Web (opcional)', fallback: undefined },
                    { key: 'walletAndroidLogo', label: 'Icono Bles Wallet Android (opcional)', fallback: undefined },
                    { key: 'gamesHero', label: 'Imagen Cabecera Juegos (opcional)', fallback: undefined },
                    { key: 'poolWinLogo', label: 'Imagen Bles Pool Win (opcional)', fallback: undefined },
                    { key: 'exchangeHero', label: 'Imagen Lateral Exchange', fallback: 'asset:exchange' },
                    { key: 'exchangePreview', label: 'Vista Previa Blessing Exchange (Inicio y Exchange)', fallback: 'asset:exchange' },
                  ] as const
                ).map((slot) => (
                  <ImageField
                    key={slot.key}
                    label={slot.label}
                    value={draft.images[slot.key]}
                    defaultValue={DEFAULT_SITE_CONFIG.images[slot.key]}
                    fallbackAssetKey={slot.fallback}
                    adminToken={adminToken}
                    onChange={(url) =>
                      updateDraft((d) => {
                        d.images[slot.key] = url;
                        return d;
                      })
                    }
                    onError={(msg) => notify('error', msg)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: NAV & HERO */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Menú de Navegación ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(
                    [
                      ['home', 'Inicio'],
                      ['token', 'Token Bles'],
                      ['utility', 'Utilidad'],
                      ['games', 'Juegos'],
                      ['exchange', 'Exchange'],
                    ] as const
                  ).map(([key, label]) => (
                    <FieldWrapper key={key} label={`Enlace: ${label}`}>
                      <input
                        type="text"
                        value={loc.nav[key]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.locales[editLang].nav[key] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Sección Hero ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título Principal">
                    <input
                      type="text"
                      value={loc.hero.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].hero.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.hero.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].hero.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>

                <FieldWrapper label="Descripción Principal">
                  <textarea
                    rows={4}
                    value={loc.hero.description}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.locales[editLang].hero.description = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>

                <div className="pt-2">
                  <ButtonListEditor
                    title="Botones del Hero (Inicio)"
                    subtitle="Coloca, sustituye o personaliza los botones visibles en la portada principal. Puedes elegir enlaces externos, pestañas, secciones o botones de Telegram y X."
                    buttons={draft.heroButtons}
                    editLang={editLang}
                    mode="hero"
                    telegramUrl={
                      draft.socials.find((s) => s.platform === 'telegram')?.url ||
                      'https://t.me/BlessingLightning/'
                    }
                    xUrl={
                      draft.socials.find((s) => s.platform === 'x')?.url ||
                      'https://x.com/Blessingbles05'
                    }
                    customSections={draft.customSections}
                    showcaseBlocks={draft.showcaseBlocks}
                    availablePages={availablePages}
                    onChange={(nextBtns) =>
                      updateDraft((d) => {
                        d.heroButtons = nextBtns;
                        return d;
                      })
                    }
                  />
                </div>
              </section>
            </div>
          )}

          {/* TAB 3B: BUTTONS & LINKS BUILDER */}
          {activeTab === 'buttons' && (
            <div className="space-y-6">
              <ButtonListEditor
                title="Botones del Hero (Página Principal)"
                subtitle="Agrega, sustituye, reordena o elimina botones de la portada. Elige entre 5 tipos de botón, 9 colores, 4 formas y destinos a URL, pestaña o sección."
                buttons={draft.heroButtons}
                editLang={editLang}
                mode="hero"
                telegramUrl={
                  draft.socials.find((s) => s.platform === 'telegram')?.url ||
                  'https://t.me/BlessingLightning/'
                }
                xUrl={
                  draft.socials.find((s) => s.platform === 'x')?.url ||
                  'https://x.com/Blessingbles05'
                }
                customSections={draft.customSections}
                showcaseBlocks={draft.showcaseBlocks}
                availablePages={availablePages}
                onChange={(nextBtns) =>
                  updateDraft((d) => {
                    d.heroButtons = nextBtns;
                    return d;
                  })
                }
              />

              <ButtonListEditor
                title="Botones en Otras Secciones y Pestañas"
                subtitle="Coloca nuevos botones (incluyendo Telegram y X) debajo de Pilares, debajo de DApps, debajo de Comercio o en la parte superior/inferior de cualquier pestaña."
                buttons={draft.extraButtons}
                editLang={editLang}
                mode="extra"
                telegramUrl={
                  draft.socials.find((s) => s.platform === 'telegram')?.url ||
                  'https://t.me/BlessingLightning/'
                }
                xUrl={
                  draft.socials.find((s) => s.platform === 'x')?.url ||
                  'https://x.com/Blessingbles05'
                }
                customSections={draft.customSections}
                showcaseBlocks={draft.showcaseBlocks}
                availablePages={availablePages}
                onChange={(nextBtns) =>
                  updateDraft((d) => {
                    d.extraButtons = nextBtns;
                    return d;
                  })
                }
              />

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Personalizar / Sustituir Estilo de Botones Fijos
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Cambia el tipo, color, forma e icono de los botones existentes de Comercio y Exchange.
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-semibold">Botón Comercio (Página Principal)</h3>
                  <ButtonStyleControls
                    style={
                      draft.commerceButtonStyle || {
                        variant: 'solid',
                        color: 'accent',
                        shape: 'rounded',
                        icon: 'external',
                      }
                    }
                    previewLabel={loc.commerce.ctaLabel}
                    onChange={(nextStyle) =>
                      updateDraft((d) => {
                        d.commerceButtonStyle = nextStyle;
                        return d;
                      })
                    }
                  />
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-semibold">Botón Página Blessing Exchange</h3>
                  <ButtonStyleControls
                    style={
                      draft.exchangeButtonStyle || {
                        variant: 'solid',
                        color: 'accent',
                        shape: 'rounded',
                        icon: 'external',
                      }
                    }
                    previewLabel={loc.exchangeSection.ctaButton}
                    onChange={(nextStyle) =>
                      updateDraft((d) => {
                        d.exchangeButtonStyle = nextStyle;
                        return d;
                      })
                    }
                  />
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: FEATURES */}
          {activeTab === 'features' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Encabezado de Pilares ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título de Sección">
                    <input
                      type="text"
                      value={loc.featuresHeader.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].featuresHeader.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo de Sección">
                    <input
                      type="text"
                      value={loc.featuresHeader.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].featuresHeader.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold">
                    Tarjetas de Características ({draft.features.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        const newFeat: FeatureItem = {
                          id: `feat-${Date.now()}`,
                          icon: 'shield',
                          title: { es: 'Nuevo Pilar', en: 'New Pillar' },
                          description: {
                            es: 'Describe el valor de esta característica en el ecosistema Blessing.',
                            en: 'Describe the value of this feature in the Blessing ecosystem.',
                          },
                        };
                        d.features.push(newFeat);
                        return d;
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Característica</span>
                  </button>
                </div>

                {draft.features.map((feat, idx) => (
                  <div
                    key={feat.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono-data text-xs font-semibold text-slate-500">
                        Pilar #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.features = d.features.filter((f) => f.id !== feat.id);
                            return d;
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <FieldWrapper label={`Título (${editLang.toUpperCase()})`}>
                          <input
                            type="text"
                            value={feat.title[editLang]}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.features[idx].title[editLang] = e.target.value;
                                return d;
                              })
                            }
                            className={inputBaseClass}
                          />
                        </FieldWrapper>
                      </div>
                      <FieldWrapper label="Icono">
                        <select
                          value={feat.icon}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.features[idx].icon = e.target.value as FeatureIconKey;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        >
                          {FEATURE_ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </FieldWrapper>
                    </div>
                    <FieldWrapper label={`Descripción (${editLang.toUpperCase()})`}>
                      <textarea
                        rows={3}
                        value={feat.description[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.features[idx].description[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* TAB 5: DAPPS */}
          {activeTab === 'dapps' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Encabezado de DApps ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título">
                    <input
                      type="text"
                      value={loc.dappsHeader.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].dappsHeader.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.dappsHeader.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].dappsHeader.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
              </section>

              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">
                  DApps Publicadas ({draft.dapps.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      const next: DappItem = {
                        id: `dapp-${Date.now()}`,
                        title: { es: 'Nueva DApp Blessing', en: 'New Blessing DApp' },
                        description: {
                          es: 'Descripción de la nueva aplicación descentralizada.',
                          en: 'Description of the new decentralized application.',
                        },
                        featuresTitle: { es: 'Características', en: 'Features' },
                        features: {
                          es: ['Característica principal 1'],
                          en: ['Key feature 1'],
                        },
                        ctaButton: { es: 'Abrir DApp', en: 'Open DApp' },
                        ctaUrl: 'https://',
                        visualType: 'image',
                        imageUrl: 'asset:utility',
                        accent: 'blue',
                      };
                      d.dapps.push(next);
                      return d;
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar DApp</span>
                </button>
              </div>

              {draft.dapps.map((dapp, idx) => (
                <div
                  key={dapp.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-xs font-semibold text-slate-500">
                      DApp #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.dapps = d.dapps.filter((item) => item.id !== dapp.id);
                          return d;
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWrapper label={`Título (${editLang.toUpperCase()})`}>
                      <input
                        type="text"
                        value={dapp.title[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.dapps[idx].title[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <FieldWrapper label="Tipo Visual">
                      <select
                        value={dapp.visualType}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.dapps[idx].visualType = e.target.value as DappItem['visualType'];
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      >
                        <option value="staking">Diagrama de Nodos Staking</option>
                        <option value="prediction">Gráfico Mercado Predictivo</option>
                        <option value="image">Imagen Personalizada</option>
                      </select>
                    </FieldWrapper>
                  </div>

                  <FieldWrapper label={`Descripción (${editLang.toUpperCase()})`}>
                    <textarea
                      rows={3}
                      value={dapp.description[editLang]}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.dapps[idx].description[editLang] = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWrapper label={`Texto Botón CTA (${editLang.toUpperCase()})`}>
                      <input
                        type="text"
                        value={dapp.ctaButton[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.dapps[idx].ctaButton[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <FieldWrapper label="Enlace URL de la DApp">
                      <input
                        type="url"
                        value={dapp.ctaUrl}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.dapps[idx].ctaUrl = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <ButtonStyleControls
                      style={
                        dapp.buttonStyle || {
                          variant: 'solid',
                          color: 'accent',
                          shape: 'rounded',
                          icon: 'external',
                        }
                      }
                      previewLabel={dapp.ctaButton[editLang] || dapp.ctaButton.es}
                      onChange={(nextStyle) =>
                        updateDraft((d) => {
                          d.dapps[idx].buttonStyle = nextStyle;
                          return d;
                        })
                      }
                    />
                  </div>

                  {dapp.visualType === 'image' && (
                    <ImageField
                      label="Imagen de la DApp"
                      value={dapp.imageUrl || ''}
                      defaultValue="asset:utility"
                      fallbackAssetKey="asset:utility"
                      adminToken={adminToken}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.dapps[idx].imageUrl = url;
                          return d;
                        })
                      }
                      onError={(msg) => notify('error', msg)}
                    />
                  )}

                  {/* Features List for DApp */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Puntos / Características ({editLang.toUpperCase()})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.dapps[idx].features[editLang].push('Nuevo punto');
                            return d;
                          })
                        }
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        + Agregar punto
                      </button>
                    </div>
                    {dapp.features[editLang].map((bullet, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={bullet}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.dapps[idx].features[editLang][bIdx] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.dapps[idx].features[editLang].splice(bIdx, 1);
                              return d;
                            })
                          }
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                          aria-label="Quitar punto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: TOKEN & TOKENOMICS */}
          {activeTab === 'token' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Textos de la Página Token ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título Principal">
                    <input
                      type="text"
                      value={loc.tokenSection.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].tokenSection.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.tokenSection.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].tokenSection.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Botón Agregar Token">
                    <input
                      type="text"
                      value={loc.tokenSection.addTokenBtn}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].tokenSection.addTokenBtn = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Botón Agregar Red">
                    <input
                      type="text"
                      value={loc.tokenSection.addNetworkBtn}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].tokenSection.addNetworkBtn = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">Especificaciones On-Chain y Red</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FieldWrapper label="Nombre">
                    <input
                      type="text"
                      value={draft.tokenInfo.name}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.name = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Símbolo">
                    <input
                      type="text"
                      value={draft.tokenInfo.symbol}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.symbol = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Tipo">
                    <input
                      type="text"
                      value={draft.tokenInfo.type}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.type = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Suministro Total">
                    <input
                      type="text"
                      value={draft.tokenInfo.supply}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.supply = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>

                <FieldWrapper label="Dirección de Contrato Inteligente">
                  <input
                    type="text"
                    value={draft.tokenInfo.contractAddress}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.tokenInfo.contractAddress = e.target.value;
                        return d;
                      })
                    }
                    className={`${inputBaseClass} font-mono-data`}
                  />
                </FieldWrapper>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="URL del Explorador del Token">
                    <input
                      type="url"
                      value={draft.tokenInfo.explorerUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.explorerUrl = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Nombre de la Red">
                    <input
                      type="text"
                      value={draft.tokenInfo.networkName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.networkName = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="RPC URL">
                    <input
                      type="url"
                      value={draft.tokenInfo.networkRpcUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.networkRpcUrl = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Chain ID (Hex)">
                    <input
                      type="text"
                      value={draft.tokenInfo.networkChainId}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.tokenInfo.networkChainId = e.target.value;
                          return d;
                        })
                      }
                      className={`${inputBaseClass} font-mono-data`}
                    />
                  </FieldWrapper>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">
                    Distribución Tokenomics ({draft.tokenomics.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        d.tokenomics.push({
                          id: `tok-${Date.now()}`,
                          percentage: 10,
                          color: 'cyan',
                          label: { es: 'Nueva Partida', en: 'New Allocation' },
                        });
                        return d;
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Partida</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.tokenomics.map((item, idx) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C]"
                    >
                      <div className="sm:col-span-2">
                        <FieldWrapper label="%">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={item.percentage}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.tokenomics[idx].percentage = Number(e.target.value) || 0;
                                return d;
                              })
                            }
                            className={`${inputBaseClass} font-mono-data`}
                          />
                        </FieldWrapper>
                      </div>
                      <div className="sm:col-span-6">
                        <FieldWrapper label={`Etiqueta (${editLang.toUpperCase()})`}>
                          <input
                            type="text"
                            value={item.label[editLang]}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.tokenomics[idx].label[editLang] = e.target.value;
                                return d;
                              })
                            }
                            className={inputBaseClass}
                          />
                        </FieldWrapper>
                      </div>
                      <div className="sm:col-span-3">
                        <FieldWrapper label="Color">
                          <select
                            value={item.color}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.tokenomics[idx].color = e.target.value as TokenomicsItem['color'];
                                return d;
                              })
                            }
                            className={inputBaseClass}
                          >
                            {TOKENOMICS_COLOR_OPTIONS.map((c) => (
                              <option key={c.value} value={c.value}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </FieldWrapper>
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.tokenomics = d.tokenomics.filter((t) => t.id !== item.id);
                              return d;
                            })
                          }
                          className="p-2.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                          aria-label="Eliminar partida"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 7: UTILITY & WALLETS */}
          {activeTab === 'utility' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Sección Utilidad ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título">
                    <input
                      type="text"
                      value={loc.utilitySection.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].utilitySection.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.utilitySection.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].utilitySection.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Párrafos Principales
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.locales[editLang].utilitySection.paragraphs.push('Nuevo párrafo de utilidad.');
                          return d;
                        })
                      }
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      + Agregar párrafo
                    </button>
                  </div>

                  {loc.utilitySection.paragraphs.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <textarea
                        rows={3}
                        value={p}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.locales[editLang].utilitySection.paragraphs[idx] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.locales[editLang].utilitySection.paragraphs.splice(idx, 1);
                            return d;
                          })
                        }
                        className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <FieldWrapper label="Párrafo Destacado">
                  <textarea
                    rows={2}
                    value={loc.utilitySection.highlightParagraph}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.locales[editLang].utilitySection.highlightParagraph = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>
              </section>

              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold">
                    Carteras y Herramientas ({draft.wallets.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        const next: WalletItem = {
                          id: `wallet-${Date.now()}`,
                          name: { es: 'Nueva Cartera', en: 'New Wallet' },
                          subtitle: { es: 'Descripción breve de la cartera.', en: 'Short wallet description.' },
                          url: 'https://',
                          image: '',
                          platform: 'web',
                        };
                        d.wallets.push(next);
                        return d;
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Cartera</span>
                  </button>
                </div>

                {draft.wallets.map((w, idx) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-xs font-semibold text-slate-500">
                        Cartera #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.wallets = d.wallets.filter((item) => item.id !== w.id);
                            return d;
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FieldWrapper label={`Nombre (${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={w.name[editLang]}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.wallets[idx].name[editLang] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                      <FieldWrapper label="Plataforma">
                        <select
                          value={w.platform}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.wallets[idx].platform = e.target.value as WalletItem['platform'];
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        >
                          <option value="web">Web</option>
                          <option value="android">Android</option>
                          <option value="ios">iOS</option>
                          <option value="desktop">Escritorio</option>
                        </select>
                      </FieldWrapper>
                      <FieldWrapper label="URL de Descarga / Acceso">
                        <input
                          type="url"
                          value={w.url}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.wallets[idx].url = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                    </div>
                    <FieldWrapper label={`Descripción (${editLang.toUpperCase()})`}>
                      <input
                        type="text"
                        value={w.subtitle[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.wallets[idx].subtitle[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <ImageField
                      label="Logo de la Cartera (opcional)"
                      value={w.image}
                      defaultValue=""
                      adminToken={adminToken}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.wallets[idx].image = url;
                          return d;
                        })
                      }
                      onError={(msg) => notify('error', msg)}
                    />
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* TAB 8: GAMES */}
          {activeTab === 'games' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Encabezado de Juegos ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título">
                    <input
                      type="text"
                      value={loc.gamesSection.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].gamesSection.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.gamesSection.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].gamesSection.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
                <FieldWrapper label="Texto Introductorio">
                  <textarea
                    rows={3}
                    value={loc.gamesSection.introText}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.locales[editLang].gamesSection.introText = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>
              </section>

              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">
                  Juegos Publicados ({draft.games.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      const next: GameItem = {
                        id: `game-${Date.now()}`,
                        title: { es: 'Nuevo Juego Bles', en: 'New Bles Game' },
                        description: {
                          es: 'Descripción del nuevo juego del ecosistema.',
                          en: 'Description of the new ecosystem game.',
                        },
                        points: {
                          es: ['Regla o beneficio 1'],
                          en: ['Rule or benefit 1'],
                        },
                        linkLabel: { es: 'Jugar Ahora', en: 'Play Now' },
                        url: 'https://',
                        image: '',
                      };
                      d.games.push(next);
                      return d;
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Juego</span>
                </button>
              </div>

              {draft.games.map((game, idx) => (
                <div
                  key={game.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-xs font-semibold text-slate-500">
                      Juego #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.games = d.games.filter((g) => g.id !== game.id);
                          return d;
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWrapper label={`Nombre del Juego (${editLang.toUpperCase()})`}>
                      <input
                        type="text"
                        value={game.title[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.games[idx].title[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <FieldWrapper label={`Texto del Botón (${editLang.toUpperCase()})`}>
                      <input
                        type="text"
                        value={game.linkLabel[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.games[idx].linkLabel[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                  </div>

                  <FieldWrapper label="URL del Juego">
                    <input
                      type="url"
                      value={game.url}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.games[idx].url = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <FieldWrapper label={`Descripción (${editLang.toUpperCase()})`}>
                    <textarea
                      rows={3}
                      value={game.description[editLang]}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.games[idx].description[editLang] = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>

                  <ImageField
                    label="Imagen del Juego (opcional)"
                    value={game.image}
                    defaultValue=""
                    adminToken={adminToken}
                    onChange={(url) =>
                      updateDraft((d) => {
                        d.games[idx].image = url;
                        return d;
                      })
                    }
                    onError={(msg) => notify('error', msg)}
                  />

                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Reglas / Puntos Clave ({editLang.toUpperCase()})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.games[idx].points[editLang].push('Nueva regla o detalle.');
                            return d;
                          })
                        }
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        + Agregar regla
                      </button>
                    </div>
                    {game.points[editLang].map((pt, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={pt}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.games[idx].points[editLang][pIdx] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.games[idx].points[editLang].splice(pIdx, 1);
                              return d;
                            })
                          }
                          className="p-2 text-rose-500 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 9: EXCHANGE & COMMERCE */}
          {activeTab === 'exchange' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Página Blessing Exchange ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título">
                    <input
                      type="text"
                      value={loc.exchangeSection.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].exchangeSection.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.exchangeSection.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].exchangeSection.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>

                <FieldWrapper label="Párrafo Principal">
                  <textarea
                    rows={2}
                    value={loc.exchangeSection.p1}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.locales[editLang].exchangeSection.p1 = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>
                <FieldWrapper label="Descripción de Trading">
                  <textarea
                    rows={3}
                    value={loc.exchangeSection.p2}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.locales[editLang].exchangeSection.p2 = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>
                <FieldWrapper label="Nota de Comisiones (Destacado)">
                  <textarea
                    rows={2}
                    value={loc.exchangeSection.p3}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.locales[editLang].exchangeSection.p3 = e.target.value;
                        return d;
                      })
                    }
                    className={inputBaseClass}
                  />
                </FieldWrapper>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FieldWrapper label="Etiqueta sobre Imagen">
                    <input
                      type="text"
                      value={loc.exchangeSection.imageLabel}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].exchangeSection.imageLabel = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Texto Botón CTA">
                    <input
                      type="text"
                      value={loc.exchangeSection.ctaButton}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].exchangeSection.ctaButton = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="URL del Exchange">
                    <input
                      type="url"
                      value={loc.exchangeSection.exchangeUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales.es.exchangeSection.exchangeUrl = e.target.value;
                          d.locales.en.exchangeSection.exchangeUrl = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Bloque Comercio en Inicio ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título">
                    <input
                      type="text"
                      value={loc.commerce.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].commerce.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo">
                    <input
                      type="text"
                      value={loc.commerce.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].commerce.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Botón CTA">
                    <input
                      type="text"
                      value={loc.commerce.ctaLabel}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].commerce.ctaLabel = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="URL de Comercio">
                    <input
                      type="url"
                      value={loc.commerce.exchangeUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales.es.commerce.exchangeUrl = e.target.value;
                          d.locales.en.commerce.exchangeUrl = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
              </section>
            </div>
          )}

          {/* TAB 10: CUSTOM SECTIONS BUILDER */}
          {activeTab === 'custom' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Secciones Personalizadas ({draft.customSections.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Agrega bloques nuevos en cualquier página siguiendo exactamente el formato visual del sitio.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      const next: CustomSection = {
                        id: `sec-${Date.now()}`,
                        page: 'home',
                        layout: 'cards',
                        title: { es: 'Nueva Sección del Ecosistema', en: 'New Ecosystem Section' },
                        subtitle: { es: 'Actualización Oficial', en: 'Official Update' },
                        body: {
                          es: 'Agrega anuncios, hoja de ruta, aliados o nuevos servicios de Blessing.',
                          en: 'Add announcements, roadmap milestones, partners, or new Blessing services.',
                        },
                        image: 'asset:utility',
                        ctaLabel: { es: 'Conocer más', en: 'Learn more' },
                        ctaUrl: '',
                        items: [
                          {
                            id: `item-${Date.now()}-1`,
                            title: { es: 'Fase 1', en: 'Phase 1' },
                            text: {
                              es: 'Descripción del primer elemento.',
                              en: 'Description of the first item.',
                            },
                          },
                        ],
                      };
                      d.customSections.push(next);
                      return d;
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar Nueva Sección</span>
                </button>
              </div>

              {draft.customSections.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Aún no hay secciones personalizadas.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Usa el botón "Agregar Nueva Sección" para añadir hoja de ruta, noticias, socios o bloques informativos en el estilo del proyecto.
                  </p>
                </div>
              ) : (
                draft.customSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-xs font-semibold text-slate-500">
                        Sección Personalizada #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.customSections = d.customSections.filter((s) => s.id !== sec.id);
                            return d;
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldWrapper label="Página donde se mostrará">
                        <select
                          value={sec.page}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.customSections[idx].page = e.target.value as PageId;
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
                      <FieldWrapper label="Formato Visual">
                        <select
                          value={sec.layout}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.customSections[idx].layout = e.target.value as CustomSection['layout'];
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        >
                          <option value="split">Bloque Dividido con Imagen</option>
                          <option value="cards">Grilla de Tarjetas Numeradas</option>
                          <option value="checklist">Lista Estructurada de Puntos</option>
                        </select>
                      </FieldWrapper>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldWrapper label={`Título (${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={sec.title[editLang]}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.customSections[idx].title[editLang] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                      <FieldWrapper label={`Subtítulo (${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={sec.subtitle[editLang]}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.customSections[idx].subtitle[editLang] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                    </div>

                    <FieldWrapper label={`Texto / Descripción (${editLang.toUpperCase()})`}>
                      <textarea
                        rows={3}
                        value={sec.body[editLang]}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.customSections[idx].body[editLang] = e.target.value;
                            return d;
                          })
                        }
                        className={inputBaseClass}
                      />
                    </FieldWrapper>

                    {sec.layout === 'split' && (
                      <ImageField
                        label="Imagen de la Sección"
                        value={sec.image}
                        defaultValue="asset:utility"
                        fallbackAssetKey="asset:utility"
                        adminToken={adminToken}
                        onChange={(url) =>
                          updateDraft((d) => {
                            d.customSections[idx].image = url;
                            return d;
                          })
                        }
                        onError={(msg) => notify('error', msg)}
                      />
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldWrapper label={`Texto de Botón CTA (opcional, ${editLang.toUpperCase()})`}>
                        <input
                          type="text"
                          value={sec.ctaLabel[editLang]}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.customSections[idx].ctaLabel[editLang] = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                      <FieldWrapper label="URL del Botón CTA (opcional)">
                        <input
                          type="url"
                          value={sec.ctaUrl}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.customSections[idx].ctaUrl = e.target.value;
                              return d;
                            })
                          }
                          placeholder="https://..."
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                    </div>

                    {/* Items inside custom section */}
                    <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Elementos / Tarjetas ({sec.items.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.customSections[idx].items.push({
                                id: `item-${Date.now()}`,
                                title: { es: 'Nuevo Elemento', en: 'New Item' },
                                text: { es: 'Detalle del elemento.', en: 'Item details.' },
                              });
                              return d;
                            })
                          }
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          + Agregar elemento
                        </button>
                      </div>

                      {sec.items.map((item, iIdx) => (
                        <div
                          key={item.id}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start p-3 rounded-xl bg-slate-50 dark:bg-[#080E1C] border border-slate-200 dark:border-slate-800"
                        >
                          <div className="sm:col-span-4">
                            <input
                              type="text"
                              value={item.title[editLang]}
                              placeholder="Título"
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.customSections[idx].items[iIdx].title[editLang] = e.target.value;
                                  return d;
                                })
                              }
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="sm:col-span-7">
                            <input
                              type="text"
                              value={item.text[editLang]}
                              placeholder="Descripción"
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.customSections[idx].items[iIdx].text[editLang] = e.target.value;
                                  return d;
                                })
                              }
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((d) => {
                                  d.customSections[idx].items.splice(iIdx, 1);
                                  return d;
                                })
                              }
                              className="p-2 text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 11: CONTACT & FOOTER */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Contacto y Pie de Página ({editLang.toUpperCase()})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldWrapper label="Título de Contacto">
                    <input
                      type="text"
                      value={loc.contact.title}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].contact.title = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Subtítulo de Contacto">
                    <input
                      type="text"
                      value={loc.contact.subtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].contact.subtitle = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Copyright">
                    <input
                      type="text"
                      value={loc.footer.copyright}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].footer.copyright = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                  <FieldWrapper label="Texto Política de Privacidad">
                    <input
                      type="text"
                      value={loc.footer.privacyLabel}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.locales[editLang].footer.privacyLabel = e.target.value;
                          return d;
                        })
                      }
                      className={inputBaseClass}
                    />
                  </FieldWrapper>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold">
                    Botones Sociales: Telegram, X y Redes ({draft.socials.length})
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.socials.push({
                            id: `social-tg-${Date.now()}`,
                            label: 'Telegram',
                            platform: 'telegram',
                            url: 'https://t.me/BlessingLightning/',
                          });
                          return d;
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#0088cc] hover:bg-[#0077b3] cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>+ Telegram</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.socials.push({
                            id: `social-x-${Date.now()}`,
                            label: 'X (Twitter)',
                            platform: 'x',
                            url: 'https://x.com/Blessingbles05',
                          });
                          return d;
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-neutral-900 dark:bg-white dark:text-neutral-950 hover:opacity-90 cursor-pointer"
                    >
                      <span>+ Botón X</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.socials.push({
                            id: `social-${Date.now()}`,
                            label: 'Nueva Red',
                            platform: 'globe',
                            url: 'https://',
                          });
                          return d;
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agregar Red</span>
                    </button>
                  </div>
                </div>

                {draft.socials.map((soc, idx) => (
                  <div
                    key={soc.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C]"
                  >
                    <div className="sm:col-span-3">
                      <FieldWrapper label="Nombre">
                        <input
                          type="text"
                          value={soc.label}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].label = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                    </div>
                    <div className="sm:col-span-3">
                      <FieldWrapper label="Icono">
                        <select
                          value={soc.platform}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].platform = e.target.value as SocialItem['platform'];
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        >
                          <option value="telegram">Telegram</option>
                          <option value="x">X (Twitter)</option>
                          <option value="discord">Discord</option>
                          <option value="github">GitHub</option>
                          <option value="youtube">YouTube</option>
                          <option value="globe">Sitio Web</option>
                        </select>
                      </FieldWrapper>
                    </div>
                    <div className="sm:col-span-5">
                      <FieldWrapper label="URL">
                        <input
                          type="url"
                          value={soc.url}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].url = e.target.value;
                              return d;
                            })
                          }
                          className={inputBaseClass}
                        />
                      </FieldWrapper>
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.socials = d.socials.filter((s) => s.id !== soc.id);
                            return d;
                          })
                        }
                        className="p-2.5 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* TAB 12: SECURITY & BACKUP */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {!envManaged && (
                <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold">Cambiar Contraseña de Administrador</h2>
                  <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                    <FieldWrapper label="Contraseña Actual">
                      <input
                        type="password"
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        required
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <FieldWrapper label="Nueva Contraseña (mín. 8 caracteres)">
                      <input
                        type="password"
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                        required
                        minLength={8}
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <FieldWrapper label="Confirmar Nueva Contraseña">
                      <input
                        type="password"
                        value={newPwConfirm}
                        onChange={(e) => setNewPwConfirm(e.target.value)}
                        required
                        minLength={8}
                        className={inputBaseClass}
                      />
                    </FieldWrapper>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                    >
                      Actualizar Contraseña
                    </button>
                  </form>
                </section>
              )}

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Publicar en GitHub, Respaldo y Restauración
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Al presionar "Guardar Cambios", el servidor guarda automáticamente en{' '}
                  <span className="font-mono-data">data/site-config.json</span> y{' '}
                  <span className="font-mono-data">public/site-config.json</span>, y todas las imágenes subidas se colocan directamente dentro de la carpeta{' '}
                  <span className="font-mono-data">public/</span>. Si subes archivos a GitHub o despliegas en Vercel, incluye la carpeta{' '}
                  <span className="font-mono-data">public/</span> completa para que todas tus imágenes y cambios se muestren correctamente.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar site-config.json</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportConstantsTs}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-blue-600/40 bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-600/20 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar constants.ts (para GitHub)</span>
                  </button>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Importar JSON</span>
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportJson}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-300 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Restaurar Valores Originales</span>
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
