import type { MetadataRoute } from 'next';
import { projects, site } from '@/lib/data';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/penthouse`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${site.url}/visite`, changeFrequency: 'yearly', priority: 0.6 },
    ...projects.map((p) => ({ url: `${site.url}/projets/${p.slug}`, changeFrequency: 'yearly' as const, priority: 0.7 })),
  ];
}
