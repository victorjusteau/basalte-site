// Visite 360° de démonstration. Panoramas Poly Haven (licence CC0), photographiés dans des lieux différents.
// u = position horizontale dans le panorama (0 à 1), v = position verticale (0 en haut, 1 en bas).

export type Hotspot = { to: RoomId; u: number; v: number; label: string };
export type RoomId = 'entree' | 'salon' | 'suite' | 'sdb';

export type Room = {
  id: RoomId;
  n: number;
  name: string;
  asset: string; // identifiant Poly Haven
  start: number; // direction de vue à l'arrivée (u)
  hotspots: Hotspot[];
  // position sur le plan (coordonnées du SVG 600 × 380)
  plan: { x: number; y: number; w: number; h: number };
};

export const rooms: Room[] = [
  {
    id: 'entree', n: 1, name: 'Entrée', asset: 'entrance_hall', start: 0.6,
    hotspots: [
      { to: 'salon', u: 0.6, v: 0.56, label: 'Salon' },
      { to: 'suite', u: 0.845, v: 0.56, label: 'Suite' },
    ],
    plan: { x: 230, y: 150, w: 150, h: 200 },
  },
  {
    id: 'salon', n: 2, name: 'Salon', asset: 'lythwood_lounge', start: 0.63,
    hotspots: [{ to: 'entree', u: 0.39, v: 0.56, label: 'Entrée' }],
    plan: { x: 20, y: 20, w: 210, h: 330 },
  },
  {
    id: 'suite', n: 3, name: 'Suite parentale', asset: 'hotel_room', start: 0.75,
    hotspots: [
      { to: 'entree', u: 0.125, v: 0.56, label: 'Entrée' },
      { to: 'sdb', u: 0.935, v: 0.56, label: 'Salle de bain' },
    ],
    plan: { x: 380, y: 20, w: 200, h: 210 },
  },
  {
    id: 'sdb', n: 4, name: 'Salle de bain', asset: 'en_suite', start: 0.82,
    hotspots: [{ to: 'suite', u: 0.545, v: 0.6, label: 'Suite' }],
    plan: { x: 380, y: 230, w: 200, h: 120 },
  },
];

export const panoSrc = (asset: string) =>
  `https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/${asset}.jpg`;

// Passe par l'optimiseur d'images de Next (redimensionné à 3840 px, mis en cache sur le serveur).
export const panoUrl = (asset: string, w = 3840) =>
  `/_next/image?url=${encodeURIComponent(panoSrc(asset))}&w=${w}&q=80`;

export const thumbUrl = (asset: string) =>
  `https://cdn.polyhaven.com/asset_img/primary/${asset}.png?width=1920`;
