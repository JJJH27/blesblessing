import React, { useState, useEffect, useCallback } from 'react';
import {
  ImagesConfig,
  Language,
  LocaleCopy,
  TokenInfoConfig,
  TokenomicsItem,
} from '../types';
import {
  Copy,
  Database,
  Layers,
  Coins,
  Fingerprint,
  Plus,
  Check,
  Wallet,
  Users,
  Activity,
  ArrowUpRight,
  Compass,
  AlertCircle,
} from 'lucide-react';
import SmartImage from './SmartImage';
import { resolveImageUrl, sanitizeHref } from '../src/defaultAssets';

interface TokenSectionProps {
  t: LocaleCopy['tokenSection'];
  tokenInfo: TokenInfoConfig;
  tokenomics: TokenomicsItem[];
  images: ImagesConfig;
  lang: Language;
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown }) => Promise<unknown>;
    };
  }
}

const TOKENOMICS_COLORS: Record<
  TokenomicsItem['color'],
  { bar: string; text: string; bg: string }
> = {
  blue: {
    bar: 'bg-blue-600 dark:bg-blue-500',
    text: 'text-blue-700 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
  },
  cyan: {
    bar: 'bg-cyan-600 dark:bg-cyan-400',
    text: 'text-cyan-700 dark:text-cyan-400',
    bg: 'bg-cyan-50 dark:bg-cyan-950/30',
  },
  indigo: {
    bar: 'bg-indigo-600 dark:bg-indigo-400',
    text: 'text-indigo-700 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950/30',
  },
  emerald: {
    bar: 'bg-emerald-600 dark:bg-emerald-400',
    text: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
  },
  amber: {
    bar: 'bg-amber-600 dark:bg-amber-400',
    text: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
  },
  rose: {
    bar: 'bg-rose-600 dark:bg-rose-400',
    text: 'text-rose-700 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-950/30',
  },
};

const TokenSection: React.FC<TokenSectionProps> = ({
  t,
  tokenInfo,
  tokenomics,
  images,
  lang,
}) => {
  const [copied, setCopied] = useState(false);
  const [walletNotice, setWalletNotice] = useState<{
    type: 'info' | 'error' | 'success';
    message: string;
  } | null>(null);
  const [stats, setStats] = useState<{ holders: number | null; transfers: number | null }>({
    holders: null,
    transfers: null,
  });

  const fetchStats = useCallback(async () => {
    try {
      const baseUrl = tokenInfo.explorerApiBase.replace(/\/$/, '');
      const contract = tokenInfo.contractAddress;

      const [tokenRes, countersRes] = await Promise.all([
        fetch(`${baseUrl}/${contract}`).catch(() => null),
        fetch(`${baseUrl}/${contract}/counters`).catch(() => null),
      ]);

      let holdersCount = 0;
      let transfersCount = 0;

      if (tokenRes && tokenRes.ok) {
        const data = await tokenRes.json();
        holdersCount = parseInt(data.holders_count || '0', 10) || 0;
        transfersCount = parseInt(data.transfers_count || '0', 10) || 0;
      }

      if (countersRes && countersRes.ok) {
        const data = await countersRes.json();
        const cTransfers = parseInt(data.transfers_count || '0', 10) || 0;
        const cHolders = parseInt(data.token_holders_count || '0', 10) || 0;
        if (cTransfers > transfersCount) transfersCount = cTransfers;
        if (cHolders > holdersCount) holdersCount = cHolders;
      }

      setStats({
        holders: holdersCount,
        transfers: transfersCount,
      });
    } catch {
      // Keep previous stats gracefully on network error
    }
  }, [tokenInfo.contractAddress, tokenInfo.explorerApiBase]);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const showNotice = (type: 'info' | 'error' | 'success', message: string) => {
    setWalletNotice({ type, message });
    setTimeout(() => setWalletNotice(null), 5000);
  };

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(tokenInfo.contractAddress)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        showNotice(
          'error',
          lang === 'es' ? 'No se pudo copiar la dirección.' : 'Failed to copy address.'
        );
      });
  };

  const addNetworkToMetamask = async () => {
    if (!window.ethereum) {
      showNotice(
        'error',
        lang === 'es'
          ? 'MetaMask no detectado. Instala la extensión MetaMask para agregar la red.'
          : 'MetaMask not detected. Install the MetaMask extension to add this network.'
      );
      return;
    }
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: tokenInfo.networkChainId,
            chainName: tokenInfo.networkName,
            nativeCurrency: {
              name: tokenInfo.networkCurrencySymbol,
              symbol: tokenInfo.networkCurrencySymbol,
              decimals: 18,
            },
            rpcUrls: [tokenInfo.networkRpcUrl],
            blockExplorerUrls: [tokenInfo.networkExplorerUrl],
          },
        ],
      });
      showNotice(
        'success',
        lang === 'es'
          ? `Red ${tokenInfo.networkName} solicitada en MetaMask.`
          : `${tokenInfo.networkName} network requested in MetaMask.`
      );
    } catch {
      showNotice(
        'info',
        lang === 'es' ? 'Solicitud cancelada en MetaMask.' : 'MetaMask request cancelled.'
      );
    }
  };

  const addTokenToMetamask = async () => {
    if (!window.ethereum) {
      showNotice(
        'error',
        lang === 'es'
          ? 'MetaMask no detectado. Instala la extensión MetaMask para agregar el token.'
          : 'MetaMask not detected. Install the MetaMask extension to add the token.'
      );
      return;
    }
    try {
      const resolvedLogo = resolveImageUrl(images.tokenLogo, 'asset:token');
      const tokenImageUrl = resolvedLogo.startsWith('http')
        ? resolvedLogo
        : `${window.location.origin}${resolvedLogo.startsWith('/') ? resolvedLogo : `/${resolvedLogo}`}`;

      await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: tokenInfo.contractAddress,
            symbol: tokenInfo.symbol,
            decimals: 18,
            image: tokenImageUrl,
          },
        },
      });
      showNotice(
        'success',
        lang === 'es'
          ? `Token ${tokenInfo.symbol} enviado a MetaMask.`
          : `${tokenInfo.symbol} token sent to MetaMask.`
      );
    } catch {
      showNotice(
        'info',
        lang === 'es' ? 'Solicitud cancelada en MetaMask.' : 'MetaMask request cancelled.'
      );
    }
  };

  const safeExplorerUrl = sanitizeHref(tokenInfo.explorerUrl);
  const totalPct = tokenomics.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0) || 100;

  return (
    <div id="token" className="pt-28 md:pt-36 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Page Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span>{tokenInfo.networkName}</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono-data">{tokenInfo.type}</span>
          </div>
          <h1 className="type-hero-title font-bold tracking-tight text-slate-950 dark:text-white">
            {t.title}
          </h1>
          <p className="type-body text-slate-600 dark:text-slate-400">{t.subtitle}</p>
        </div>

        {/* Wallet Feedback Notice */}
        {walletNotice && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-3 ${
              walletNotice.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                : walletNotice.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{walletNotice.message}</span>
          </div>
        )}

        {/* Properties + Wallet Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Token Properties Card */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 md:p-9 flex flex-col justify-between">
            <div>
              <h2 className="type-card-title font-bold text-slate-950 dark:text-white pb-5 border-b border-slate-200 dark:border-slate-800">
                {t.propsTitle}
              </h2>

              <dl className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                <div className="py-4 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <Fingerprint className="w-4 h-4 text-[var(--accent-text)]" />
                    <span>{t.propName}</span>
                  </dt>
                  <dd className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {tokenInfo.name}
                  </dd>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <Coins className="w-4 h-4 text-[var(--accent-text)]" />
                    <span>{t.propSymbol}</span>
                  </dt>
                  <dd className="font-mono-data text-lg font-semibold text-slate-950 dark:text-white">
                    {tokenInfo.symbol}
                  </dd>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <Layers className="w-4 h-4 text-[var(--accent-text)]" />
                    <span>{t.propType}</span>
                  </dt>
                  <dd className="font-mono-data text-lg font-semibold text-slate-950 dark:text-white uppercase">
                    {tokenInfo.type}
                  </dd>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <Database className="w-4 h-4 text-[var(--accent-text)]" />
                    <span>{t.propSupply}</span>
                  </dt>
                  <dd className="font-mono-data text-lg font-semibold text-slate-950 dark:text-white">
                    {tokenInfo.supply}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Smart Contract Copy Bar */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.propContract}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080E1C] px-4 py-3">
                <code className="font-mono-data text-sm sm:text-base font-medium text-[var(--accent-text)] break-all">
                  {tokenInfo.contractAddress}
                </code>
                <button
                  type="button"
                  onClick={copyToClipboard}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{lang === 'es' ? 'Copiado' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{lang === 'es' ? 'Copiar' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Token & TuxaChain Visual + MetaMask Controls */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            {/* Blessing Token Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-6 flex items-center gap-5">
              <div className="w-24 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shrink-0">
                <SmartImage
                  src={images.tokenLogo}
                  fallbackAssetKey="asset:token"
                  fallbackVariant="token"
                  alt="Blessing Token"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-3 min-w-0">
                <div>
                  <div className="font-display text-lg font-bold text-slate-950 dark:text-white">
                    {tokenInfo.name} ({tokenInfo.symbol})
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'es' ? 'Agregar activo a MetaMask' : 'Add asset to MetaMask'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addTokenToMetamask}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addTokenBtn}</span>
                </button>
              </div>
            </div>

            {/* TuxaChain Network Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-6 flex items-center gap-5">
              <div className="w-24 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shrink-0">
                <SmartImage
                  src={images.tuxaLogo}
                  fallbackAssetKey="asset:tuxa"
                  fallbackVariant="token"
                  alt={tokenInfo.networkName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-3 min-w-0">
                <div>
                  <div className="font-display text-lg font-bold text-slate-950 dark:text-white">
                    {tokenInfo.networkName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Chain ID: <span className="font-mono-data">{tokenInfo.networkChainId}</span> · {tokenInfo.networkCurrencySymbol}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addNetworkToMetamask}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>{t.addNetworkBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* On-Chain Live Metrics & Explorer Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Holders */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-6 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.holdersLabel}
              </div>
              <div className="font-mono-data text-3xl font-bold text-slate-950 dark:text-white mt-1">
                {stats.holders !== null ? stats.holders.toLocaleString() : '—'}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>

          {/* Transfers */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-6 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.transfersLabel}
              </div>
              <div className="font-mono-data text-3xl font-bold text-slate-950 dark:text-white mt-1">
                {stats.transfers !== null ? stats.transfers.toLocaleString() : '—'}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>

          {/* Explorer Link */}
          <a
            href={safeExplorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-6 flex items-center justify-between hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              {images.explorerLogo ? (
                <SmartImage
                  src={images.explorerLogo}
                  fallbackVariant="explorer"
                  alt={t.explorerText}
                  className="w-11 h-11 rounded-xl object-contain shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {tokenInfo.networkName}
                </div>
                <div className="font-display text-lg font-bold text-slate-950 dark:text-white truncate">
                  {t.explorerText}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-[var(--accent-text)] transition-colors shrink-0" />
          </a>
        </div>

        {/* Tokenomics Section */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-7 md:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="type-section-title font-bold text-slate-950 dark:text-white tracking-tight">
                {t.tokenomicsTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {tokenInfo.supply} {tokenInfo.symbol}
              </p>
            </div>
          </div>

          {/* Unified Proportional Stacked Bar */}
          <div className="h-3.5 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex gap-0.5">
            {tokenomics.map((item) => {
              const style = TOKENOMICS_COLORS[item.color] || TOKENOMICS_COLORS.blue;
              const widthPct = Math.max(2, (item.percentage / totalPct) * 100);
              return (
                <div
                  key={item.id}
                  className={`${style.bar} h-full transition-all duration-300`}
                  style={{ width: `${widthPct}%` }}
                  title={`${item.label[lang] || item.label.es}: ${item.percentage}%`}
                />
              );
            })}
          </div>

          {/* Allocation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tokenomics.map((item) => {
              const style = TOKENOMICS_COLORS[item.color] || TOKENOMICS_COLORS.blue;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C]/90 p-5 space-y-4"
                >
                  <div className={`font-mono-data text-4xl font-bold ${style.text}`}>
                    {item.percentage}%
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${style.bar}`}
                      style={{ width: `${Math.min(100, item.percentage)}%` }}
                    />
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug">
                    {item.label[lang] || item.label.es}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default TokenSection;