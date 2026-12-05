export const BUILTIN_ASSETS: Record<string, string> = {
  'asset:backdrop': '/images/hero_blockchain_backdrop_1796396655376.jpg',
  'asset:token': '/images/blessing_token_emblem_1796396655996.jpg',
  'asset:tuxa': '/images/tuxa_network_node_1796396656343.jpg',
  'asset:exchange': '/images/blessing_exchange_preview_1796396657412.jpg',
  'asset:utility': '/images/blessing_utility_ecosystem_1796396655451.jpg',
};

export function resolveImageUrl(value: string | undefined, fallbackAssetKey?: string): string {
  const trimmed = (value || '').trim();
  if (trimmed.startsWith('asset:') && BUILTIN_ASSETS[trimmed]) {
    return BUILTIN_ASSETS[trimmed];
  }
  if (trimmed) {
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    // Strip leading ./ or /public/ or public/ so all files resolve from public/ at site root "/"
    if (/^(?:\.?\/)?public\//i.test(trimmed)) {
      const stripped = trimmed.replace(/^(?:\.?\/)?public\//i, '').replace(/^\/+/, '');
      if (stripped && !stripped.includes('..')) {
        return `/${stripped}`;
      }
    }
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      return trimmed;
    }
    if (trimmed.startsWith('./') && !trimmed.includes('..')) {
      return `/${trimmed.slice(2).replace(/^\/+/, '')}`;
    }
    // Support bare image filenames or subfolders placed directly in public/ (e.g. "logo.png" or "images/logo.png")
    if (
      !trimmed.includes('..') &&
      /^[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|gif|svg|ico)(\?.*)?$/i.test(trimmed)
    ) {
      return `/${trimmed.replace(/^\/+/, '')}`;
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
