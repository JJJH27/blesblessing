import React from 'react';
import {
  Heart,
  Gamepad2,
  Users,
  Globe,
  Shield,
  Zap,
  Layers,
  Coins,
  Cpu,
  Lock,
} from 'lucide-react';
import { FeatureIconKey, FeatureItem, Language, LocaleCopy } from '../types';

interface FeaturesProps {
  header: LocaleCopy['featuresHeader'];
  features: FeatureItem[];
  lang: Language;
}

export const renderFeatureIcon = (icon: FeatureIconKey, className = 'w-5 h-5') => {
  switch (icon) {
    case 'heart':
      return <Heart className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'lock':
      return <Lock className={className} />;
    default:
      return <Globe className={className} />;
  }
};

const Features: React.FC<FeaturesProps> = ({ header, features, lang }) => {
  return (
    <section id="features" className="py-20 md:py-24 border-t border-slate-200/80 dark:border-slate-800/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <h2 className="type-section-title font-bold tracking-tight text-slate-950 dark:text-white">
            {header.title}
          </h2>
          <p className="type-body text-slate-600 dark:text-slate-400">
            {header.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <article
              key={feature.id}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1424]/90 p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
                    {renderFeatureIcon(feature.icon, 'w-5 h-5')}
                  </div>
                  <span className="font-mono-data text-xs font-medium text-slate-400 dark:text-slate-500">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                </div>

                <h3 className="type-card-title font-bold text-slate-950 dark:text-white mb-3">
                  {feature.title[lang] || feature.title.es}
                </h3>
                <p className="type-body text-slate-600 dark:text-slate-300">
                  {feature.description[lang] || feature.description.es}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;