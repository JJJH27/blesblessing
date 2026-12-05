import React, { useRef, useState } from 'react';
import { Upload, RotateCcw, Loader2 } from 'lucide-react';
import SmartImage from '../SmartImage';

interface FieldWrapperProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({ label, hint, children }) => (
  <div className="space-y-1.5">
    <div className="flex items-baseline justify-between gap-2">
      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
      {hint && <span className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</span>}
    </div>
    {children}
  </div>
);

export const inputBaseClass =
  'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090F1E] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors';

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}

export const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  min,
  max,
  unit = 'px',
  onChange,
}) => (
  <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C] p-4">
    <div className="flex items-center justify-between gap-3">
      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (Number.isFinite(parsed)) {
              onChange(Math.max(min, Math.min(max, parsed)));
            }
          }}
          className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-right font-mono-data text-xs font-semibold text-slate-900 dark:text-white"
        />
        <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">{unit}</span>
      </div>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-blue-600 cursor-pointer"
    />
  </div>
);

interface ImageFieldProps {
  label: string;
  value: string;
  defaultValue: string;
  fallbackAssetKey?: string;
  adminToken: string;
  onChange: (url: string) => void;
  onError?: (msg: string) => void;
}

export const ImageField: React.FC<ImageFieldProps> = ({
  label,
  value,
  defaultValue,
  fallbackAssetKey,
  adminToken,
  onChange,
  onError,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onError?.('La imagen debe pesar menos de 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Error leyendo archivo'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl, fileName: file.name }),
      });

      const ct = res.headers.get('content-type') || '';
      const data = ct.includes('application/json') ? await res.json() : {};
      if (!res.ok) {
        onError?.(
          data.error ||
            'No se pudo guardar en /public desde este hosting estático. Sube la imagen en tu PC o agrégala a la carpeta public/ usando /nombre.png.'
        );
      } else if (typeof data.url === 'string') {
        onChange(data.url);
      }
    } catch {
      onError?.(
        'No se pudo subir la imagen al servidor. Si estás en un hosting estático, agrégala en public/ y usa /nombre-imagen.png.'
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080E1C] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{label}</span>
        {value !== defaultValue && (
          <button
            type="button"
            onClick={() => onChange(defaultValue)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restaurar</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-24 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 shrink-0">
          <SmartImage
            src={value}
            fallbackAssetKey={fallbackAssetKey}
            alt={label}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/mi-imagen.png o /images/... o https://..."
            className={inputBaseClass}
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Subiendo...' : 'Subir a public/'}</span>
            </button>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Se guarda en la carpeta public/ · PNG, JPG, WEBP, GIF (máx. 5 MB)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
