import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Elevation from '@/components/Elevation';
import { projects, site } from '@/lib/data';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.name}, ${p.city}`,
    description: p.text[0],
    alternates: { canonical: `/projets/${p.slug}` },
    openGraph: { title: `${p.name}, ${p.city}`, description: p.text[0], images: [{ url: p.image }] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const rows: [string, string | number][] = [
    ['Ville', p.city], ['Année', p.year], ['Programme', p.category], ['Surface', p.surface], ['Hauteur', p.height],
    ["Maître d'ouvrage", p.client], ['Durée des travaux', p.duration], ['Statut', p.status],
  ];
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.name, about: p.category,
    locationCreated: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: p.city, addressCountry: 'FR' } },
    creator: { '@type': 'Organization', name: site.name }, image: `${site.url}${p.image}`,
  };
  return (
    <>
      <Header solid />
      <main id="main" className="pp w">
        <div className="bar"><span className="m">{p.category}</span><Link className="u" href="/#projets">Tous les projets</Link></div>
        <h1>{p.name}</h1>
        <div className="hero2"><Image src={p.image} alt={p.imageAlt} fill priority sizes="100vw" /></div>
        <div className="g12">
          <dl className="dt">{rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          <div className="ds">{p.text.map((t) => <p key={t.slice(0, 20)}>{t}</p>)}</div>
          <div className="gl">
            {p.gallery.map((g) => <div key={g.src} className="im"><Image src={g.src} alt={g.alt} fill sizes="(max-width: 800px) 100vw, 50vw" /></div>)}
          </div>
          <div className="el"><span className="sm m">Élévation, façade principale (dessin schématique)</span><Elevation p={p} /></div>
          <div className="nx"><span className="m">Projet suivant</span><Link className="u" href={`/projets/${next.slug}`}>{next.name} →</Link></div>
        </div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
