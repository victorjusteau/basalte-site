import type { Project } from '@/lib/data';

/** Élévation schématique de la façade principale, au trait. Échelle : 1 niveau ≈ 3 m. */
export default function Elevation({ p }: { p: Project }) {
  const W = 1000, lh = 34, H = p.levels * lh;
  const bw = Math.min(66, 760 / p.bays), fw = p.bays * bw, x0 = (W - fw) / 2;
  const site = p.status === 'En chantier';
  const gy = 40 + H + (site ? 80 : 0), top = gy - H;
  const sw = { stroke: 'currentColor', fill: 'none' } as const;
  const cells: React.ReactNode[] = [];
  for (let l = 0; l < p.levels; l++) {
    for (let b = 0; b < p.bays; b++) {
      const x = x0 + b * bw, y = gy - (l + 1) * lh, k = `${l}-${b}`;
      if (p.category === 'Bureaux') cells.push(<line key={k} x1={x + bw / 2} y1={y} x2={x + bw / 2} y2={y + lh} {...sw} strokeWidth={b % 2 ? 0.5 : 1.4} />);
      else if (l > 0) {
        cells.push(<rect key={k} x={x + bw * 0.22} y={y + lh * 0.22} width={bw * 0.56} height={lh * 0.62} {...sw} strokeWidth={0.7} />);
        if (!site && b % 3 === 1) cells.push(<line key={k + 'b'} x1={x + 2} y1={y + lh - 0.5} x2={x + bw - 2} y2={y + lh - 0.5} {...sw} strokeWidth={2.2} />);
      }
    }
  }
  const cx = x0 + fw + 60;
  return (
    <svg viewBox={`0 0 ${W} ${gy + 40}`} role="img" aria-label={`Élévation schématique de ${p.name}`}>
      <line x1={40} y1={gy} x2={W - 40} y2={gy} {...sw} strokeWidth={2} />
      <rect x={x0} y={top} width={fw} height={H} {...sw} strokeWidth={1.5} />
      {Array.from({ length: p.levels - 1 }, (_, i) => (
        <line key={i} x1={x0} y1={gy - (i + 1) * lh} x2={x0 + fw} y2={gy - (i + 1) * lh} {...sw} strokeWidth={0.8} />
      ))}
      {cells}
      {p.category === 'Bureaux' && (
        <>
          <rect x={x0 + fw * 0.3} y={top - 26} width={fw * 0.4} height={26} {...sw} />
          <line x1={x0 + 8} y1={top - 5} x2={x0 + fw - 8} y2={top - 5} {...sw} strokeWidth={0.7} strokeDasharray="10 6" />
        </>
      )}
      {site && (
        <>
          <line x1={cx} y1={gy} x2={cx} y2={top - 70} {...sw} strokeWidth={2} />
          <line x1={cx - 300} y1={top - 60} x2={cx + 90} y2={top - 60} {...sw} strokeWidth={2} />
          <line x1={cx} y1={top - 70} x2={cx - 300} y2={top - 60} {...sw} strokeWidth={0.6} />
          <line x1={cx - 160} y1={top - 60} x2={cx - 160} y2={top + 10} {...sw} strokeWidth={0.6} />
          <rect x={cx + 60} y={top - 56} width={26} height={16} fill="currentColor" />
        </>
      )}
      <line x1={x0} y1={gy + 8} x2={x0 + 113} y2={gy + 8} {...sw} />
      <text x={x0} y={gy + 26} fontSize={14} fill="currentColor">0</text>
      <text x={x0 + 117} y={gy + 26} fontSize={14} fill="currentColor">10 m</text>
    </svg>
  );
}
