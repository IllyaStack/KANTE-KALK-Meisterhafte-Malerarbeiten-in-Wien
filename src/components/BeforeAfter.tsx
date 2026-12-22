import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';

type Props = {
  before: string;
  after: string;
  alt: string;
  beforeLabel?: string;
  afterLabel?: string;
  initial?: number;
  priority?: boolean;
  className?: string;
  sizes?: string;
};

/** Ziehbarer Vorher/Nachher-Vergleich – Maus, Touch (Pointer Events) und Tastatur. */
export function BeforeAfter({
  before,
  after,
  alt,
  beforeLabel = 'Vorher',
  afterLabel = 'Nachher',
  initial = 50,
  priority = false,
  className = '',
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const raf = useRef(0);

  const update = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const p = ((clientX - r.left) / r.width) * 100;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setPos(Math.min(100, Math.max(0, p))));
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    update(e.clientX);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) update(e.clientX);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setPos((p) => Math.max(0, p - step));
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setPos((p) => Math.min(100, p + step));
    else if (e.key === 'Home') setPos(0);
    else if (e.key === 'End') setPos(100);
    else return;
    e.preventDefault();
  };

  const loading = priority ? 'eager' : 'lazy';

  return (
    <div
      ref={ref}
      className={`group relative select-none overflow-hidden bg-sand ${dragging ? 'cursor-grabbing' : 'cursor-ew-resize'} ${className}`}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <img
        src={after}
        alt={`${alt} – ${afterLabel}`}
        loading={loading}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img
          src={before}
          alt={`${alt} – ${beforeLabel}`}
          loading={loading}
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      <span className="label pointer-events-none absolute left-4 top-4 bg-graphit/80 px-2.5 py-1.5 text-kalk backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="label pointer-events-none absolute right-4 top-4 bg-kalk/85 px-2.5 py-1.5 text-graphit backdrop-blur-sm">
        {afterLabel}
      </span>

      <div className="pointer-events-none absolute inset-y-0 w-px bg-kalk" style={{ left: `${pos}%` }}>
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Vorher-Nachher-Vergleich: ${alt}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)} % Vorher sichtbar`}
          onKeyDown={onKey}
          className={`pointer-events-auto absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-kalk bg-graphit/70 text-kalk backdrop-blur-sm transition-transform duration-200 ${dragging ? 'scale-110' : 'group-hover:scale-105'}`}
        >
          <MoveHorizontal size={20} strokeWidth={1.5} aria-hidden />
        </div>
      </div>
    </div>
  );
}
