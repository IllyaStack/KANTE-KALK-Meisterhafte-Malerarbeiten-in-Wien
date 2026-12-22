import { Reveal, SectionHead } from '../components/ui';
import { asset } from '../lib/asset';

export function About() {
  return (
    <section id="ueber-uns" className="plaster bg-kalk py-24 lg:py-36" aria-labelledby="ueber-uns-title">
      <div className="container-x">
        <SectionHead
          index="05"
          label="Über uns"
          title={
            <span id="ueber-uns-title">
              Ruhige Räume beginnen mit <em className="text-ziegel">sauberer</em> Vorbereitung.
            </span>
          }
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-6">
            <p className="font-serif text-2xl leading-snug font-light sm:text-3xl">
              Kante &amp; Kalk steht als fiktives Wiener Maleratelier für eine Arbeitsweise, die man erst sieht, wenn das Licht schräg über die Wand fällt.
            </p>
            <p className="mt-6 leading-relaxed text-graphit/75">
              Statt schneller Überstriche setzen wir auf durchdachte Untergrundvorbereitung, mineralische und emissionsarme Anstrichsysteme sowie klare Absprachen. Ob Altbauwohnung mit Stuckprofil, Gründerzeitfassade oder ruhiger Gewerberaum – jedes Projekt wird staubarm abgeklebt, sorgfältig gespachtelt und pünktlich übergeben.
            </p>

            <dl className="mt-12 grid grid-cols-1 gap-6 border-t border-graphit/15 pt-8 sm:grid-cols-3">
              {[
                ['Vorbereitung', 'Sorgfältiges Abkleben von Böden, Beschlägen und Leisten vor dem ersten Strich.'],
                ['Materialwahl', 'Diffusionsoffene Kalk-, Silikat- und matte Dispersionsfarben ohne unnötige Lösemittel.'],
                ['Verlässlichkeit', 'Klare Zeitfenster, transparente Kommunikation und besenreine Baustellenübergabe.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <dt className="label text-ziegel">{t}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-graphit/70">{d}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.12} className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
            <figure>
              <div className="aspect-[3/4] overflow-hidden bg-sand">
                <img
                  src={asset('images/service-putz.jpg')}
                  alt="Hand mit Glättkelle beim präzisen Auftragen von mineralischem Putz"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs text-graphit/60">Mineralischer Putzauftrag mit der Stahlkelle</figcaption>
            </figure>
            <figure className="sm:mt-12">
              <div className="aspect-[3/4] overflow-hidden bg-sand">
                <img
                  src={asset('images/service-innen.jpg')}
                  alt="Frisch gestrichene Altbauecke mit Farbroller in warmem Kalkweiß"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs text-graphit/60">Ruhige Übergänge an Stuck und Laibung</figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
