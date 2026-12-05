import React from 'react';
import { CustomSection, Language } from '../types';
import { ArrowUpRight, Check } from 'lucide-react';
import SmartImage from './SmartImage';
import { sanitizeHref } from '../src/defaultAssets';

interface CustomSectionsRendererProps {
  sections: CustomSection[];
  lang: Language;
}

const CustomSectionsRenderer: React.FC<CustomSectionsRendererProps> = ({ sections, lang }) => {
  if (!sections.length) return null;

  return (
    <div className="space-y-20 py-12">
      {sections.map((section, idx) => {
        const title = section.title[lang] || section.title.es;
        const subtitle = section.subtitle[lang] || section.subtitle.es;
        const body = section.body[lang] || section.body.es;
        const ctaLabel = section.ctaLabel[lang] || section.ctaLabel.es;
        const safeCtaUrl = sanitizeHref(section.ctaUrl);

        return (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/90 p-8 md:p-12 shadow-sm">
              {section.layout === 'split' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  <div className={idx % 2 === 1 ? 'lg:col-span-7 lg:order-2 space-y-5' : 'lg:col-span-7 space-y-5'}>
                    {subtitle && (
                      <p className="text-sm font-medium text-[var(--accent-text)]">
                        {subtitle}
                      </p>
                    )}
                    <h2 className="type-section-title font-bold text-slate-900 dark:text-white tracking-tight">
                      {title}
                    </h2>
                    {body && (
                      <p className="type-body text-slate-600 dark:text-slate-300 whitespace-pre-line">
                        {body}
                      </p>
                    )}
                    {section.items.length > 0 && (
                      <ul className="space-y-3 pt-2">
                        {section.items.map((item) => (
                          <li key={item.id} className="flex items-start gap-3">
                            <Check className="w-5 h-5 text-[var(--accent-text)] mt-0.5 shrink-0" />
                            <span className="type-body text-slate-700 dark:text-slate-300">
                              <strong className="font-semibold text-slate-900 dark:text-white">
                                {item.title[lang] || item.title.es}
                              </strong>
                              {(item.text[lang] || item.text.es) ? ` — ${item.text[lang] || item.text.es}` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {ctaLabel && safeCtaUrl !== '#' && (
                      <div className="pt-3">
                        <a
                          href={safeCtaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                        >
                          {ctaLabel}
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                  </div>
                  <div className={idx % 2 === 1 ? 'lg:col-span-5 lg:order-1' : 'lg:col-span-5'}>
                    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                      <SmartImage
                        src={section.image}
                        fallbackAssetKey="asset:utility"
                        alt={title}
                        className="w-full h-72 object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              {section.layout === 'cards' && (
                <div className="space-y-8">
                  <div className="max-w-3xl space-y-3">
                    {subtitle && (
                      <p className="text-sm font-medium text-[var(--accent-text)]">{subtitle}</p>
                    )}
                    <h2 className="type-section-title font-bold text-slate-900 dark:text-white tracking-tight">
                      {title}
                    </h2>
                    {body && (
                      <p className="type-body text-slate-600 dark:text-slate-300">{body}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {section.items.map((item, i) => (
                      <div
                        key={item.id}
                        className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090F1D]/80 space-y-3"
                      >
                        <div className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
                          {String(i + 1).padStart(2, '0')}.
                        </div>
                        <h3 className="type-card-title font-semibold text-slate-900 dark:text-white">
                          {item.title[lang] || item.title.es}
                        </h3>
                        <p className="type-body text-slate-600 dark:text-slate-300">
                          {item.text[lang] || item.text.es}
                        </p>
                      </div>
                    ))}
                  </div>
                  {ctaLabel && safeCtaUrl !== '#' && (
                    <div>
                      <a
                        href={safeCtaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                      >
                        {ctaLabel}
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {section.layout === 'checklist' && (
                <div className="space-y-8">
                  <div className="max-w-3xl space-y-3">
                    {subtitle && (
                      <p className="text-sm font-medium text-[var(--accent-text)]">{subtitle}</p>
                    )}
                    <h2 className="type-section-title font-bold text-slate-900 dark:text-white tracking-tight">
                      {title}
                    </h2>
                    {body && (
                      <p className="type-body text-slate-600 dark:text-slate-300">{body}</p>
                    )}
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                    {section.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6"
                      >
                        <div className="flex items-center gap-3 sm:w-1/3 shrink-0">
                          <Check className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {item.title[lang] || item.title.es}
                          </span>
                        </div>
                        <p className="type-body text-slate-600 dark:text-slate-300">
                          {item.text[lang] || item.text.es}
                        </p>
                      </div>
                    ))}
                  </div>
                  {ctaLabel && safeCtaUrl !== '#' && (
                    <div>
                      <a
                        href={safeCtaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                      >
                        {ctaLabel}
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default CustomSectionsRenderer;
