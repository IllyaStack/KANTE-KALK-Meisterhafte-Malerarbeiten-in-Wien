import { projects } from '../data/content';
import { BeforeAfter } from '../components/BeforeAfter';
import { Reveal, SectionHead } from '../components/ui';

export function Projects() {
  return (
    <section id="projekte" className="plaster plaster-dark bg-graphit py-24 text-kalk lg:py-36" aria-labelledby="projekte-title">
      <div className="container-x">
        <SectionHead
          dark
          index="02"
          label="Projekte"
          title={<span id="projekte-title">Vorher, nachher – und dazwischen viel Sorgfalt.</span>}
          intro="Eine Auswahl typischer Aufgaben aus Wohnung, Fassade und Gewerbe. Ziehen Sie den Regler, um den Ausgangszustand zu sehen."
        />

        <div className="mt-16 grid gap-x-12 gap-y-20 lg:mt-24 lg:grid-cols-12">
          {projects.map((p, i) => {
            const layout = [
              'lg:col-span-8',
              'lg:col-span-4 lg:mt-48',
              'lg:col-span-5',
              'lg:col-span-7 lg:mt-24',
            ][i % 4];
            const aspect = i === 1 ? 'aspect-[4/5]' : 'aspect-[3/2]';
            return (
              <Reveal key={p.id} className={layout}>
                <article aria-labelledby={`${p.id}-t`}>
                  <BeforeAfter before={p.before} after={p.after} alt={p.alt} className={aspect} />
                  <div className="mt-6 grid gap-4 border-t border-kalk/15 pt-5 sm:grid-cols-[auto_1fr] sm:gap-8">
                    <span className="font-serif text-sm italic text-sand">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="label text-salbei">
                        {p.category} · {p.place}
                      </p>
                      <h3 id={`${p.id}-t`} className="mt-2 text-2xl sm:text-3xl">
                        {p.title}
                      </h3>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-kalk/65">{p.scope}</p>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-20 max-w-2xl border-l border-ziegel pl-4 text-xs leading-relaxed text-kalk/50">
          Hinweis: Alle Projektbilder sind illustrative Visualisierungen für diese Demo-Website. Sie zeigen keine realen Kundenaufträge.
        </p>
      </div>
    </section>
  );
}
