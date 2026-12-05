import heroBackdrop from './assets/images/hero_blockchain_backdrop_1796396655376.jpg';
import blessingToken from './assets/images/blessing_token_emblem_1796396655996.jpg';
import tuxaNode from './assets/images/tuxa_network_node_1796396656343.jpg';
import exchangePreview from './assets/images/blessing_exchange_preview_1796396657412.jpg';
import utilityEcosystem from './assets/images/blessing_utility_ecosystem_1796396655451.jpg';

export const BUILTIN_ASSETS: Record<string, string> = {
  'asset:backdrop': heroBackdrop,
  'asset:token': blessingToken,
  'asset:tuxa': tuxaNode,
  'asset:exchange': exchangePreview,
  'asset:utility': utilityEcosystem,
};

export function resolveImageUrl(value: string | undefined, fallbackAssetKey?: string): string {
  const trimmed = (value || '').trim();
  if (trimmed.startsWith('asset:') && BUILTIN_ASSETS[trimmed]) {
    return BUILTIN_ASSETS[trimmed];
  }
  if (trimmed) {
    // Allow only safe relative paths or http(s) URLs
    if (
      (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
      trimmed.startsWith('./') ||
      /^https?:\/\//i.test(trimmed)
    ) {
      return trimmed;
    }
  }
  if (fallbackAssetKey && BUILTIN_ASSETS[fallbackAssetKey]) {
    return BUILTIN_ASSETS[fallbackAssetKey];
  }
  return '';
}

export function sanitizeHref(url: string | undefined): string {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed === '#') return '#';
  if ((trimmed.startsWith('/') && !trimmed.startsWith('//')) || trimmed.startsWith('./')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}
