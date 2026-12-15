import type { Metadata, Viewport } from 'next';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import './globals.css';
import Reveal from '@/components/Reveal';
import { site } from '@/lib/data';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.short}` },
  description: site.description,
  openGraph: { type: 'website', locale: 'fr_FR', siteName: site.name, images: [{ url: '/img/bureaux.jpg', width: 1024, height: 576 }] },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <a className="skip" href="#main">Aller au contenu</a>
        {children}
        <Reveal />
      </body>
    </html>
  );
}
