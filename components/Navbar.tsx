import React, { useState } from 'react';
import { Menu, X, Globe, Sun, Moon } from 'lucide-react';
import { Language, LocaleCopy, PageId, ThemeMode } from '../types';

interface NavbarProps {
  brandName: string;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  t: LocaleCopy['nav'];
  navLinks?: Array<{ name: string; id: PageId }>;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  brandName,
  lang,
  setLang,
  theme,
  toggleTheme,
  t,
  navLinks: customNavLinks,
  currentPage,
  onNavigate,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleLang = () => {
    setLang(lang === 'es' ? 'en' : 'es');
  };

  const handleNavigation = (target: PageId) => {
    onNavigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsOpen(false);
  };

  const getHref = (id: PageId) => (id === 'home' ? '/' : `/${id}`);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, target: PageId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    handleNavigation(target);
  };

  const navLinks: Array<{ name: string; id: PageId }> = customNavLinks ?? [
    { name: t.home, id: 'home' },
    { name: t.token, id: 'token' },
    { name: t.utility, id: 'utility' },
    { name: t.games, id: 'games' },
    { name: t.exchange, id: 'exchange' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/88 dark:bg-[#070B14]/85 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 md:gap-8 h-16 md:h-20">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href={getHref(navLinks[0]?.id || 'home')}
            onClick={(e) => handleLinkClick(e, navLinks[0]?.id || 'home')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            {brandName}
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-5 xl:gap-7 min-w-0 overflow-x-auto"
          >
            {navLinks.map((link) => {
              const active = currentPage === link.id;
              return (
                <a
                  key={link.id}
                  href={getHref(link.id)}
                  onClick={(e) => handleLinkClick(e, link.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`type-nav relative py-2 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {link.name}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full transition-opacity duration-200 ${
                      active
                        ? 'opacity-100 bg-[var(--accent-primary)]'
                        : 'opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme + Language Switcher & Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              title={theme === 'dark' ? 'Tema Claro / Light Mode' : 'Tema Oscuro / Dark Mode'}
              className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleLang}
              aria-label="Cambiar idioma"
              className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>{lang === 'es' ? 'ES' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Abrir menú"
              aria-expanded={isOpen}
              className="lg:hidden h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="lg:hidden bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => {
              const active = currentPage === link.id;
              return (
                <a
                  key={link.id}
                  href={getHref(link.id)}
                  onClick={(e) => handleLinkClick(e, link.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`block w-full text-left px-4 py-3 rounded-lg text-base font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-100 dark:bg-slate-800/80 text-[var(--accent-text)] font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;