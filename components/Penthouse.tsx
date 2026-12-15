'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { penthouse, pAspect, pSizes, pSrcSet, type PId, type PRoom } from '@/lib/penthouse';

const preload = (src: string, sizes = pSizes) => {
  const i = new Image();
  i.sizes = sizes;
  i.srcset = pSrcSet(src);
  i.src = src;
  return i.decode().catch(() => {});
};

const byId = (id: PId) => penthouse.find((r) => r.id === id)!;

function Plan({ current, onGo, onHover, big = false }: { current?: PId; onGo: (id: PId, o?: { x: number; y: number }) => void; onHover?: (id: PId | null) => void; big?: boolean }) {
  return (
    <svg viewBox="0 0 600 380" className={big ? 'phPlan big' : 'phPlan'} role="group" aria-label="Plan du penthouse">
      <rect x="12" y="12" width="576" height="356" className="w0" />
      <rect x="20" y="110" width="130" height="150" className="aux" />
      <text x="85" y="190" textAnchor="middle" className="lbl">Entrée</text>
      <rect x="330" y="280" width="240" height="70" className="pool" />
      {penthouse.map((r) => (
        <g
          key={r.id}
          className={`rm${r.id === current ? ' on' : ''}`}
          tabIndex={0}
          role="button"
          aria-label={`${r.n}. ${r.name}`}
          onClick={(e) => onGo(r.id, { x: e.clientX, y: e.clientY })}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onGo(r.id); } }}
          onPointerEnter={() => onHover?.(r.id)}
          onPointerLeave={() => onHover?.(null)}
        >
          <rect x={r.plan.x} y={r.plan.y} width={r.plan.w} height={r.plan.h} />
          <circle cx={r.plan.x + r.plan.w / 2} cy={r.plan.y + r.plan.h / 2 - (big ? 8 : 0)} r={big ? 17 : 19} />
          <text x={r.plan.x + r.plan.w / 2} y={r.plan.y + r.plan.h / 2 - (big ? 8 : 0) + 6} textAnchor="middle" className="num">{r.n}</text>
          {big && <text x={r.plan.x + r.plan.w / 2} y={r.plan.y + r.plan.h / 2 + 26} textAnchor="middle" className="lbl">{r.short}</text>}
        </g>
      ))}
    </svg>
  );
}

function Room({ r, onGo }: { r: PRoom; onGo: (id: PId, o?: { x: number; y: number }) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    let raf = 0;
    const pos = { x: 0, y: 0 };
    const layout = () => {
      const el = box.current, st = stage.current;
      if (!el || !st) return { mx: 0, my: 0 };
      const W = el.clientWidth, H = el.clientHeight;
      // la photo couvre l'écran avec 12 % de marge pour pouvoir « regarder autour »
      let w = W * 1.12, h = w / pAspect;
      if (h < H * 1.12) { h = H * 1.12; w = h * pAspect; }
      st.style.width = `${w}px`; st.style.height = `${h}px`;
      return { mx: (w - W) / 2, my: (h - H) / 2 };
    };
    let m = layout();
    const ro = new ResizeObserver(() => { m = layout(); });
    if (box.current) ro.observe(box.current);
    const onMove = (e: PointerEvent) => {
      if (!fine || drag.current) return;
      const el = box.current!;
      target.current = { x: -((e.clientX / el.clientWidth) * 2 - 1), y: -((e.clientY / el.clientHeight) * 2 - 1) };
    };
    window.addEventListener('pointermove', onMove);
    const onKey = (e: KeyboardEvent) => {
      const t = target.current;
      if (e.key === 'ArrowLeft') t.x = Math.min(1, t.x + 0.25);
      if (e.key === 'ArrowRight') t.x = Math.max(-1, t.x - 0.25);
      if (e.key === 'ArrowUp') t.y = Math.min(1, t.y + 0.25);
      if (e.key === 'ArrowDown') t.y = Math.max(-1, t.y - 0.25);
    };
    window.addEventListener('keydown', onKey);
    const tick = () => {
      const k = reduce ? 1 : 0.06;
      pos.x += (target.current.x - pos.x) * k;
      pos.y += (target.current.y - pos.y) * k;
      if (stage.current) stage.current.style.transform = `translate(-50%,-50%) translate(${pos.x * m.mx}px, ${pos.y * m.my}px)`;
      // points de passage : sur la porte s'ils sont à l'écran, sinon collés au bord avec une flèche
      const el = box.current, st = stage.current;
      if (el && st) {
        const W = el.clientWidth, H = el.clientHeight, sw = st.offsetWidth, sh = st.offsetHeight;
        const left = W / 2 - sw / 2 + pos.x * m.mx, top = H / 2 - sh / 2 + pos.y * m.my;
        const pts = r.links.map((l, i) => {
          let x = left + (l.x / 100) * sw;
          const y = Math.min(H - 150, Math.max(90, top + (l.y / 100) * sh));
          const b = spots.current[i];
          const bw = b ? b.offsetWidth : 60;
          const edge = x < 30 ? 'l' : x > W - 30 ? 'r' : '';
          if (!edge) x = Math.min(W - bw / 2 - 10, Math.max(bw / 2 + 10, x));
          return { i, x, y, edge };
        });
        // aucun indicateur ne recouvre un autre : on décale vers le bas celui qui gêne
        const boxOf = (q: (typeof pts)[number]) => {
          const el2 = spots.current[q.i];
          const w2 = el2 ? el2.offsetWidth : 60, h2 = el2 ? el2.offsetHeight : 46;
          const cx = q.edge === 'l' ? 12 + w2 / 2 : q.edge === 'r' ? W - 12 - w2 / 2 : q.x;
          return { cx, w2, h2 };
        };
        const separate = () => {
        // du bas vers le haut : en cas de chevauchement, le point du dessus remonte (les panneaux sont en bas)
        const sorted = [...pts].sort((a, b) => b.y - a.y);
        for (let k = 1; k < sorted.length; k++) {
          for (let j = 0; j < k; j++) {
            const A = boxOf(sorted[j]), B = boxOf(sorted[k]);
            const xOver = Math.abs(A.cx - B.cx) < (A.w2 + B.w2) / 2 + 8;
            const gap = (A.h2 + B.h2) / 2 + 8;
            if (xOver && sorted[j].y - sorted[k].y < gap) sorted[k].y = Math.max(90, sorted[j].y - gap);
          }
        }
        };
        // les points évitent le panneau d'infos, le mini-plan et l'en-tête (sinon ils seraient cachés dessous)
        const host = el.getBoundingClientRect();
        const obst = [...document.querySelectorAll('.phInfo, .phMini, .pht .tb')].map((o) => {
          const q = o.getBoundingClientRect();
          return { l: q.left - host.left, r: q.right - host.left, t: q.top - host.top, b: q.bottom - host.top };
        });
        const avoid = () => pts.forEach((q) => {
          const { cx, w2, h2 } = boxOf(q);
          for (const o of obst) {
            const xIn = cx + w2 / 2 > o.l && cx - w2 / 2 < o.r;
            if (xIn && q.y + h2 / 2 > o.t && q.y - h2 / 2 < o.b) {
              const up = o.t - h2 / 2 - 8, down = o.b + h2 / 2 + 8;
              q.y = up > 70 + h2 / 2 ? up : down < H - h2 / 2 ? down : q.y;
            }
          }
        });
        for (let it = 0; it < 4; it++) { separate(); avoid(); }
        pts.forEach(({ i, x, y, edge }) => {
          const b = spots.current[i];
          if (!b) return;
          const px = edge === 'l' ? 12 : edge === 'r' ? W - 12 : x;
          b.style.transform = `translate(${px}px, ${y}px) translate(${edge === 'l' ? '0' : edge === 'r' ? '-100%' : '-50%'},-50%)`;
          b.dataset.edge = edge;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('pointermove', onMove); window.removeEventListener('keydown', onKey); };
  }, [r]);

  return (
    <div
      ref={box}
      className="phRoom"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        drag.current = { x: e.clientX, y: e.clientY, tx: target.current.x, ty: target.current.y };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const el = box.current!;
        target.current = {
          x: Math.max(-1, Math.min(1, d.tx + ((e.clientX - d.x) / el.clientWidth) * 3)),
          y: Math.max(-1, Math.min(1, d.ty + ((e.clientY - d.y) / el.clientHeight) * 3)),
        };
      }}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
    >
      <div ref={stage} className="stage">
        {/* eslint-disable-next-line @next/next/no-img-element -- grande photo déplacée en continu, pas de srcset utile ici */}
        <img src={r.img} srcSet={pSrcSet(r.img)} sizes={pSizes} alt={`${r.name} : ${r.caption}`} draggable={false} decoding="async" />
      </div>
      {r.links.map((l, i) => {
        const to = byId(l.to);
        return (
          <button key={l.to} ref={(b) => { spots.current[i] = b; }} type="button" className="hs" aria-label={`Aller vers : ${to.name}`} onClick={(e) => onGo(l.to, { x: e.clientX, y: e.clientY })}>
            <span className="hn">{to.n}</span><span className="hl">{to.short}</span>
          </button>
        );
      })}
    </div>
  );
}

type View = PId | 'plan';
type Layer = { key: number; v: View; out: boolean; ox: number; oy: number };

export default function Penthouse() {
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, v: 'plan', out: false, ox: 50, oy: 50 }]);
  const [hover, setHover] = useState<PId | null>(null);
  const [info, setInfo] = useState(true);
  const seq = useRef(0);
  const curRef = useRef<View>('plan');
  const cur = layers[layers.length - 1].v;

  // Fondu enchaîné : l'ancienne vue zoome vers le point cliqué pendant que la nouvelle apparaît.
  const go = useCallback(async (v: View, o?: { x: number; y: number }) => {
    if (v === curRef.current) return;
    curRef.current = v;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (v !== 'plan') {
      await preload(byId(v).img);
      if (curRef.current !== v) return;
    }
    const ox = o ? (o.x / window.innerWidth) * 100 : 50;
    const oy = o ? (o.y / window.innerHeight) * 100 : 50;
    const key = ++seq.current;
    setLayers((ls) => [
      ...ls.filter((l) => !l.out).map((l) => ({ ...l, out: true, ox, oy })),
      { key, v, out: false, ox: 50, oy: 50 },
    ]);
    window.setTimeout(() => setLayers((ls) => ls.filter((l) => !l.out || l.key > key)), reduce ? 0 : 1050);
    setHover(null);
  }, []);

  // préchargement et décodage des photos
  useEffect(() => { penthouse.forEach((r) => { preload(r.img); }); }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') go('plan');
      const n = Number(e.key);
      if (n >= 1 && n <= penthouse.length) go(penthouse[n - 1].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const r = cur === 'plan' ? null : byId(cur);
  const preview = hover ? byId(hover) : null;

  return (
    <div className={`pht${cur === 'plan' ? ' isPlan' : ''}`}>
      {layers.map((l) => (
        <div key={l.key} className={`layer ${l.out ? 'out' : 'in'}`} style={{ '--ox': `${l.ox}%`, '--oy': `${l.oy}%` } as React.CSSProperties} aria-hidden={l.out}>
          {l.v === 'plan' ? (
            <section className="phOver">
              <div className="phIntro">
                <p className="k">Portfolio résidentiel</p>
                <h1>Le Penthouse Panoramique</h1>
                <p>Six espaces face à la Méditerranée : travertin adouci, noyer cannelé, marbre Calacatta et baies vitrées toute hauteur. Choisissez une pièce sur le plan.</p>
                <ol>
                  {penthouse.map((x) => (
                    <li key={x.id}>
                      <button type="button" onClick={(e) => go(x.id, { x: e.clientX, y: e.clientY })} onPointerEnter={() => setHover(x.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(x.id)} onBlur={() => setHover(null)}>
                        <span>{x.n}</span>{x.name}
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="phMap">
                <Plan big onGo={go} onHover={setHover} current={hover ?? undefined} />
                <div className={`phPrev${preview && !l.out ? ' on' : ''}`} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element -- aperçu au survol du plan */}
                  {preview && <img src={preview.img} srcSet={pSrcSet(preview.img)} sizes="280px" alt="" />}
                  {preview && <span>{preview.n}. {preview.name}</span>}
                </div>
              </div>
            </section>
          ) : (
            <Room r={byId(l.v)} onGo={go} />
          )}
        </div>
      ))}

      <header className="tb">
        <Link href="/" className="u"><b>← Retour au site</b></Link>
        <span className="tt">Le Penthouse Panoramique</span>
        <span className="ta">
          {r && <button type="button" className="lk u" onClick={() => go('plan')}>Vue d&apos;ensemble</button>}
          {r && <button type="button" className="lk u" aria-pressed={info} onClick={() => setInfo((x) => !x)}>Infos</button>}
        </span>
      </header>

      {r && info && (
        <aside className="phInfo rise" key={'i' + r.id}>
          <p className="tn"><span>{r.n}</span>{r.name}</p>
          <p>{r.text}</p>
          <dl><div><dt>Matériaux</dt><dd>{r.materials}</dd></div><div><dt>Équipements</dt><dd>{r.features}</dd></div></dl>
          <p className="th">Bougez la souris ou glissez pour regarder autour · numéros pour changer de pièce · Échap pour le plan</p>
        </aside>
      )}

      {r && (
        <nav className="tp phMini rise" aria-label="Plan du penthouse">
          <Plan current={r.id} onGo={go} />
          <div className="phNav">
            <button type="button" className="lk" onClick={() => go(penthouse[(r.n + penthouse.length - 2) % penthouse.length].id)}>← Précédente</button>
            <span>{r.n} / {penthouse.length}</span>
            <button type="button" className="lk" onClick={() => go(penthouse[r.n % penthouse.length].id)}>Suivante →</button>
          </div>
        </nav>
      )}

      <p className="sr" aria-live="polite">{cur === 'plan' ? 'Vue d’ensemble' : byId(cur).name}</p>
    </div>
  );
}
