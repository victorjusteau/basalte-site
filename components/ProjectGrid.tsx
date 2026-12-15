'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/lib/data';

const filters = ['Tout', 'Logement', 'Bureaux', 'En chantier'] as const;
const layout = ['a1', 'a2', 'a3'];

export default function ProjectGrid({ items }: { items: Project[] }) {
  const [f, setF] = useState<(typeof filters)[number]>('Tout');
  const cur = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let raf = 0;
    const pos = { x: 0, y: 0 };
    const loop = () => {
      pos.x += (target.current.x - pos.x) * 0.25;
      pos.y += (target.current.y - pos.y) * 0.25;
      if (cur.current) cur.current.style.transform = `translate(${pos.x}px,${pos.y}px)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const shown = items.filter((p) => f === 'Tout' || p.category === f || p.status === f);
  return (
    <section id="projets" className="projets w">
      <div className="ph">
        <h2>Projets</h2>
        <div className="flt" role="group" aria-label="Filtrer les projets">
          {filters.map((x) => (
            <button key={x} type="button" className="u" aria-pressed={x === f} onClick={() => setF(x)}>{x}</button>
          ))}
        </div>
      </div>
      <div
        className="g12 pg"
        onPointerMove={(e) => { target.current = { x: e.clientX - 24, y: e.clientY - 16 }; setHover(!!(e.target as HTMLElement).closest('.pj')); }}
        onPointerLeave={() => setHover(false)}
      >
        {shown.map((p) => (
          <Link key={p.slug} href={`/projets/${p.slug}`} className={`pj fi in ${layout[items.indexOf(p)]}`}>
            <div className="im">
              <Image src={p.image} alt={p.imageAlt} fill sizes="(max-width: 800px) 100vw, 66vw" />
            </div>
            <div className="t"><span>{p.name}</span><span className="m">{p.city}, {p.year}</span></div>
          </Link>
        ))}
      </div>
      <div ref={cur} className={`cur${hover ? ' on' : ''}`} aria-hidden="true">Voir</div>
    </section>
  );
}
