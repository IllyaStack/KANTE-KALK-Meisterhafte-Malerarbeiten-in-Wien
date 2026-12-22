import { useState } from 'react';
import { X } from 'lucide-react';
import { Logo } from './Header';
import { company, navItems } from '../data/content';

export function Footer() {
  const [legal, setLegal] = useState<'impressum' | 'datenschutz' | null>(null);

  return (
    <footer className="border-t border-kalk/10 bg-graphit py-16 text-kalk">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-kalk/65">
            {company.claim}. Fiktives Demonstrationsprojekt für Malerei, Putzarbeiten und Renovierung in {company.region}.
          </p>
        </div>

        <nav aria-label="Footer-Navigation" className="md:col-span-4">
          <p className="label text-kalk/45">Navigation</p>
          <ul className="mt-4 grid grid-cols-2 gap-y-2.5 text-sm text-kalk/80">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="hover:text-kalk">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="label text-kalk/45">Kontakt</p>
          <address className="mt-4 space-y-1.5 text-sm not-italic text-kalk/80">
            <p>{company.street}, {company.city}</p>
            <p>
              <a href={company.phoneHref} className="hover:text-kalk">{company.phone}</a>
            </p>
            <p>
              <a href={`mailto:${company.email}`} className="hover:text-kalk">{company.email}</a>
            </p>
          </address>
        </div>
      </div>

      <div className="container-x mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-kalk/10 pt-8 text-xs text-kalk/50">
        <p>© {new Date().getFullYear()} {company.name} · Demo-Website ohne reales Gewerbe.</p>
        <div className="flex gap-6">
          <button type="button" onClick={() => setLegal('impressum')} className="hover:text-kalk">
            Impressum
          </button>
          <button type="button" onClick={() => setLegal('datenschutz')} className="hover:text-kalk">
            Datenschutz
          </button>
        </div>
      </div>

      {legal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-graphit/80 p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-title"
          onClick={() => setLegal(null)}
        >
          <div className="max-w-lg bg-kalk p-8 text-graphit" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="legal-title" className="text-3xl">
                {legal === 'impressum' ? 'Impressum (Demo)' : 'Datenschutz (Demo)'}
              </h2>
              <button type="button" onClick={() => setLegal(null)} aria-label="Schließen" className="p-1 text-graphit/70 hover:text-graphit">
                <X size={20} />
              </button>
            </div>
            {legal === 'impressum' ? (
              <div className="mt-5 space-y-3 text-sm leading-relaxed text-graphit/80">
                <p>
                  <strong>{company.name}</strong> ist ein fiktives Unternehmen zu Demonstrationszwecken. Es besteht kein realer Meisterbetrieb und kein gewerbliches Angebot.
                </p>
                <p>
                  Musteranschrift: {company.street}, {company.city}, Österreich
                  <br />
                  Kontakt (Platzhalter): {company.email} · {company.phone}
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3 text-sm leading-relaxed text-graphit/80">
                <p>
                  Diese Demonstrationswebsite speichert und überträgt keine personenbezogenen Formulardaten an externe Server.
                </p>
                <p>
                  Alle Berechnungen im Kostenrechner, die Wandvisualisierung im Farbkonfigurator sowie Bildanhänge im Anfrageformular werden ausschließlich lokal in Ihrem Browser verarbeitet.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
