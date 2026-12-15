'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Fait apparaître en fondu les éléments .fi quand ils entrent à l'écran. */
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { threshold: 0.1 },
    );
    document.querySelectorAll('.fi:not(.in)').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
