import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({
  index,
  label,
  title,
  intro,
  dark = false,
}: {
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  dark?: boolean;
}) {
  return (
    <Reveal className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-3">
        <p className={`label flex items-center gap-3 ${dark ? 'text-sand' : 'text-ziegel'}`}>
          <span className="font-serif text-base tracking-normal normal-case">{index}</span>
          <span className={`h-px w-10 ${dark ? 'bg-sand/50' : 'bg-ziegel/50'}`} aria-hidden />
          {label}
        </p>
      </div>
      <div className="lg:col-span-9">
        <h2 className="text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{title}</h2>
        {intro && <p className={`mt-6 max-w-2xl text-lg leading-relaxed ${dark ? 'text-kalk/70' : 'text-graphit/70'}`}>{intro}</p>}
      </div>
    </Reveal>
  );
}

export function DemoBadge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`label inline-flex items-center gap-2 border border-ziegel/60 px-2.5 py-1 text-ziegel ${className}`}>
      <span className="h-1.5 w-1.5 bg-ziegel" aria-hidden />
      {children}
    </span>
  );
}
