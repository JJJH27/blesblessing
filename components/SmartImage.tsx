import React, { useState, useEffect } from 'react';
import { Layers, Wallet, Gamepad2, Compass, Image as ImageIcon } from 'lucide-react';
import { resolveImageUrl } from '../src/defaultAssets';

interface SmartImageProps {
  src: string | undefined;
  fallbackAssetKey?: string;
  alt: string;
  className?: string;
  fallbackVariant?: 'token' | 'wallet' | 'game' | 'explorer' | 'generic';
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

const SmartImage: React.FC<SmartImageProps> = ({
  src,
  fallbackAssetKey,
  alt,
  className = '',
  fallbackVariant = 'generic',
  fallbackLabel,
  loading = 'lazy',
}) => {
  const resolved = resolveImageUrl(src, fallbackAssetKey);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (resolved && !failed) {
    return (
      <img
        src={resolved}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  const renderIcon = () => {
    const iconProps = { className: 'w-10 h-10 text-blue-600 dark:text-blue-400', strokeWidth: 1.5 };
    switch (fallbackVariant) {
      case 'wallet':
        return <Wallet {...iconProps} />;
      case 'game':
        return <Gamepad2 {...iconProps} />;
      case 'explorer':
        return <Compass {...iconProps} />;
      case 'token':
        return <Layers {...iconProps} />;
      default:
        return <ImageIcon {...iconProps} />;
    }
  };

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-[#0F172A] dark:to-[#0A101E] p-8 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="w-16 h-16 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center shadow-sm">
        {renderIcon()}
      </div>
      {(fallbackLabel || alt) && (
        <span className="font-display text-sm font-semibold text-slate-700 dark:text-slate-300 tracking-tight">
          {fallbackLabel || alt}
        </span>
      )}
    </div>
  );
};

export default SmartImage;
