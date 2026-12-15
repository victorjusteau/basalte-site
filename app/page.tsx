import Image from 'next/image';
import Header from '@/components/Header';
import HeroSlider from '@/components/HeroSlider';
import ProjectGrid from '@/components/ProjectGrid';
import ProjectIndex from '@/components/ProjectIndex';
import SavoirFaire from '@/components/SavoirFaire';
import Estimator from '@/components/Estimator';
import ContactForm from '@/components/ContactForm';
import PrefillLink from '@/components/PrefillLink';
import Footer from '@/components/Footer';
import { facts, jobs, journal, projects, site } from '@/lib/data';
import Link from 'next/link';
import { thumbUrl } from '@/lib/tour';

const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function Home() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'GeneralContractor',
    name: site.name,
    description: site.description,
    url: site.url,
    email: site.email,
    telephone: site.phoneHref,
    foundingDate: '1988',
    areaServed: 'Hauts-de-France',
    address: { '@type': 'PostalAddress', addressLocality: 'Lille', postalCode: '59000', addressCountry: 'FR' },
  };
  const hero = [projects[0], projects[1], projects[2]];
  return (
    <>
      <Header />
      <main id="main">
        <HeroSlider items={hero} />

        <section className="intro w">
          <div className="g12">
            <p className="fi">Basalte construit des logements, des bureaux et des équipements publics dans le nord de la France depuis 1988. Nous réalisons le gros œuvre avec nos propres équipes et conduisons l&apos;ensemble des lots jusqu&apos;à la livraison.</p>
            <span className="sm m">Lille · Valenciennes</span>
          </div>
        </section>

        <ProjectGrid items={projects} />

        <section className="w" aria-label="Visite virtuelle">
          <Link href="/visite" className="vb">
            <div className="im"><Image src={thumbUrl('entrance_hall')} alt="Hall d'entrée à arcades et parquet marqueté" fill sizes="100vw" /></div>
            <div className="tx"><b>Visite 360° : appartement de maître</b><span>Quatre pièces, plan interactif. Entrer →</span></div>
          </Link>
          <Link href="/penthouse" className="vb">
            <div className="im"><Image src="/img/penthouse/01.jpg" alt="Grand salon du penthouse ouvert sur la baie" fill sizes="100vw" /></div>
            <div className="tx"><b>Le Penthouse Panoramique</b><span>Six espaces face à la mer, plan cliquable. Entrer →</span></div>
          </Link>
        </section>
        <ProjectIndex />
        <SavoirFaire />

        <section id="agence" className="agence">
          <div className="w">
            <div className="ph"><h2>Agence</h2><span className="sm m">Depuis 1988</span></div>
            <div className="g12">
              <div className="tx fi">
                <p>Basalte est une entreprise familiale indépendante, fondée à Lille. Elle travaille pour des promoteurs, des bailleurs sociaux et des collectivités, le plus souvent avec les architectes de la région.</p>
                <p className="m">Le gros œuvre est réalisé par nos compagnons. Pour les autres corps d&apos;état, nous travaillons avec des entreprises partenaires de longue date. Un conducteur de travaux unique suit chaque opération, de la préparation à la levée des réserves.</p>
              </div>
              <figure className="fi">
                <div className="im"><Image src="/img/balcons.jpg" alt="Détail des balcons d'une résidence en brique claire" fill sizes="(max-width: 800px) 100vw, 40vw" /></div>
                <figcaption className="sm m">Les Hautes Rives, Lille</figcaption>
              </figure>
              <div className="kf">{facts.map((f) => <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>)}</div>
              <div className="cr">
                <span className="sm m">Carrières</span>
                <ul>
                  {jobs.map((j) => (
                    <li key={j.title}>
                      <PrefillLink prefill={{ subject: 'Candidature', message: `Candidature : ${j.title}\n\n` }}>{j.title}</PrefillLink>
                      <span className="m">{j.place}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="journal" className="journal w">
          <div className="ph"><h2>Journal</h2><span className="sm m">2026</span></div>
          <ul className="jr">
            {journal.map((j) => <li key={j.date}><time dateTime={j.date}>{fmtDate(j.date)}</time><b>{j.title}</b><span>{j.text}</span></li>)}
          </ul>
        </section>

        <Estimator />

        <section id="contact" className="contact w">
          <div className="g12">
            <div className="big">
              <span className="m">Un projet ?</span><br />
              <a className="u" href={`mailto:${site.email}`}>contact@basalte-<wbr />construction.example</a><br />
              <a className="u" href={`tel:${site.phoneHref}`}>{site.phone}</a>
            </div>
            <ContactForm />
            <div className="ad">
              <div><span className="m">Lille</span><p>Siège, adresse fictive<br />59000 Lille</p></div>
              <div><span className="m">Valenciennes</span><p>Agence, adresse fictive<br />59300 Valenciennes</p></div>
              <div><span className="m">Presse et carrières</span><p>Écrire à l&apos;adresse ci-dessus, en précisant l&apos;objet.</p></div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
