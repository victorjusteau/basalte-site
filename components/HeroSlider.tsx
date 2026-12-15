'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '@/lib/data';

export default function HeroSlider({ items }: { items: Project[] }) {
  const [cur, setCur] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const start = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = setInterval(() => setCur((c) => (c + 1) % items.length), 6000);
  }, [items.length]);
  useEffect(() => { start(); return () => { if (timer.current) clearInterval(timer.current); }; }, [start]);
  const p = items[cur];
  return (
    <section className="hero" aria-label="Projets à la une">
      {items.map((it, i) => (
        <div key={it.slug} className={`sl${i === cur ? ' on' : ''}`} aria-hidden={i !== cur}>
          <Image src={it.image} alt={it.imageAlt} fill priority={i === 0} sizes="100vw" />
        </div>
      ))}
      <div className="cap">
        <h1>{p.name}, {p.city}, {p.year}</h1>
        <span className="dots">
          {items.map((it, i) => (
            <button key={it.slug} type="button" aria-label={it.name} aria-current={i === cur} onClick={() => { setCur(i); start(); }} />
          ))}
        </span>
      </div>
    </section>
  );
}
