/**
 * Demo-Kalkulation. Alle Sätze sind fiktive Beispielwerte und keine verbindlichen Preise.
 * Werte hier anpassen, um die Berechnung zu konfigurieren.
 */
export const demoRates = {
  wallPerM2: [9, 13] as [number, number], // € / m² Wandfläche, 2 Anstriche
  ceilingPerM2: [10, 14] as [number, number], // € / m² Deckenfläche
  setupFlat: [180, 280] as [number, number], // Anfahrt, Abdecken, Abkleben
  openingsShare: 0.15, // Abzug für Fenster & Türen
  conditionFactor: { gut: 1, mittel: 1.25, schlecht: 1.6 } as Record<WallCondition, number>,
  highCeilingFrom: 3.2, // ab dieser Raumhöhe Zuschlag (Gerüst/Leitern)
  highCeilingSurcharge: 0.15,
  extraColorSurcharge: 0.06, // je zusätzlichem Farbton
  expressDays: 14, // Wunschtermin innerhalb dieser Tage = Expresszuschlag
  expressSurcharge: 0.1,
  vat: 0.2,
};

export type WallCondition = 'gut' | 'mittel' | 'schlecht';

export const conditionLabels: Record<WallCondition, string> = {
  gut: 'Gut – nur streichen',
  mittel: 'Mittel – kleine Risse & Löcher',
  schlecht: 'Schlecht – größere Schäden, spachteln',
};

export type EstimateInput = {
  area: number;
  rooms: number;
  height: number;
  condition: WallCondition;
  ceiling: boolean;
  colors: number;
  date: string;
};

export type EstimateLine = { label: string; min: number; max: number };

export type EstimateResult = {
  wallArea: number;
  ceilingArea: number;
  lines: EstimateLine[];
  min: number;
  max: number;
  express: boolean;
};

const round = (n: number, step = 10) => Math.round(n / step) * step;

export function daysUntil(date: string): number | null {
  if (!date) return null;
  const target = new Date(date + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function calculateEstimate(input: EstimateInput, r = demoRates): EstimateResult {
  const rooms = Math.max(1, input.rooms);
  const avgRoom = input.area / rooms;
  const perimeter = 4 * Math.sqrt(avgRoom);
  const wallArea = rooms * perimeter * input.height * (1 - r.openingsShare);
  const ceilingArea = input.ceiling ? input.area * 0.95 : 0;
  const cond = r.conditionFactor[input.condition];

  const lines: EstimateLine[] = [];
  lines.push({
    label: `Wandflächen ca. ${Math.round(wallArea)} m²`,
    min: wallArea * r.wallPerM2[0],
    max: wallArea * r.wallPerM2[1],
  });
  if (cond > 1) {
    const base = lines[0];
    lines.push({
      label: `Untergrundvorbereitung (+${Math.round((cond - 1) * 100)} %)`,
      min: base.min * (cond - 1),
      max: base.max * (cond - 1),
    });
  }
  if (input.ceiling) {
    lines.push({
      label: `Decken ca. ${Math.round(ceilingArea)} m²`,
      min: ceilingArea * r.ceilingPerM2[0] * Math.min(cond, 1.25),
      max: ceilingArea * r.ceilingPerM2[1] * Math.min(cond, 1.25),
    });
  }
  const subMin = lines.reduce((s, l) => s + l.min, 0);
  const subMax = lines.reduce((s, l) => s + l.max, 0);

  if (input.height >= r.highCeilingFrom) {
    lines.push({
      label: `Raumhöhe ab ${r.highCeilingFrom.toLocaleString('de-AT')} m (+${r.highCeilingSurcharge * 100} %)`,
      min: subMin * r.highCeilingSurcharge,
      max: subMax * r.highCeilingSurcharge,
    });
  }
  if (input.colors > 1) {
    const f = (input.colors - 1) * r.extraColorSurcharge;
    lines.push({
      label: `${input.colors - 1} zusätzliche Farbtöne (+${Math.round(f * 100)} %)`,
      min: subMin * f,
      max: subMax * f,
    });
  }
  const d = daysUntil(input.date);
  const express = d !== null && d >= 0 && d < r.expressDays;
  if (express) {
    lines.push({
      label: `Kurzfristiger Termin (+${r.expressSurcharge * 100} %)`,
      min: subMin * r.expressSurcharge,
      max: subMax * r.expressSurcharge,
    });
  }
  lines.push({ label: 'Anfahrt, Abdecken & Abkleben', min: r.setupFlat[0], max: r.setupFlat[1] });

  const net = lines.reduce((a, l) => ({ min: a.min + l.min, max: a.max + l.max }), { min: 0, max: 0 });
  lines.push({ label: `USt. ${r.vat * 100} %`, min: net.min * r.vat, max: net.max * r.vat });

  return {
    wallArea,
    ceilingArea,
    lines: lines.map((l) => ({ ...l, min: round(l.min), max: round(l.max) })),
    min: round(net.min * (1 + r.vat), 50),
    max: round(net.max * (1 + r.vat), 50),
    express,
  };
}

export const formatEuro = (n: number) =>
  new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
