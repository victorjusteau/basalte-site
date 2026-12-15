// Ratios de coût de travaux (€ HT / m² de surface de plancher), fourchette basse et haute.
export const programmes = {
  collectif: { label: 'Logement collectif', low: 1700, high: 2600 },
  maison: { label: 'Maison individuelle', low: 1500, high: 2300 },
  bureaux: { label: 'Bureaux', low: 1900, high: 2900 },
  equip: { label: 'Équipement public', low: 2100, high: 3200 },
  rehab: { label: 'Réhabilitation', low: 900, high: 1900 },
  act: { label: "Bâtiment d'activité", low: 700, high: 1200 },
} as const;

export type ProgrammeKey = keyof typeof programmes;

export const finishes = {
  eco: { label: 'Économiques', factor: 0.88 },
  std: { label: 'Standard', factor: 1 },
  pre: { label: 'Soignées', factor: 1.3 },
} as const;

export type FinishKey = keyof typeof finishes;

export const lots = [
  { label: 'Gros œuvre', share: 0.42, color: 'currentColor' },
  { label: 'Clos couvert', share: 0.2, color: '#8a8a8a' },
  { label: 'Second œuvre', share: 0.24, color: '#bdbdbd' },
  { label: 'Lots techniques', share: 0.14, color: '#dcdcdc' },
];

const REHAB_SHARES = [0.25, 0.25, 0.32, 0.18];

export type Estimate = { low: number; high: number; median: number; perM2: number; months: number; shares: number[] };

const round1000 = (v: number) => Math.round(v / 1000) * 1000;

export function estimate(p: ProgrammeKey, surface: number, levels: number, finish: FinishKey): Estimate {
  const prog = programmes[p];
  const heightFactor = 1 + Math.max(0, levels - 3) * 0.025;
  const scaleFactor = surface > 3000 ? 0.95 : surface < 150 ? 1.08 : 1;
  const k = finishes[finish].factor * heightFactor * scaleFactor * surface;
  const low = prog.low * k;
  const high = prog.high * k;
  const median = (low + high) / 2;
  return {
    low: round1000(low),
    high: round1000(high),
    median: round1000(median),
    perM2: Math.round(median / surface),
    months: Math.round(4 + Math.sqrt(surface) / 5 + levels * 0.7),
    shares: p === 'rehab' ? REHAB_SHARES : lots.map((l) => l.share),
  };
}

export const eur = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
