import Link from 'next/link';
import Header from '@/components/Header';

export default function NotFound() {
  return (
    <>
      <Header solid />
      <main id="main" className="nf w">
        <h1>Page introuvable</h1>
        <Link className="u" href="/">Retour à l&apos;accueil</Link>
      </main>
    </>
  );
}
