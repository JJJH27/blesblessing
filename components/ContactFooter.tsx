import React, { useState } from 'react';
import { Language, LocaleCopy, SocialItem } from '../types';
import { Send, Globe, Github, Youtube, MessageSquare, X as CloseIcon } from 'lucide-react';
import { sanitizeHref } from '../src/defaultAssets';

interface ContactFooterProps {
  brandName: string;
  tContact: LocaleCopy['contact'];
  tFooter: LocaleCopy['footer'];
  socials: SocialItem[];
  lang: Language;
}

const renderSocialIcon = (platform: SocialItem['platform']) => {
  switch (platform) {
    case 'telegram':
      return <Send className="w-5 h-5 -ml-0.5" />;
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'github':
      return <Github className="w-5 h-5" />;
    case 'youtube':
      return <Youtube className="w-5 h-5" />;
    case 'discord':
      return <MessageSquare className="w-5 h-5" />;
    default:
      return <Globe className="w-5 h-5" />;
  }
};

const ContactFooter: React.FC<ContactFooterProps> = ({
  brandName,
  tContact,
  tFooter,
  socials,
  lang,
}) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      <footer id="contact" className="bg-white/95 dark:bg-[#050811] border-t border-slate-200 dark:border-slate-800/90 pt-16 pb-10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Contact Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12">
            <div className="max-w-xl space-y-2">
              <h2 className="type-section-title font-bold text-slate-950 dark:text-white tracking-tight">
                {tContact.title}
              </h2>
              <p className="type-body text-slate-600 dark:text-slate-400">
                {tContact.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={sanitizeHref(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1424] text-slate-800 dark:text-slate-100 hover:border-[var(--accent-primary)] hover:text-[var(--accent-text)] transition-colors font-medium text-sm whitespace-nowrap"
                >
                  {renderSocialIcon(social.platform)}
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800/80 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-slate-900 dark:text-white">
                {brandName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{tFooter.copyright}</span>
            </div>

            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                {tFooter.privacyLabel}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                {tFooter.termsLabel}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Info Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {legalModal === 'privacy' ? tFooter.privacyLabel : tFooter.termsLabel}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Cerrar"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {legalModal === 'privacy'
                ? lang === 'es'
                  ? 'Blessing respeta tu privacidad. Las interacciones blockchain se ejecutan directamente desde tu cartera Web3 (como MetaMask) sobre la red TuxaChain sin almacenar claves privadas ni datos financieros personales en este sitio.'
                  : 'Blessing respects your privacy. Blockchain interactions are executed directly from your Web3 wallet (such as MetaMask) on the TuxaChain network without storing private keys or personal financial data on this website.'
                : lang === 'es'
                ? 'El uso del ecosistema Blessing, sus DApps y el token Bles es responsabilidad de cada usuario. Verifica siempre la dirección oficial del contrato inteligente antes de realizar operaciones on-chain.'
                : 'Using the Blessing ecosystem, its DApps, and the Bles token is the responsibility of each user. Always verify the official smart contract address before executing on-chain operations.'}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                {lang === 'es' ? 'Entendido' : 'Understood'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ContactFooter;