import type { Metadata } from 'next';
import Tour from '@/components/Tour';

export const metadata: Metadata = {
  title: 'Visite 360° — Appartement de maître',
  description: "Visite virtuelle à 360° d'un appartement de maître : entrée, salon, suite parentale et salle de bain, avec plan interactif.",
  alternates: { canonical: '/visite' },
};

export default function VisitePage() {
  return <main id="main"><h1 className="skip">Visite 360° de l&apos;appartement</h1><Tour /></main>;
}
