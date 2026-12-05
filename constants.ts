import { AccentPreset, SiteConfig } from './types';

export const ACCENT_PRESETS: Record<
  AccentPreset,
  { label: string; primary: string; hover: string; soft: string; lightText: string; darkText: string }
> = {
  sapphire: {
    label: 'Sapphire Blue',
    primary: '#2563eb',
    hover: '#1d4ed8',
    soft: 'rgba(37, 99, 235, 0.12)',
    lightText: '#1d4ed8',
    darkText: '#60a5fa',
  },
  emerald: {
    label: 'Emerald Protocol',
    primary: '#059669',
    hover: '#047857',
    soft: 'rgba(5, 150, 105, 0.12)',
    lightText: '#047857',
    darkText: '#34d399',
  },
  indigo: {
    label: 'Royal Indigo',
    primary: '#4f46e5',
    hover: '#4338ca',
    soft: 'rgba(79, 70, 229, 0.12)',
    lightText: '#4338ca',
    darkText: '#818cf8',
  },
  amber: {
    label: 'Gold Reserve',
    primary: '#d97706',
    hover: '#b45309',
    soft: 'rgba(217, 119, 6, 0.12)',
    lightText: '#b45309',
    darkText: '#fbbf24',
  },
};

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  version: 2,
  branding: {
    name: 'BLESSING',
  },
  typography: {
    heroTitlePx: 60,
    heroSubtitlePx: 20,
    sectionTitlePx: 38,
    cardTitlePx: 22,
    bodyPx: 16,
    navPx: 15,
  },
  theme: {
    defaultMode: 'dark',
    accent: 'sapphire',
    showBackgroundImage: true,
    darkOverlayOpacity: 78,
    lightOverlayOpacity: 92,
  },
  images: {
    background: 'asset:backdrop',
    heroLogo: 'asset:token',
    tokenLogo: 'asset:token',
    tuxaLogo: 'asset:tuxa',
    explorerLogo: '',
    utilityHero: 'asset:utility',
    walletWebLogo: '',
    walletAndroidLogo: '',
    gamesHero: '',
    poolWinLogo: '',
    exchangeHero: 'asset:exchange',
    exchangePreview: 'asset:exchange',
  },
  tokenInfo: {
    name: 'Blessing',
    symbol: 'Bles',
    type: 'ERC20',
    supply: '500,000,000',
    contractAddress: '0x2830b5a25e70ABb6f82B3333f3DF4A88379Cc91a',
    explorerUrl:
      'https://0x4e4542e3.explorer.aurora-cloud.dev/token/0x2830b5a25e70ABb6f82B3333f3DF4A88379Cc91a',
    explorerApiBase: 'https://0x4e4542e3.explorer.aurora-cloud.dev/api/v2/tokens',
    networkChainId: '0x4e4542e3',
    networkName: 'TuxaChain',
    networkRpcUrl: 'https://0x4e4542e3.rpc.aurora-cloud.dev',
    networkExplorerUrl: 'https://0x4e4542e3.explorer.aurora-cloud.dev/',
    networkCurrencySymbol: 'WNEAR',
  },
  tokenomics: [
    {
      id: 'tok-liquidity',
      percentage: 50,
      color: 'blue',
      label: {
        es: 'Liquidez y Exchange',
        en: 'Liquidity & Exchange',
      },
    },
    {
      id: 'tok-utility',
      percentage: 30,
      color: 'indigo',
      label: {
        es: 'Utilidad (NFT, Juegos)',
        en: 'Utility (NFT, Games)',
      },
    },
    {
      id: 'tok-social',
      percentage: 15,
      color: 'emerald',
      label: {
        es: 'Social y Ayuda Humanitaria',
        en: 'Social & Humanitarian Aid',
      },
    },
    {
      id: 'tok-project',
      percentage: 5,
      color: 'amber',
      label: {
        es: 'Proyecto (Pagos, Promo, Regalos)',
        en: 'Project (Payments, Promo, Gifts)',
      },
    },
  ],
  features: [
    {
      id: 'feat-social',
      icon: 'heart',
      title: {
        es: 'Impacto Social',
        en: 'Social Impact',
      },
      description: {
        es: 'Una parte fundamental del proyecto es llevar ayuda y donaciones a quienes más lo necesitan. A través de ONGs o donaciones directas, Blessing busca ser un canal para el apoyo humanitario.',
        en: 'A fundamental part of the project is bringing help and donations to those who need it most. Through NGOs or direct donations, Blessing aims to be a channel for humanitarian support.',
      },
    },
    {
      id: 'feat-entertainment',
      icon: 'gamepad',
      title: {
        es: 'Entretenimiento y Tecnología',
        en: 'Entertainment & Technology',
      },
      description: {
        es: 'Además del uso en transacciones y proyectos sociales, Blessing también puede ser utilizado en juegos, NFTs y actividades de ocio, brindando una experiencia interactiva.',
        en: 'Beyond transactions and social projects, Blessing can be used in games, NFTs, and leisure activities, providing an interactive experience.',
      },
    },
    {
      id: 'feat-community',
      icon: 'users',
      title: {
        es: 'Comunidad',
        en: 'Community',
      },
      description: {
        es: 'Con Blessing, no solo puedes realizar transacciones y generar ingresos, sino que también puedes formar parte de una comunidad que busca una opción más en la tecnología blockchain.',
        en: 'With Blessing, you can not only perform transactions and generate income but also be part of a community looking for another option in blockchain technology.',
      },
    },
    {
      id: 'feat-economy',
      icon: 'globe',
      title: {
        es: 'Economía Social',
        en: 'Social Economy',
      },
      description: {
        es: 'Imagina poder hacer transacciones rápidas usando Blessing como token de tu negocio o simplemente enviar Bles como pago por un servicio o remesas, es fácil y sencillo.',
        en: 'Imagine making fast transactions using Blessing as your business token or simply sending Bles as payment for a service or remittance; it is easy and simple.',
      },
    },
  ],
  dapps: [
    {
      id: 'dapp-staking',
      title: {
        es: 'Blessing Staking',
        en: 'Blessing Staking',
      },
      description: {
        es: 'Es una Dapp exclusiva para el token Bles, donde podrás participar de un stake comunitario, formando nodos stake.',
        en: 'An exclusive Dapp for the Bles token, where you can participate in community staking by forming stake nodes.',
      },
      featuresTitle: {
        es: 'Características',
        en: 'Features',
      },
      features: {
        es: [
          'Creación de nodos virtuales stake donde otros también podrán invertir Blessing para generar más token.',
          'Cada nodo stake brinda un porcentaje para repartir entre subnodos.',
        ],
        en: [
          'Creation of virtual stake nodes where others can also invest Blessing to generate more tokens.',
          'Each stake node provides a percentage to distribute among sub-nodes.',
        ],
      },
      ctaButton: {
        es: 'Abrir Staking',
        en: 'Open Staking',
      },
      ctaUrl: 'https://blessingstaking.vercel.app/',
      visualType: 'staking',
      accent: 'blue',
    },
    {
      id: 'dapp-prediction',
      title: {
        es: 'Blessing Market Prediction',
        en: 'Blessing Market Prediction',
      },
      description: {
        es: 'Es una Dapp, donde podrás participar y crear mercados predictivos, para tradear con ellos.',
        en: 'A Dapp where you can participate and create predictive markets to trade with them.',
      },
      featuresTitle: {
        es: 'Características',
        en: 'Features',
      },
      features: {
        es: [
          'Crea mercados.',
          'Participa del trading.',
          'Participa del pool de liquidez.',
        ],
        en: [
          'Create markets.',
          'Participate in trading.',
          'Participate in the liquidity pool.',
        ],
      },
      ctaButton: {
        es: 'Abrir Market',
        en: 'Open Market',
      },
      ctaUrl: 'https://blessingmarketpre.vercel.app/',
      visualType: 'prediction',
      accent: 'indigo',
    },
  ],
  wallets: [
    {
      id: 'wallet-web',
      name: {
        es: 'Bles Wallet',
        en: 'Bles Wallet',
      },
      subtitle: {
        es: 'Acceso web instantáneo para gestionar y transferir Bles.',
        en: 'Instant web access to manage and transfer Bles.',
      },
      url: 'https://bleswallet.vercel.app/',
      image: '',
      platform: 'web',
    },
    {
      id: 'wallet-android',
      name: {
        es: 'Bles Wallet Android',
        en: 'Bles Wallet Android',
      },
      subtitle: {
        es: 'Aplicación móvil Android para llevar tus Bles contigo.',
        en: 'Android mobile app to carry your Bles anywhere.',
      },
      url: 'https://www.google.com/url?q=https%3A%2F%2Famaranth-gothic-carp-349.mypinata.cloud%2Fipfs%2Fbafybeid6pug6lzthwea2f2pbs36wfigruwo3pinxgitzsupkswghkbwvnq&sa=D&sntz=1&usg=AOvVaw0Mvwa53iIESeXgKqmi0kDH',
      image: '',
      platform: 'android',
    },
  ],
  games: [
    {
      id: 'game-pool-win',
      title: {
        es: 'Bles Pool Win',
        en: 'Bles Pool Win',
      },
      description: {
        es: 'Es una dapp donde participas comprando ticket, esperando el tiempo requerido puedes resultar ganador, mientras mayor cantidad de ticket tengas en una ronda mayor la posibilidad de que resultes ganador de la ronda.',
        en: 'It is a dapp where you participate by buying tickets. By waiting the required time you can be a winner; the more tickets you have in a round, the higher the chance of winning the round.',
      },
      points: {
        es: [
          'Teniendo token Bles y conectando tu cartera metamask a la plataforma, compras los ticket que desees, cada ticket tiene valor actualmente de 0.1 Bles.',
          'La plataforma necesita al menos dos usuarios para comenzar una ronda, cada ronda actualmente dura 2 horas desde el momento que comienza, en esas 2 horas pueden participar cuantos quieran y comprar ticket cuantas veces quieran, al terminar esa ronda, la siguiente comienza cuando al menos 2 participantes compran al menos 1 ticket.',
          'El participante que resulta ganador se lleva actualmente el 95% del pozo acumulado en la ronda que participa.',
          'Las ganancias se colocan en premios pendiente, donde el participante debe retirarlo cuando desee.',
        ],
        en: [
          'Having Bles token and connecting your Metamask wallet to the platform, you buy the tickets you want; each ticket currently has a value of 0.1 Bles.',
          'The platform needs at least two users to start a round. Each round currently lasts 2 hours from the moment it starts. In those 2 hours, as many people as want can participate and buy tickets as many times as they want. When that round ends, the next one starts when at least 2 participants buy at least 1 ticket.',
          'The winning participant currently takes 95% of the pot accumulated in the round they participate in.',
          'Winnings are placed in pending prizes, where the participant must withdraw them whenever they wish.',
        ],
      },
      linkLabel: {
        es: 'Bles Pool Win',
        en: 'Bles Pool Win',
      },
      url: 'https://blespoolwin.vercel.app/',
      image: '',
    },
  ],
  socials: [
    {
      id: 'social-telegram',
      label: 'Telegram',
      platform: 'telegram',
      url: 'https://t.me/BlessingLightning/',
    },
    {
      id: 'social-x',
      label: 'X (Twitter)',
      platform: 'x',
      url: 'https://x.com/Blessingbles05',
    },
  ],
  heroButtons: [
    {
      id: 'hero-btn-1',
      label: { es: 'Descubre Más', en: 'Discover More' },
      variant: 'solid',
      color: 'accent',
      shape: 'rounded',
      icon: 'arrow-right',
      targetType: 'section',
      targetUrl: '',
      targetPage: 'home',
      targetSectionId: 'utility',
      placement: 'hero',
    },
    {
      id: 'hero-btn-2',
      label: { es: 'Blessing Exchange', en: 'Blessing Exchange' },
      variant: 'outline',
      color: 'slate',
      shape: 'rounded',
      icon: 'external',
      targetType: 'page',
      targetUrl: '',
      targetPage: 'exchange',
      targetSectionId: '',
      placement: 'hero',
    },
  ],
  extraButtons: [],
  commerceButtonStyle: {
    variant: 'solid',
    color: 'accent',
    shape: 'rounded',
    icon: 'external',
  },
  exchangeButtonStyle: {
    variant: 'solid',
    color: 'accent',
    shape: 'rounded',
    icon: 'external',
  },
  homeSectionsVisibility: {
    hero: true,
    features: true,
    dapps: true,
    commerce: true,
  },
  builtInPagesMeta: {
    home: { enabled: true, showInMenu: true, deleted: false },
    token: { enabled: true, showInMenu: true, deleted: false },
    utility: { enabled: true, showInMenu: true, deleted: false },
    games: { enabled: true, showInMenu: true, deleted: false },
    exchange: { enabled: true, showInMenu: true, deleted: false },
  },
  customPages: [],
  showcaseBlocks: [
    {
      id: 'showcase-ecosystem-main',
      page: 'home',
      title: {
        es: 'Ecosistema Blessing: Disponible y Próximamente',
        en: 'Blessing Ecosystem: Live & Coming Soon',
      },
      subtitle: {
        es: 'Explora las plataformas ya operativas y los próximos lanzamientos en preparación dentro del universo Blessing.',
        en: 'Explore already live platforms and upcoming releases currently in preparation across the Blessing universe.',
      },
      accentColor: 'blue',
      cardWidthPx: 240,
      defaultShape: 'classic',
      showFilters: true,
      items: [
        {
          id: 'sc-exchange',
          title: { es: 'Blessing Exchange', en: 'Blessing Exchange' },
          category: { es: 'DeFi · Exchange', en: 'DeFi · Exchange' },
          description: {
            es: 'Intercambio descentralizado puro Web3 para comprar y vender Bles conectando tu cartera con comisión de solo 0.01%.',
            en: 'Pure Web3 decentralized exchange to buy and sell Bles by connecting your wallet with only a 0.01% execution fee.',
          },
          status: 'ready',
          statusLabel: { es: 'Disponible', en: 'Live Now' },
          image: 'asset:exchange',
          color: 'emerald',
          customHex: '#10b981',
          countdownEnabled: false,
          countdownTarget: '',
          countdownLabel: { es: 'Lanzamiento en', en: 'Launching in' },
          hasLink: true,
          linkType: 'url',
          linkUrl: 'https://blesexchange.vercel.app/',
          linkPage: 'exchange',
          linkSectionId: '',
          linkLabel: { es: 'Abrir Exchange', en: 'Open Exchange' },
        },
        {
          id: 'sc-staking',
          title: { es: 'Blessing Staking', en: 'Blessing Staking' },
          category: { es: 'Nodos · Recompensas', en: 'Nodes · Rewards' },
          description: {
            es: 'Participa en nodos virtuales comunitarios de staking para generar más recompensas con tus tokens Bles.',
            en: 'Join community virtual staking nodes to earn rewards with your Bles tokens.',
          },
          status: 'ready',
          statusLabel: { es: 'Listo y Activo', en: 'Ready & Active' },
          image: 'asset:tuxa',
          color: 'blue',
          customHex: '#2563eb',
          countdownEnabled: false,
          countdownTarget: '',
          countdownLabel: { es: 'Lanzamiento en', en: 'Launching in' },
          hasLink: true,
          linkType: 'url',
          linkUrl: 'https://blessingstaking.vercel.app/',
          linkPage: 'home',
          linkSectionId: 'dapps',
          linkLabel: { es: 'Ir a Staking', en: 'Go to Staking' },
        },
        {
          id: 'sc-poolwin',
          title: { es: 'Bles Pool Win', en: 'Bles Pool Win' },
          category: { es: 'Juego Web3', en: 'Web3 Game' },
          description: {
            es: 'Rondas competitivas on-chain donde compras tickets desde 0.1 Bles y el ganador obtiene el 95% del pozo acumulado.',
            en: 'Competitive on-chain rounds where tickets start at 0.1 Bles and the winner claims 95% of the accumulated pot.',
          },
          status: 'ready',
          statusLabel: { es: 'Disponible', en: 'Available' },
          image: 'asset:utility',
          color: 'cyan',
          customHex: '#06b6d4',
          countdownEnabled: false,
          countdownTarget: '',
          countdownLabel: { es: 'Lanzamiento en', en: 'Launching in' },
          hasLink: true,
          linkType: 'url',
          linkUrl: 'https://blespoolwin.vercel.app/',
          linkPage: 'games',
          linkSectionId: '',
          linkLabel: { es: 'Jugar Ahora', en: 'Play Now' },
        },
        {
          id: 'sc-next-release',
          title: { es: 'Expansión NFT & Utilidades v2', en: 'NFT & Utilities v2 Expansion' },
          category: { es: 'Próximo Módulo', en: 'Upcoming Module' },
          description: {
            es: 'Nuevas integraciones de colección NFT, beneficios comerciales y herramientas comunitarias actualmente en configuración.',
            en: 'New NFT collectibles, merchant perks, and community utilities currently under configuration.',
          },
          status: 'preparing',
          statusLabel: { es: 'Configurando', en: 'In Preparation' },
          image: 'asset:token',
          color: 'amber',
          customHex: '#f59e0b',
          countdownEnabled: true,
          countdownTarget: '2026-12-20T18:00:00Z',
          countdownLabel: { es: 'Cuenta regresiva estimada', en: 'Estimated countdown' },
          hasLink: true,
          linkType: 'page',
          linkUrl: '',
          linkPage: 'utility',
          linkSectionId: '',
          linkLabel: { es: 'Ver Utilidad', en: 'Explore Utility' },
        },
      ],
    },
  ],
  customSections: [],
  locales: {
    es: {
      nav: {
        home: 'Inicio',
        token: 'Token Bles',
        utility: 'Utilidad',
        games: 'Juegos',
        exchange: 'Blessing Exchange',
      },
      hero: {
        title: 'BLESSING',
        subtitle: 'Social · Tecnología · Comunidad · Integridad',
        description:
          'Blessing es un proyecto de multiutilidad que permite su uso en diversos sectores. Desde negocios, transacciones, inversiones en activos, hasta el uso para juegos, NFT, colección del token o simplemente diversión.',
        cta: 'Descubre Más',
        secondaryCta: 'Blessing Exchange',
      },
      featuresHeader: {
        title: 'Pilares del Ecosistema',
        subtitle: 'Infraestructura Web3 diseñada para utilidad real, comunidad e impacto social.',
      },
      dappsHeader: {
        title: 'Aplicaciones Descentralizadas',
        subtitle: 'Herramientas on-chain construidas directamente sobre el ecosistema Blessing.',
      },
      tokenSection: {
        title: 'Token de Blessing',
        subtitle: 'Especificaciones verificadas on-chain en la red TuxaChain y distribución del suministro.',
        propsTitle: 'Propiedades del Token',
        propName: 'Nombre',
        propSymbol: 'Símbolo',
        propType: 'Tipo',
        propSupply: 'Suministro Total',
        propContract: 'Contrato',
        explorerText: 'Explorador',
        tokenomicsTitle: 'Tokenomics',
        addNetworkBtn: 'Agregar Red Tuxa',
        addTokenBtn: 'Agregar Token Bles',
        holdersLabel: 'Holders',
        transfersLabel: 'Transferencias',
      },
      utilitySection: {
        title: 'Utilidad',
        subtitle: 'Un token pensado para circular en pagos, negocios reales y servicios digitales.',
        paragraphs: [
          'En Blessing pensamos que el token Bles no solo es para acumular o simplemente tener el token, por lo que promovemos el uso del mismo. Imagina una comunidad activa con el token de tal forma que lo utilicen como forma de pago, transacciones, remesas, entre otras cosas.',
          'Por lo que incentivamos a que el token Bles sea una opción para sus propios negocios, ventas de algún articulo, brindar algún servicio. De nuestra parte como proyecto estamos en la disposición de hacerlo, facilitando opciones para el uso del token.',
          'Desde un simple Nft, uso de nuestras dapp, hasta algo tangible como renta de computador virtual, compras de gift amazon para comprar en las tiendas de Amazon, ventas de algún articulo, y mas.',
        ],
        highlightParagraph:
          'Claramente esto ayudaría de manera exponencial la economía del proyecto por lo que todos los poseedores del token participarían de las riquezas del mismo.',
        walletsTitle: 'Carteras Oficiales',
      },
      gamesSection: {
        title: 'Juegos',
        subtitle: 'Entretenimiento Web3 impulsado por el token Bles.',
        introText:
          'En Blessing también tenemos un poco de entretenimiento pero no solo es entretenerse sino que puedes usar tus Bles en los juegos buscando ganar mas Bles.',
      },
      exchangeSection: {
        title: 'Blessing Exchange',
        subtitle: 'Intercambio descentralizado puro Web3 con comisión mínima de ejecución.',
        p1: 'Este exchange en Blessing es un Dapp donde puedes intercambiar para comprar y vender Bles.',
        p2: 'Crea tu estrategia de trading y tradea con bles en este exchange descentralizado, podrás interactuar con el exchange conectando tu wallet metamask el medio con el cual crearas tus ordenes compra o venta, puro web3.',
        p3: 'El exchange tiene un fee de un 0.01% solo cuando ejecutas la compra o la venta. Para todas las transacciones de manera normal debes pagar la red con wnear.',
        imageLabel: 'Blessing Exchange',
        exchangeUrl: 'https://blesexchange.vercel.app/',
        ctaButton: 'Ir a Blessing Exchange',
      },
      commerce: {
        title: 'Comercio',
        subtitle: 'Exchange y plataforma comercio',
        ctaLabel: 'Abrir Blessing Exchange',
        exchangeUrl: 'https://blesexchange.vercel.app/',
      },
      contact: {
        title: 'En Contacto',
        subtitle: 'Visita nuestras redes sociales e interactúa más de cerca con Blessing',
      },
      footer: {
        copyright: 'Copyright © 2025 Blessing',
        privacyLabel: 'Política de Privacidad',
        termsLabel: 'Términos de Servicio',
      },
    },
    en: {
      nav: {
        home: 'Home',
        token: 'Bles Token',
        utility: 'Utility',
        games: 'Games',
        exchange: 'Blessing Exchange',
      },
      hero: {
        title: 'BLESSING',
        subtitle: 'Social · Technology · Community · Integrity',
        description:
          'Blessing is a multi-utility project usable in diverse sectors. From businesses, transactions, asset investments, to games, NFTs, token collection, or simply for fun.',
        cta: 'Discover More',
        secondaryCta: 'Blessing Exchange',
      },
      featuresHeader: {
        title: 'Ecosystem Pillars',
        subtitle: 'Web3 infrastructure built for real-world utility, community, and social impact.',
      },
      dappsHeader: {
        title: 'Decentralized Applications',
        subtitle: 'On-chain tools engineered directly around the Blessing ecosystem.',
      },
      tokenSection: {
        title: 'Blessing Token',
        subtitle: 'Verified on-chain specifications on TuxaChain and transparent supply allocation.',
        propsTitle: 'Token Properties',
        propName: 'Name',
        propSymbol: 'Symbol',
        propType: 'Type',
        propSupply: 'Total Supply',
        propContract: 'Contract',
        explorerText: 'Explorer',
        tokenomicsTitle: 'Tokenomics',
        addNetworkBtn: 'Add Tuxa Network',
        addTokenBtn: 'Add Bles Token',
        holdersLabel: 'Holders',
        transfersLabel: 'Transfers',
      },
      utilitySection: {
        title: 'Utility',
        subtitle: 'A token designed to circulate across payments, real businesses, and digital services.',
        paragraphs: [
          'At Blessing we believe that the Bles token is not just for accumulating or simply holding, so we promote its use. Imagine an active community using the token as a form of payment, transactions, remittances, among other things.',
          'Therefore, we encourage the Bles token to be an option for your own businesses, sales of any item, or providing a service. On our part as a project, we are willing to do so, facilitating options for the use of the token.',
          'From a simple NFT, use of our dapps, to something tangible like virtual computer rental, purchasing amazon gift cards to shop at Amazon stores, sales of any item, and more.',
        ],
        highlightParagraph:
          "Clearly this would exponentially help the project's economy so that all token holders would participate in its wealth.",
        walletsTitle: 'Official Wallets',
      },
      gamesSection: {
        title: 'Games',
        subtitle: 'Web3 entertainment powered by the Bles token.',
        introText:
          "At Blessing we also have some entertainment, but it's not just about having fun; you can use your Bles in games looking to earn more Bles.",
      },
      exchangeSection: {
        title: 'Blessing Exchange',
        subtitle: 'Pure Web3 decentralized trading with a minimal 0.01% execution fee.',
        p1: 'This exchange in Blessing is a Dapp where you can swap to buy and sell Bles.',
        p2: 'Create your trading strategy and trade with Bles on this decentralized exchange. You can interact with the exchange by connecting your Metamask wallet, the medium through which you will create your buy or sell orders, pure web3.',
        p3: 'The exchange has a 0.01% fee only when you execute a buy or sell. For all transactions normally you must pay the network fee with wnear.',
        imageLabel: 'Blessing Exchange',
        exchangeUrl: 'https://blesexchange.vercel.app/',
        ctaButton: 'Open Blessing Exchange',
      },
      commerce: {
        title: 'Commerce',
        subtitle: 'Exchange and commerce platform',
        ctaLabel: 'Open Blessing Exchange',
        exchangeUrl: 'https://blesexchange.vercel.app/',
      },
      contact: {
        title: 'Get in Touch',
        subtitle: 'Visit our social networks and interact more closely with Blessing',
      },
      footer: {
        copyright: 'Copyright © 2025 Blessing',
        privacyLabel: 'Privacy Policy',
        termsLabel: 'Terms of Service',
      },
    },
  },
};

export function mergeSiteConfig(incoming: Partial<SiteConfig> | null | undefined): SiteConfig {
  if (!incoming || typeof incoming !== 'object') {
    return structuredClone(DEFAULT_SITE_CONFIG);
  }
  const base = structuredClone(DEFAULT_SITE_CONFIG);
  return {
    ...base,
    ...incoming,
    branding: { ...base.branding, ...(incoming.branding || {}) },
    typography: { ...base.typography, ...(incoming.typography || {}) },
    theme: { ...base.theme, ...(incoming.theme || {}) },
    images: { ...base.images, ...(incoming.images || {}) },
    tokenInfo: { ...base.tokenInfo, ...(incoming.tokenInfo || {}) },
    tokenomics: Array.isArray(incoming.tokenomics) ? incoming.tokenomics : base.tokenomics,
    features: Array.isArray(incoming.features) ? incoming.features : base.features,
    dapps: Array.isArray(incoming.dapps) ? incoming.dapps : base.dapps,
    wallets: Array.isArray(incoming.wallets) ? incoming.wallets : base.wallets,
    games: Array.isArray(incoming.games) ? incoming.games : base.games,
    socials: Array.isArray(incoming.socials) ? incoming.socials : base.socials,
    heroButtons: Array.isArray(incoming.heroButtons)
      ? incoming.heroButtons
      : base.heroButtons,
    extraButtons: Array.isArray(incoming.extraButtons)
      ? incoming.extraButtons
      : base.extraButtons,
    commerceButtonStyle: incoming.commerceButtonStyle
      ? { ...base.commerceButtonStyle!, ...incoming.commerceButtonStyle }
      : base.commerceButtonStyle,
    exchangeButtonStyle: incoming.exchangeButtonStyle
      ? { ...base.exchangeButtonStyle!, ...incoming.exchangeButtonStyle }
      : base.exchangeButtonStyle,
    homeSectionsVisibility: {
      ...base.homeSectionsVisibility,
      ...(incoming.homeSectionsVisibility || {}),
    },
    builtInPagesMeta: {
      home: {
        ...base.builtInPagesMeta.home,
        ...(incoming.builtInPagesMeta?.home || {}),
      },
      token: {
        ...base.builtInPagesMeta.token,
        ...(incoming.builtInPagesMeta?.token || {}),
      },
      utility: {
        ...base.builtInPagesMeta.utility,
        ...(incoming.builtInPagesMeta?.utility || {}),
      },
      games: {
        ...base.builtInPagesMeta.games,
        ...(incoming.builtInPagesMeta?.games || {}),
      },
      exchange: {
        ...base.builtInPagesMeta.exchange,
        ...(incoming.builtInPagesMeta?.exchange || {}),
      },
    },
    customPages: Array.isArray(incoming.customPages)
      ? incoming.customPages
      : base.customPages,
    showcaseBlocks: Array.isArray(incoming.showcaseBlocks)
      ? incoming.showcaseBlocks
      : base.showcaseBlocks,
    customSections: Array.isArray(incoming.customSections)
      ? incoming.customSections
      : base.customSections,
    locales: {
      es: {
        ...base.locales.es,
        ...(incoming.locales?.es || {}),
        nav: { ...base.locales.es.nav, ...(incoming.locales?.es?.nav || {}) },
        hero: { ...base.locales.es.hero, ...(incoming.locales?.es?.hero || {}) },
        featuresHeader: {
          ...base.locales.es.featuresHeader,
          ...(incoming.locales?.es?.featuresHeader || {}),
        },
        dappsHeader: {
          ...base.locales.es.dappsHeader,
          ...(incoming.locales?.es?.dappsHeader || {}),
        },
        tokenSection: {
          ...base.locales.es.tokenSection,
          ...(incoming.locales?.es?.tokenSection || {}),
        },
        utilitySection: {
          ...base.locales.es.utilitySection,
          ...(incoming.locales?.es?.utilitySection || {}),
        },
        gamesSection: {
          ...base.locales.es.gamesSection,
          ...(incoming.locales?.es?.gamesSection || {}),
        },
        exchangeSection: {
          ...base.locales.es.exchangeSection,
          ...(incoming.locales?.es?.exchangeSection || {}),
        },
        commerce: {
          ...base.locales.es.commerce,
          ...(incoming.locales?.es?.commerce || {}),
        },
        contact: {
          ...base.locales.es.contact,
          ...(incoming.locales?.es?.contact || {}),
        },
        footer: {
          ...base.locales.es.footer,
          ...(incoming.locales?.es?.footer || {}),
        },
      },
      en: {
        ...base.locales.en,
        ...(incoming.locales?.en || {}),
        nav: { ...base.locales.en.nav, ...(incoming.locales?.en?.nav || {}) },
        hero: { ...base.locales.en.hero, ...(incoming.locales?.en?.hero || {}) },
        featuresHeader: {
          ...base.locales.en.featuresHeader,
          ...(incoming.locales?.en?.featuresHeader || {}),
        },
        dappsHeader: {
          ...base.locales.en.dappsHeader,
          ...(incoming.locales?.en?.dappsHeader || {}),
        },
        tokenSection: {
          ...base.locales.en.tokenSection,
          ...(incoming.locales?.en?.tokenSection || {}),
        },
        utilitySection: {
          ...base.locales.en.utilitySection,
          ...(incoming.locales?.en?.utilitySection || {}),
        },
        gamesSection: {
          ...base.locales.en.gamesSection,
          ...(incoming.locales?.en?.gamesSection || {}),
        },
        exchangeSection: {
          ...base.locales.en.exchangeSection,
          ...(incoming.locales?.en?.exchangeSection || {}),
        },
        commerce: {
          ...base.locales.en.commerce,
          ...(incoming.locales?.en?.commerce || {}),
        },
        contact: {
          ...base.locales.en.contact,
          ...(incoming.locales?.en?.contact || {}),
        },
        footer: {
          ...base.locales.en.footer,
          ...(incoming.locales?.en?.footer || {}),
        },
      },
    },
  };
}