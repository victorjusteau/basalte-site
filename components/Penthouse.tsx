'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { penthouse, pAspect, type PId, type PRoom } from '@/lib/penthouse';

const byId = (id: PId) => penthouse.find((r) => r.id === id)!;

function Plan({ current, onGo, onHover, big = false }: { current?: PId; onGo: (id: PId) => void; onHover?: (id: PId | null) => void; big?: boolean }) {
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
          onClick={() => onGo(r.id)}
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

function Room({ r, onGo }: { r: PRoom; onGo: (id: PId) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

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
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('pointermove', onMove); window.removeEventListener('keydown', onKey); };
  }, []);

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
        <img src={r.img} alt={`${r.name} : ${r.caption}`} draggable={false} />
        {r.links.map((l) => {
          const to = byId(l.to);
          return (
            <button key={l.to} type="button" className="hs" style={{ left: `${l.x}%`, top: `${l.y}%` }} onClick={() => onGo(l.to)}>
              <span className="hn">{to.n}</span><span className="hl">{to.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Penthouse() {
  const [view, setView] = useState<PId | 'plan'>('plan');
  const [shown, setShown] = useState<PId | 'plan'>('plan');
  const [fade, setFade] = useState(false);
  const [hover, setHover] = useState<PId | null>(null);
  const [info, setInfo] = useState(true);

  const go = useCallback((v: PId | 'plan') => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setView(v);
    setFade(true);
    window.setTimeout(() => { setShown(v); setFade(false); }, reduce ? 0 : 320);
  }, []);

  // préchargement des photos
  useEffect(() => { penthouse.forEach((r) => { const i = new Image(); i.src = r.img; }); }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') go('plan');
      const n = Number(e.key);
      if (n >= 1 && n <= penthouse.length) go(penthouse[n - 1].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const r = shown === 'plan' ? null : byId(shown);
  const preview = hover ? byId(hover) : null;

  return (
    <div className="ph">
      <header className="tb">
        <Link href="/" className="u"><b>← Retour au site</b></Link>
        <span className="tt">Le Penthouse Panoramique</span>
        <span className="ta">
          {r && <button type="button" className="lk u" onClick={() => go('plan')}>Vue d&apos;ensemble</button>}
          {r && <button type="button" className="lk u" aria-pressed={info} onClick={() => setInfo((x) => !x)}>Infos</button>}
        </span>
      </header>

      {!r && (
        <section className="phOver">
          <div className="phIntro">
            <p className="k">Portfolio résidentiel</p>
            <h1>Le Penthouse Panoramique</h1>
            <p>Six espaces face à la Méditerranée : travertin adouci, noyer cannelé, marbre Calacatta et baies vitrées toute hauteur. Choisissez une pièce sur le plan.</p>
            <ol>
              {penthouse.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => go(x.id)} onPointerEnter={() => setHover(x.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(x.id)} onBlur={() => setHover(null)}>
                    <span>{x.n}</span>{x.name}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="phMap">
            <Plan big onGo={go} onHover={setHover} current={hover ?? undefined} />
            <div className={`phPrev${preview ? ' on' : ''}`} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- aperçu au survol du plan */}
              {preview && <img src={preview.img} alt="" />}
              {preview && <span>{preview.n}. {preview.name}</span>}
            </div>
          </div>
        </section>
      )}

      {r && <Room key={r.id} r={r} onGo={go} />}

      {r && info && (
        <aside className="phInfo">
          <p className="tn"><span>{r.n}</span>{r.name}</p>
          <p>{r.text}</p>
          <dl><div><dt>Matériaux</dt><dd>{r.materials}</dd></div><div><dt>Équipements</dt><dd>{r.features}</dd></div></dl>
          <p className="th">Bougez la souris ou glissez pour regarder autour · numéros pour changer de pièce · Échap pour le plan</p>
        </aside>
      )}

      {r && (
        <nav className="tp phMini" aria-label="Plan du penthouse">
          <Plan current={r.id} onGo={go} />
          <div className="phNav">
            <button type="button" className="lk" onClick={() => go(penthouse[(r.n + penthouse.length - 2) % penthouse.length].id)}>← Précédente</button>
            <span>{r.n} / {penthouse.length}</span>
            <button type="button" className="lk" onClick={() => go(penthouse[r.n % penthouse.length].id)}>Suivante →</button>
          </div>
        </nav>
      )}

      <div className={`tf${fade ? ' on' : ''}`} aria-hidden="true" />
      <p className="sr" aria-live="polite">{view === 'plan' ? 'Vue d’ensemble' : byId(view).name}</p>
    </div>
  );
}
