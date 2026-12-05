export type Language = 'es' | 'en';
export type ThemeMode = 'dark' | 'light';
export type BuiltInPageId = 'home' | 'token' | 'utility' | 'games' | 'exchange';
export type PageId = string;
export type HomeSectionKey = 'hero' | 'features' | 'dapps' | 'commerce';
export type AccentPreset = 'sapphire' | 'emerald' | 'indigo' | 'amber';

export interface BuiltInPageMeta {
  enabled: boolean;
  showInMenu: boolean;
  deleted?: boolean;
}

export interface LocalizedText {
  es: string;
  en: string;
}

export interface TypographyConfig {
  heroTitlePx: number;
  heroSubtitlePx: number;
  sectionTitlePx: number;
  cardTitlePx: number;
  bodyPx: number;
  navPx: number;
}

export interface ThemeConfig {
  defaultMode: ThemeMode;
  accent: AccentPreset;
  showBackgroundImage: boolean;
  darkOverlayOpacity: number; // 30 - 95
  lightOverlayOpacity: number; // 65 - 98
}

export interface ImagesConfig {
  background: string;
  heroLogo: string;
  tokenLogo: string;
  tuxaLogo: string;
  explorerLogo: string;
  utilityHero: string;
  walletWebLogo: string;
  walletAndroidLogo: string;
  gamesHero: string;
  poolWinLogo: string;
  exchangeHero: string;
  exchangePreview: string;
}

export interface TokenInfoConfig {
  name: string;
  symbol: string;
  type: string;
  supply: string;
  contractAddress: string;
  explorerUrl: string;
  explorerApiBase: string;
  networkChainId: string;
  networkName: string;
  networkRpcUrl: string;
  networkExplorerUrl: string;
  networkCurrencySymbol: string;
}

export interface TokenomicsItem {
  id: string;
  percentage: number;
  color: 'blue' | 'cyan' | 'indigo' | 'emerald' | 'amber' | 'rose';
  label: LocalizedText;
}

export type FeatureIconKey =
  | 'heart'
  | 'gamepad'
  | 'users'
  | 'globe'
  | 'shield'
  | 'zap'
  | 'layers'
  | 'coins'
  | 'cpu'
  | 'lock';

export interface FeatureItem {
  id: string;
  icon: FeatureIconKey;
  title: LocalizedText;
  description: LocalizedText;
}

export type ButtonVariant = 'solid' | 'outline' | 'soft' | 'gradient' | 'ghost';
export type ButtonColor =
  | 'accent'
  | 'blue'
  | 'emerald'
  | 'indigo'
  | 'amber'
  | 'rose'
  | 'slate'
  | 'telegram'
  | 'x';
export type ButtonShape = 'rounded' | 'pill' | 'square' | 'soft-square';
export type ButtonIconKey =
  | 'none'
  | 'arrow-right'
  | 'external'
  | 'telegram'
  | 'x'
  | 'wallet'
  | 'globe'
  | 'gamepad'
  | 'layers'
  | 'exchange'
  | 'send';
export type ButtonTargetType = 'url' | 'page' | 'section';
export type ButtonPlacement =
  | 'hero'
  | 'home-after-features'
  | 'home-after-dapps'
  | 'home-after-commerce'
  | 'page-top'
  | 'page-bottom';

export interface ButtonStyleConfig {
  variant: ButtonVariant;
  color: ButtonColor;
  shape: ButtonShape;
  icon: ButtonIconKey;
}

export interface SiteButtonConfig extends ButtonStyleConfig {
  id: string;
  label: LocalizedText;
  targetType: ButtonTargetType;
  targetUrl: string;
  targetPage: PageId;
  targetSectionId: string;
  placement: ButtonPlacement;
  displayPage?: PageId;
}

export interface DappItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  featuresTitle: LocalizedText;
  features: {
    es: string[];
    en: string[];
  };
  ctaButton: LocalizedText;
  ctaUrl: string;
  buttonStyle?: ButtonStyleConfig;
  visualType: 'staking' | 'prediction' | 'image';
  imageUrl?: string;
  accent: 'blue' | 'indigo' | 'emerald' | 'amber';
}

export interface WalletItem {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  url: string;
  image: string;
  platform: 'web' | 'android' | 'ios' | 'desktop';
}

export interface GameItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  points: {
    es: string[];
    en: string[];
  };
  linkLabel: LocalizedText;
  url: string;
  image: string;
}

export interface SocialItem {
  id: string;
  label: string;
  platform: 'telegram' | 'x' | 'discord' | 'github' | 'youtube' | 'globe';
  url: string;
}

export interface CustomSectionCard {
  id: string;
  title: LocalizedText;
  text: LocalizedText;
}

export interface CustomSection {
  id: string;
  page: PageId;
  layout: 'split' | 'cards' | 'checklist';
  title: LocalizedText;
  subtitle: LocalizedText;
  body: LocalizedText;
  image: string;
  ctaLabel: LocalizedText;
  ctaUrl: string;
  buttonStyle?: ButtonStyleConfig;
  items: CustomSectionCard[];
}

export interface CustomPageConfig {
  id: string;
  slug: string;
  enabled?: boolean;
  inMainPages?: boolean;
  showInMenu: boolean;
  navLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  heroImage: string;
}

export type ShowcaseStatus = 'ready' | 'preparing' | 'coming_soon';

export type ShowcaseColor =
  | 'emerald'
  | 'blue'
  | 'indigo'
  | 'amber'
  | 'rose'
  | 'cyan'
  | 'violet'
  | 'slate'
  | 'custom';

export type ShowcaseCardShape =
  | 'classic'
  | 'chamfer'
  | 'hex-shield'
  | 'ticket'
  | 'capsule';

export interface ShowcaseCardItem {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  status: ShowcaseStatus;
  statusLabel: LocalizedText;
  image: string;
  color: ShowcaseColor;
  customHex: string;
  shape?: ShowcaseCardShape | 'inherit';
  countdownEnabled: boolean;
  countdownTarget: string;
  countdownLabel: LocalizedText;
  hasLink: boolean;
  linkType: ButtonTargetType;
  linkUrl: string;
  linkPage: PageId;
  linkSectionId: string;
  linkLabel: LocalizedText;
}

export interface ShowcaseBlock {
  id: string;
  page: PageId;
  title: LocalizedText;
  subtitle: LocalizedText;
  accentColor: ShowcaseColor;
  cardWidthPx?: number;
  defaultShape?: ShowcaseCardShape;
  showFilters: boolean;
  items: ShowcaseCardItem[];
}

export interface LocaleCopy {
  nav: {
    home: string;
    token: string;
    utility: string;
    games: string;
    exchange: string;
  };
  hero: {
    title: string;
    subtitle: string;
    description: string;
    cta: string;
    secondaryCta: string;
  };
  featuresHeader: {
    title: string;
    subtitle: string;
  };
  dappsHeader: {
    title: string;
    subtitle: string;
  };
  tokenSection: {
    title: string;
    subtitle: string;
    propsTitle: string;
    propName: string;
    propSymbol: string;
    propType: string;
    propSupply: string;
    propContract: string;
    explorerText: string;
    tokenomicsTitle: string;
    addNetworkBtn: string;
    addTokenBtn: string;
    holdersLabel: string;
    transfersLabel: string;
  };
  utilitySection: {
    title: string;
    subtitle: string;
    paragraphs: string[];
    highlightParagraph: string;
    walletsTitle: string;
  };
  gamesSection: {
    title: string;
    subtitle: string;
    introText: string;
  };
  exchangeSection: {
    title: string;
    subtitle: string;
    p1: string;
    p2: string;
    p3: string;
    imageLabel: string;
    exchangeUrl: string;
    ctaButton: string;
  };
  commerce: {
    title: string;
    subtitle: string;
    ctaLabel: string;
    exchangeUrl: string;
  };
  contact: {
    title: string;
    subtitle: string;
  };
  footer: {
    copyright: string;
    privacyLabel: string;
    termsLabel: string;
  };
}

export interface SiteConfig {
  version: number;
  branding: {
    name: string;
  };
  typography: TypographyConfig;
  theme: ThemeConfig;
  images: ImagesConfig;
  tokenInfo: TokenInfoConfig;
  tokenomics: TokenomicsItem[];
  features: FeatureItem[];
  dapps: DappItem[];
  wallets: WalletItem[];
  games: GameItem[];
  socials: SocialItem[];
  heroButtons: SiteButtonConfig[];
  extraButtons: SiteButtonConfig[];
  commerceButtonStyle?: ButtonStyleConfig;
  exchangeButtonStyle?: ButtonStyleConfig;
  homeSectionsVisibility: Record<HomeSectionKey, boolean>;
  builtInPagesMeta: Record<BuiltInPageId, BuiltInPageMeta>;
  customPages: CustomPageConfig[];
  showcaseBlocks: ShowcaseBlock[];
  customSections: CustomSection[];
  locales: Record<Language, LocaleCopy>;
}