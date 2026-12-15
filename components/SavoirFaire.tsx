'use client';
import Image from 'next/image';
import { useRef } from 'react';
import { steps } from '@/lib/data';

export default function SavoirFaire() {
  const st = useRef<HTMLDivElement>(null);
  const go = (d: number) => {
    const el = st.current;
    const f = el?.querySelector('figure');
    if (!el || !f) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: d * (f.clientWidth + 20), behavior: smooth ? 'smooth' : 'auto' });
  };
  return (
    <section id="savoir" className="savoir w">
      <div className="ph">
        <h2>Savoir-faire</h2>
        <div className="sn">
          <button type="button" className="lk u" aria-label="Étape précédente" onClick={() => go(-1)}>←</button>
          <button type="button" className="lk u" aria-label="Étape suivante" onClick={() => go(1)}>→</button>
        </div>
      </div>
      <div
        className="st" ref={st} tabIndex={0} aria-label="Étapes d'un chantier"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } }}
      >
        {steps.map((s) => (
          <figure key={s.title}>
            <div className="im"><Image src={s.img} alt="" fill sizes="(max-width: 800px) 70vw, 28vw" /></div>
            <figcaption>{s.title}</figcaption>
            <p>{s.text}</p>
          </figure>
        ))}
      </div>
    </section>
  );
}
