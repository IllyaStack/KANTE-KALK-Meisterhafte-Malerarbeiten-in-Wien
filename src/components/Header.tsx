import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { company, navItems } from '../data/content';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-3 ${light ? 'text-kalk' : 'text-graphit'}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" fill="currentColor" />
        <path d="M9 6v20M9 16l10-10M9 16l10 10" stroke={light ? '#242626' : '#FAF7EF'} strokeWidth="2.4" fill="none" />
        <rect x="21" y="20" width="5" height="6" fill="#BA492F" />
      </svg>
      <span className="leading-none">
        <span className="block font-serif text-lg tracking-tight">Kante &amp; Kalk</span>
        <span className="label mt-1 block text-[0.58rem] opacity-60">Malerei · Wien</span>
      </span>
    </span>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,padding] duration-500 ${scrolled || open ? 'border-b border-graphit/10 bg-kalk/92 py-3 backdrop-blur-md' : 'border-b border-transparent py-5'}`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-graphit focus:p-3 focus:text-kalk">
        Zum Inhalt springen
      </a>
      <div className="container-x flex items-center justify-between gap-6">
        <a href="#top" aria-label={`${company.name} – zur Startseite`}>
          <Logo />
        </a>
        <nav aria-label="Hauptnavigation" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="relative py-2 text-graphit/80 transition-colors hover:text-graphit after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-ziegel after:transition-transform hover:after:scale-x-100">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <a href="#kontakt" className="btn-primary hidden !px-5 !py-3 sm:inline-flex">
            Angebot anfragen
          </a>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X strokeWidth={1.5} /> : <Menu strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="plaster h-[calc(100dvh-4.5rem)] overflow-y-auto bg-kalk lg:hidden"
          >
            <ul className="container-x flex flex-col pt-8">
              {navItems.map((n, i) => (
                <li key={n.id} className="border-b border-graphit/10">
                  <a href={`#${n.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-5 py-5 font-serif text-3xl font-light">
                    <span className="font-sans text-xs text-ziegel">0{i + 1}</span>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="container-x py-10 text-sm text-graphit/70">
              <a href={company.phoneHref} className="block py-1">{company.phone}</a>
              <a href={`mailto:${company.email}`} className="block py-1">{company.email}</a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
