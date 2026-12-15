'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/** En-tête : transparent sur la photo d'accueil, plein ailleurs. */
export default function Header({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(solid);
  useEffect(() => {
    if (solid) return;
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.55);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [solid]);
  return (
    <header className={`hd${scrolled ? ' s' : ''}`}>
      <div className="w">
        <Link href="/"><b>Basalte</b></Link>
        <nav aria-label="Navigation principale">
          <Link className="u" href="/#projets">Projets</Link>
          <Link className="u hm" href="/#index">Index</Link>
          <Link className="u" href="/penthouse">Penthouse</Link>
          <Link className="u hm" href="/visite">Visite 360°</Link>
          <Link className="u hm" href="/#savoir">Savoir-faire</Link>
          <Link className="u" href="/#agence">Agence</Link>
          <Link className="u hm" href="/#estimer">Estimer</Link>
          <Link className="u" href="/#contact">Contact</Link>
        </nav>
      </div>
    </header>
  );
}
