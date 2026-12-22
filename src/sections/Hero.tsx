import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { BeforeAfter } from '../components/BeforeAfter';
import { asset } from '../lib/asset';

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (d: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section id="top" className="plaster relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24" aria-labelledby="hero-title">
      <div className="container-x grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5 lg:pb-6">
          <motion.p {...fade(0)} className="label flex items-center gap-3 text-ziegel">
            <span className="h-px w-10 bg-ziegel/60" aria-hidden /> Malerarbeiten · Wien &amp; NÖ
          </motion.p>
          <motion.h1 {...fade(0.08)} id="hero-title" className="mt-8 text-[3.2rem] leading-[0.95] sm:text-7xl xl:text-[6.4rem]">
            Neue Farbe.
            <br />
            <em className="font-light text-ziegel">Neues</em> Zuhause.
          </motion.h1>
          <motion.p {...fade(0.16)} className="mt-8 max-w-md text-lg leading-relaxed text-graphit/75">
            Professionelle Malerarbeiten für Wohnungen, Häuser und Gewerbeflächen in Wien und Niederösterreich.
          </motion.p>
          <motion.div {...fade(0.24)} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href="#kostenrechner" className="btn-primary">
              Kostenloses Angebot anfragen <ArrowRight size={16} aria-hidden />
            </a>
            <a href="#projekte" className="btn-ghost">
              Unsere Projekte <ArrowDownRight size={16} aria-hidden />
            </a>
          </motion.div>
        </div>

        <motion.div
          className="lg:col-span-7"
          initial={reduce ? false : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
          animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 1.3, delay: 0.1, ease: [0.65, 0, 0.35, 1] }}
        >
          <BeforeAfter
            before={asset('images/hero-before.jpg')}
            after={asset('images/hero-after.jpg')}
            alt="Altbau-Wohnzimmer in Wien"
            initial={52}
            priority
            className="aspect-[4/5] sm:aspect-[3/2]"
          />
          <div className="mt-4 flex items-center justify-between gap-4 text-xs text-graphit/60">
            <span>Regler ziehen: Wohnzimmer im Wiener Altbau vor und nach der Renovierung</span>
            <span className="hidden font-serif text-sm italic sm:inline">Visualisierung</span>
          </div>
        </motion.div>
      </div>

      <div className="container-x mt-16 lg:mt-24">
        <dl className="grid grid-cols-2 border-t border-graphit/15 pt-8 text-sm md:grid-cols-4">
          {[
            ['Leistungsgebiet', 'Wien & Niederösterreich'],
            ['Besichtigung', 'Kostenlos & unverbindlich'],
            ['Materialien', 'Emissionsarm, mineralisch'],
            ['Übergabe', 'Besenrein, termingerecht'],
          ].map(([k, v]) => (
            <div key={k} className="py-3 pr-6">
              <dt className="label text-graphit/45">{k}</dt>
              <dd className="mt-2 font-serif text-lg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
