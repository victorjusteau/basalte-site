import type { Metadata } from 'next';
import Penthouse from '@/components/Penthouse';

export const metadata: Metadata = {
  title: 'Le Penthouse Panoramique — visite',
  description: 'Visite interactive du Penthouse Panoramique : plan cliquable et six espaces face à la mer, du grand salon à la terrasse avec piscine à débordement.',
  alternates: { canonical: '/penthouse' },
  openGraph: { images: [{ url: '/img/penthouse/01.jpg' }] },
};

export default function PenthousePage() {
  return <main id="main"><Penthouse /></main>;
}
