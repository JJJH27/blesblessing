import React from 'react';
import { CustomPageConfig, Language } from '../types';
import SmartImage from './SmartImage';

interface CustomPageViewProps {
  page: CustomPageConfig;
  lang: Language;
}

const CustomPageView: React.FC<CustomPageViewProps> = ({ page, lang }) => {
  const title = page.title[lang] || page.title.es;
  const subtitle = page.subtitle[lang] || page.subtitle.es;
  const description = page.description[lang] || page.description.es;

  return (
    <section
      id={`page-${page.slug}`}
      className="pt-28 sm:pt-32 pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/92 p-8 sm:p-12 shadow-sm">
        <div
          className={
            page.heroImage
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center'
              : 'max-w-3xl space-y-4'
          }
        >
          <div className={page.heroImage ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
            {subtitle && (
              <p className="text-sm font-semibold text-[var(--accent-text)] tracking-wide">
                {subtitle}
              </p>
            )}
            <h1 className="type-hero-title font-display font-bold text-slate-950 dark:text-white tracking-tight">
              {title}
            </h1>
            {description && (
              <p className="type-body text-slate-600 dark:text-slate-300 whitespace-pre-line">
                {description}
              </p>
            )}
          </div>

          {page.heroImage && (
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 aspect-[16/10]">
                <SmartImage
                  src={page.heroImage}
                  fallbackAssetKey="asset:utility"
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CustomPageView;
