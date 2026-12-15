'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { indexRows, projects } from '@/lib/data';

export default function ProjectIndex() {
  const [img, setImg] = useState<string | null>(null);
  const pv = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    let raf = 0;
    const pos = { x: 0, y: 0 };
    const loop = () => {
      pos.x += (target.current.x - pos.x) * 0.2;
      pos.y += (target.current.y - pos.y) * 0.2;
      if (pv.current) pv.current.style.transform = `translate(${pos.x}px,${pos.y}px)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const imageOf = (slug?: string) => projects.find((p) => p.slug === slug)?.image ?? null;
  return (
    <section id="index" className="index w">
      <div className="ph"><h2>Index</h2><span className="sm m">{indexRows.length} opérations</span></div>
      <table className="ix">
        <thead><tr><th>Année</th><th>Projet</th><th className="c3">Programme</th><th className="c4">Ville</th><th>Statut</th></tr></thead>
        <tbody
          onPointerMove={(e) => { target.current = { x: e.clientX + 28, y: e.clientY - 100 }; }}
          onPointerLeave={() => setImg(null)}
        >
          {indexRows.map((r) => (
            <tr key={r.name} onPointerEnter={() => setImg(imageOf(r.slug))}>
              <td>{r.year}</td>
              <td>{r.slug ? <Link className="u" href={`/projets/${r.slug}`}>{r.name}</Link> : r.name}</td>
              <td className="c3">{r.program}</td>
              <td className="c4">{r.city}</td>
              <td className="m">{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div ref={pv} className={`pv${img ? ' on' : ''}`} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- aperçu décoratif qui suit le curseur */}
        {img && <img src={img} alt="" />}
      </div>
    </section>
  );
}
