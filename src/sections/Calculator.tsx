import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  calculateEstimate,
  conditionLabels,
  demoRates,
  formatEuro,
  type EstimateInput,
  type EstimateResult,
  type WallCondition,
} from '../lib/estimate';
import { DemoBadge, Reveal, SectionHead } from '../components/ui';

type Props = {
  value: EstimateInput;
  onChange: (next: EstimateInput) => void;
  onTransfer: (input: EstimateInput, result: EstimateResult) => void;
};

export const defaultEstimateInput: EstimateInput = {
  area: 75,
  rooms: 3,
  height: 2.8,
  condition: 'mittel',
  ceiling: true,
  colors: 2,
  date: '',
};

export function Calculator({ value, onChange, onTransfer }: Props) {
  const result = calculateEstimate(value);
  const set = <K extends keyof EstimateInput>(k: K, v: EstimateInput[K]) => onChange({ ...value, [k]: v });

  const today = new Date().toISOString().split('T')[0];

  return (
    <section id="kostenrechner" className="bg-sand/45 py-24 lg:py-36" aria-labelledby="kostenrechner-title">
      <div className="container-x">
        <SectionHead
          index="04"
          label="Kostenrechner"
          title={
            <span id="kostenrechner-title">
              Transparente <em className="text-ziegel">Orientierung</em> vorab.
            </span>
          }
          intro="Berechnen Sie eine unverbindliche Kostenspanne auf Basis fiktiver Demo-Richtwerte. Alle Eingaben lassen sich direkt in das Anfrageformular übernehmen."
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="space-y-10 lg:col-span-7">
            {/* Wohnfläche */}
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="calc-area" className="label text-graphit/70">
                  Wohn- / Nutzfläche
                </label>
                <span className="font-serif text-3xl">{value.area} m²</span>
              </div>
              <input
                id="calc-area"
                type="range"
                min={20}
                max={260}
                step={5}
                value={value.area}
                onChange={(e) => set('area', Number(e.target.value))}
                style={{ '--p': `${((value.area - 20) / 240) * 100}%` } as React.CSSProperties}
                className="range mt-4"
              />
              <div className="mt-2 flex justify-between text-xs text-graphit/50">
                <span>20 m²</span>
                <span>260 m²</span>
              </div>
            </div>

            {/* Räume & Raumhöhe */}
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="calc-rooms" className="label text-graphit/70">
                    Anzahl Räume
                  </label>
                  <span className="font-serif text-2xl">{value.rooms}</span>
                </div>
                <input
                  id="calc-rooms"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={value.rooms}
                  onChange={(e) => set('rooms', Number(e.target.value))}
                  style={{ '--p': `${((value.rooms - 1) / 9) * 100}%` } as React.CSSProperties}
                  className="range mt-4"
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="calc-height" className="label text-graphit/70">
                    Raumhöhe
                  </label>
                  <span className="font-serif text-2xl">{value.height.toLocaleString('de-AT', { minimumFractionDigits: 1 })} m</span>
                </div>
                <input
                  id="calc-height"
                  type="range"
                  min={2.4}
                  max={4.2}
                  step={0.1}
                  value={value.height}
                  onChange={(e) => set('height', Number(e.target.value))}
                  style={{ '--p': `${((value.height - 2.4) / 1.8) * 100}%` } as React.CSSProperties}
                  className="range mt-4"
                />
              </div>
            </div>

            {/* Wandzustand */}
            <fieldset>
              <legend className="label mb-4 text-graphit/70">Wandzustand</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(conditionLabels) as WallCondition[]).map((key) => {
                  const active = value.condition === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => set('condition', key)}
                      aria-pressed={active}
                      className={`border p-4 text-left text-sm transition-colors ${active ? 'border-graphit bg-graphit text-kalk' : 'border-graphit/20 bg-kalk/60 text-graphit hover:border-graphit/50'}`}
                    >
                      <span className="label block text-[0.65rem] opacity-70">{key}</span>
                      <span className="mt-1.5 block leading-snug">{conditionLabels[key].split(' – ')[1]}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Deckenanstrich, Farbtöne, Wunschtermin */}
            <div className="grid gap-8 border-t border-graphit/15 pt-8 sm:grid-cols-3">
              <div>
                <span className="label block text-graphit/70">Decken streichen</span>
                <div className="mt-3 flex gap-2">
                  {[
                    { label: 'Ja', val: true },
                    { label: 'Nein', val: false },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => set('ceiling', opt.val)}
                      aria-pressed={value.ceiling === opt.val}
                      className={`flex-1 border py-2.5 text-sm transition-colors ${value.ceiling === opt.val ? 'border-graphit bg-graphit text-kalk' : 'border-graphit/20 bg-kalk/60 hover:border-graphit/50'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="calc-colors" className="label block text-graphit/70">
                  Anzahl Farbtöne
                </label>
                <div className="mt-3 flex items-center border border-graphit/20 bg-kalk/60">
                  <button
                    type="button"
                    aria-label="Weniger Farbtöne"
                    className="px-4 py-2.5 text-lg hover:bg-graphit/5"
                    onClick={() => set('colors', Math.max(1, value.colors - 1))}
                  >
                    −
                  </button>
                  <input
                    id="calc-colors"
                    type="number"
                    min={1}
                    max={8}
                    value={value.colors}
                    onChange={(e) => set('colors', Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                    className="w-full bg-transparent py-2 text-center font-serif text-xl focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Mehr Farbtöne"
                    className="px-4 py-2.5 text-lg hover:bg-graphit/5"
                    onClick={() => set('colors', Math.min(8, value.colors + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="calc-date" className="label block text-graphit/70">
                  Wunschtermin
                </label>
                <input
                  id="calc-date"
                  type="date"
                  min={today}
                  value={value.date}
                  onChange={(e) => set('date', e.target.value)}
                  className="field mt-1.5"
                />
                {result.express && (
                  <p className="mt-1.5 text-xs text-ziegel">
                    Kurzfristig (&lt; {demoRates.expressDays} Tage): +{demoRates.expressSurcharge * 100} % Demo-Zuschlag
                  </p>
                )}
              </div>
            </div>
          </Reveal>

          {/* Ergebnisbox */}
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="sticky top-28 border border-graphit/15 bg-kalk p-8 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="label text-graphit/55">Geschätzte Preisspanne</span>
                <DemoBadge>Demo-Kalkulation</DemoBadge>
              </div>

              <p className="mt-5 font-serif text-4xl font-light sm:text-5xl" aria-live="polite">
                {formatEuro(result.min)} – {formatEuro(result.max)}
              </p>
              <p className="mt-2 text-xs text-graphit/60">
                Richtwert inkl. 20 % USt. · geschätzte Wandfläche ca. {Math.round(result.wallArea)} m²
                {value.ceiling ? `, Decke ca. ${Math.round(result.ceilingArea)} m²` : ''}
              </p>

              <dl className="mt-8 space-y-3 border-t border-graphit/15 pt-6 text-sm">
                {result.lines.map((line) => (
                  <div key={line.label} className="flex items-baseline justify-between gap-4">
                    <dt className="text-graphit/75">{line.label}</dt>
                    <dd className="shrink-0 font-medium tabular-nums">
                      {formatEuro(line.min)} – {formatEuro(line.max)}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 space-y-3 border-t border-graphit/15 pt-6">
                <button type="button" className="btn-primary w-full" onClick={() => onTransfer(value, result)}>
                  Daten in Anfrage übernehmen <ArrowRight size={16} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(defaultEstimateInput)}
                  className="label flex w-full items-center justify-center gap-2 py-2.5 text-graphit/60 hover:text-graphit"
                >
                  <RotateCcw size={13} aria-hidden /> Zurücksetzen
                </button>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-graphit/55">
                Unverbindliche Beispielrechnung mit fiktiven Richtsätzen. Ein verbindliches Angebot erfolgt erst nach kostenloser Besichtigung vor Ort.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
