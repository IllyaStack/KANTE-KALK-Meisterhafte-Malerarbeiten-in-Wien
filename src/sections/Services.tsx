import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { services } from '../data/content';
import { Reveal, SectionHead } from '../components/ui';

export function Services() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const s = services[active];

  return (
    <section id="leistungen" className="bg-kalk py-24 lg:py-36" aria-labelledby="leistungen-title">
      <div className="container-x">
        <SectionHead
          index="01"
          label="Leistungen"
          title={<span id="leistungen-title">Handwerk für Wand, Decke und Fassade.</span>}
          intro="Fünf Disziplinen, ein Anspruch: präzise Kanten, ruhige Flächen und Materialien, die zum Bestand passen – vom Gemeindebau bis zur Gründerzeitvilla."
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden bg-sand">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={s.id}
                  src={s.image}
                  alt={s.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
              <span className="label absolute bottom-4 left-4 bg-kalk/90 px-2.5 py-1.5">{s.no} — {s.title}</span>
            </div>
          </div>

          <ul className="lg:col-span-7 lg:pl-8">
            {services.map((sv, i) => {
              const open = i === active;
              return (
                <li key={sv.id} className="border-t border-graphit/15 last:border-b">
                  <Reveal delay={i * 0.04}>
                    <h3 className="m-0">
                      <button
                        type="button"
                        className="group flex w-full items-baseline gap-6 py-7 text-left"
                        aria-expanded={open}
                        aria-controls={`svc-${sv.id}`}
                        onClick={() => setActive(i)}
                        onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setActive(i)}
                      >
                        <span className={`font-sans text-xs transition-colors ${open ? 'text-ziegel' : 'text-graphit/40'}`}>{sv.no}</span>
                        <span className={`flex-1 font-serif text-3xl font-light transition-colors sm:text-4xl ${open ? 'text-graphit' : 'text-graphit/55 group-hover:text-graphit'}`}>
                          {sv.title}
                        </span>
                        {open ? <Minus size={18} strokeWidth={1.5} aria-hidden /> : <Plus size={18} strokeWidth={1.5} aria-hidden />}
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={`svc-${sv.id}`}
                          initial={reduce ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-6 pb-8 pl-0 sm:grid-cols-[1fr_auto] sm:pl-12">
                            <div>
                              <p className="max-w-lg leading-relaxed text-graphit/75">{sv.lead}</p>
                              <ul className="mt-5 space-y-2 text-sm">
                                {sv.points.map((p) => (
                                  <li key={p} className="flex items-center gap-3">
                                    <span className="h-px w-4 bg-ziegel" aria-hidden />
                                    {p}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <img src={sv.image} alt={sv.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover lg:hidden sm:w-56" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
