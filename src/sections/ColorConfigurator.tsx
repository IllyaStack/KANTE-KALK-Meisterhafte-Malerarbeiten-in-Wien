import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, SplitSquareHorizontal } from 'lucide-react';
import { wallColors, type WallColor } from '../data/content';
import { DemoBadge, Reveal, SectionHead } from '../components/ui';
import { asset } from '../lib/asset';

const ROOM = asset('images/config-room.jpg');
const MASK = asset('images/config-mask.png');

type Prepared = {
  w: number;
  h: number;
  base: Uint8ClampedArray; // Originalfoto
  shade: Float32Array; // relative Helligkeit der Wand (Licht, Schatten, Struktur)
  alpha: Float32Array; // ausgerichtete Wandmaske 0..1
};

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
const toLin = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (v: number) => {
  const c = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(c * 255)));
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

/** Bereitet Foto + Maske einmalig vor: Helligkeitskarte im linearen Farbraum relativ zum Wand-Median. */
async function prepare(): Promise<Prepared> {
  const [room, mask] = await Promise.all([loadImage(ROOM), loadImage(MASK)]);
  const w = room.naturalWidth;
  const h = room.naturalHeight;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(room, 0, 0, w, h);
  const base = ctx.getImageData(0, 0, w, h).data;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(mask, 0, 0, w, h);
  const m = ctx.getImageData(0, 0, w, h).data;

  const n = w * h;
  const alpha = new Float32Array(n);
  const lumin = new Float32Array(n);
  const samples: number[] = [];
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    alpha[i] = m[p] / 255;
    // Luminanz im linearen Raum – unabhängig vom Farbton der Ausgangswand
    const L = 0.2126 * toLin(base[p]) + 0.7152 * toLin(base[p + 1]) + 0.0722 * toLin(base[p + 2]);
    lumin[i] = L;
    if (alpha[i] > 0.98 && i % 7 === 0) samples.push(L);
  }
  samples.sort((a, b) => a - b);
  const ref = samples[Math.floor(samples.length * 0.6)] || 0.2;
  const shade = new Float32Array(n);
  for (let i = 0; i < n; i++) shade[i] = lumin[i] / ref;
  return { w, h, base, shade, alpha };
}

/** Multiplikative Mischung: Zielfarbe × Schattierung, weiche Kanten über Alpha der Maske. */
function render(ctx: CanvasRenderingContext2D, p: Prepared, hex: string) {
  const [r, g, b] = hexToRgb(hex).map(toLin);
  const out = ctx.createImageData(p.w, p.h);
  const o = out.data;
  const { base, shade, alpha } = p;
  for (let i = 0, k = 0; i < alpha.length; i++, k += 4) {
    const a = alpha[i];
    if (a < 0.004) {
      o[k] = base[k];
      o[k + 1] = base[k + 1];
      o[k + 2] = base[k + 2];
    } else {
      // Glanzlichter leicht komprimieren, damit helle Farben nicht ausbrennen
      const s0 = shade[i];
      const s = s0 > 1 ? 1 + (s0 - 1) * 0.75 : s0;
      const nr = toSrgb(r * s);
      const ng = toSrgb(g * s);
      const nb = toSrgb(b * s);
      o[k] = base[k] + (nr - base[k]) * a;
      o[k + 1] = base[k + 1] + (ng - base[k + 1]) * a;
      o[k + 2] = base[k + 2] + (nb - base[k + 2]) * a;
    }
    o[k + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
}

export function ColorConfigurator({ onChoose }: { onChoose: (c: WallColor) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const prepared = useRef<Prepared | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [color, setColor] = useState<WallColor>(wallColors[2]);
  const [compare, setCompare] = useState(false);

  // Lazy: erst vorbereiten, wenn der Abschnitt in die Nähe des Viewports kommt
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setState('loading');
          prepare()
            .then((p) => {
              prepared.current = p;
              setState('ready');
            })
            .catch(() => setState('error'));
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const p = prepared.current;
    const c = canvasRef.current;
    if (state !== 'ready' || !p || !c) return;
    c.width = p.w;
    c.height = p.h;
    render(c.getContext('2d')!, p, color.hex);
  }, [state, color]);

  return (
    <section id="farbkonfigurator" className="plaster bg-kalk py-24 lg:py-36" aria-labelledby="farbkonfigurator-title">
      <div className="container-x">
        <SectionHead
          index="03"
          label="Farbkonfigurator"
          title={
            <span id="farbkonfigurator-title">
              Farbe sehen, <em className="text-ziegel">bevor</em> der Pinsel ansetzt.
            </span>
          }
          intro="Wählen Sie einen Farbton – Licht, Schatten, Putzstruktur und Möbel bleiben erhalten. Die Darstellung wird direkt in Ihrem Browser berechnet."
        />

        <div ref={wrapRef} className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-8">
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden bg-sand">
                <img
                  src={ROOM}
                  alt="Wohnzimmer im Wiener Altbau mit Sofa, Stehlampe und Sideboard"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label={`Wohnzimmer mit Wandfarbe ${color.name}`}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === 'ready' && !compare ? 'opacity-100' : 'opacity-0'}`}
                />
                {state === 'loading' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-kalk/40">
                    <Loader2 className="animate-spin text-graphit" aria-label="Visualisierung wird geladen" />
                  </div>
                )}
                {state === 'error' && (
                  <p className="absolute inset-x-0 bottom-0 bg-graphit p-4 text-sm text-kalk">
                    Die Visualisierung konnte nicht geladen werden.
                  </p>
                )}
                <button
                  type="button"
                  onPointerDown={() => setCompare(true)}
                  onPointerUp={() => setCompare(false)}
                  onPointerLeave={() => setCompare(false)}
                  onPointerCancel={() => setCompare(false)}
                  onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setCompare(true)}
                  onKeyUp={() => setCompare(false)}
                  onContextMenu={(e) => e.preventDefault()}
                  className="label absolute bottom-4 right-4 flex items-center gap-2 bg-kalk/90 px-3 py-2.5 text-graphit backdrop-blur-sm"
                  style={{ touchAction: 'none' }}
                  aria-pressed={compare}
                >
                  <SplitSquareHorizontal size={14} aria-hidden /> Original halten
                </button>
              </div>
              <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-graphit/60">
                <span>Visualisierung · Farbwirkung am Bildschirm kann vom realen Anstrich abweichen.</span>
                <DemoBadge>Demo-Farbtöne</DemoBadge>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-4">
            <div className="flex h-full flex-col">
              <p className="label text-graphit/50">Gewählter Farbton</p>
              <p className="mt-3 font-serif text-4xl font-light" aria-live="polite">
                {color.name}
              </p>
              <p className="mt-1 text-sm text-graphit/60">
                {color.code} · {color.hex}
              </p>

              <fieldset className="mt-10">
                <legend className="label mb-4 text-graphit/50">Wandfarbe wählen</legend>
                <div className="grid grid-cols-4 gap-3">
                  {wallColors.map((c) => {
                    const active = c.hex === color.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setColor(c)}
                        aria-pressed={active}
                        aria-label={`${c.name} (${c.code})`}
                        className="group text-left"
                      >
                        <span
                          className={`relative block aspect-square border transition-all duration-300 ${active ? 'border-graphit ring-1 ring-graphit ring-offset-2 ring-offset-kalk' : 'border-graphit/15 group-hover:border-graphit/50'}`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && (
                            <Check
                              size={16}
                              className={`absolute bottom-1.5 right-1.5 ${['#3E4141', '#6F7556', '#BA492F'].includes(c.hex) ? 'text-kalk' : 'text-graphit'}`}
                              aria-hidden
                            />
                          )}
                        </span>
                        <span className="mt-2 block truncate text-xs text-graphit/70">{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-auto pt-10">
                <button type="button" className="btn-ghost w-full" onClick={() => onChoose(color)}>
                  Farbton in Anfrage übernehmen
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
