// Visite du Penthouse Panoramique, d'après la brochure fournie (6 espaces).
// Points de passage : x / y en % de la photo.

export type PId = 'salon' | 'cuisine' | 'suite' | 'bain' | 'bureau' | 'terrasse';

export type PRoom = {
  id: PId;
  n: number;
  name: string;
  short: string;
  img: string;
  caption: string;
  text: string;
  materials: string;
  features: string;
  links: { to: PId; x: number; y: number }[];
  plan: { x: number; y: number; w: number; h: number };
};

export const penthouse: PRoom[] = [
  {
    id: 'salon', n: 1, name: 'Grand salon de réception', short: 'Salon', img: '/img/penthouse/01.jpg',
    caption: 'Perspectives traversantes sur la baie, cheminée en pierre naturelle et double espace de conversation.',
    text: "Deux salons aux lignes courbes habillés de tissus bouclés écrus. L'éclairage indirect des caissons de plafond souligne la géométrie de la pièce, le foyer linéaire en travertin ancre l'atmosphère.",
    materials: 'Travertin adouci, noyer cannelé, tissu bouclé',
    features: 'Double salon, foyer linéaire, baies vitrées toute hauteur',
    links: [{ to: 'cuisine', x: 79, y: 52 }, { to: 'bureau', x: 92, y: 56 }, { to: 'terrasse', x: 9, y: 58 }],
    plan: { x: 150, y: 110, w: 250, h: 150 },
  },
  {
    id: 'cuisine', n: 2, name: 'Cuisine et salle à manger', short: 'Cuisine', img: '/img/penthouse/02.jpg',
    caption: 'Îlot en marbre Calacatta, cave à vin vitrée sur mesure et espace dînatoire ouvert sur la terrasse.',
    text: "Façades en noyer sombre et plan de travail en marbre massif. Une cave à vin climatisée encadrée de laiton brossé marque l'entrée de la pièce ; la table ovale reçoit huit convives face au large.",
    materials: 'Marbre Calacatta, noyer sombre, laiton brossé',
    features: 'Îlot central massif, cave à vin vitrée, table 8 convives',
    links: [{ to: 'salon', x: 6, y: 60 }, { to: 'terrasse', x: 94, y: 60 }],
    plan: { x: 400, y: 110, w: 180, h: 150 },
  },
  {
    id: 'suite', n: 3, name: 'Suite principale', short: 'Suite', img: '/img/penthouse/03.jpg',
    caption: 'Tête de lit en noyer et marbre rétroéclairé, coin feu privé et dressing en verre fumé.',
    text: "Tournée vers le littoral, la suite dispose d'une cheminée intégrée dans un mur de pierre, d'un coin lecture et d'un dressing vitré sur mesure éclairé dans les étagères.",
    materials: 'Noyer, marbre rétroéclairé, verre fumé',
    features: 'Cheminée privée, coin lecture, dressing sur mesure',
    links: [{ to: 'bain', x: 88, y: 58 }, { to: 'salon', x: 4, y: 72 }],
    plan: { x: 400, y: 20, w: 180, h: 90 },
  },
  {
    id: 'bain', n: 4, name: 'Salle de bain et espace bien-être', short: 'Spa', img: '/img/penthouse/04.jpg',
    caption: 'Baignoire îlot sculptée dans un bloc de marbre, double vasque suspendue, douche à l’italienne et sauna.',
    text: "Pensée comme un spa privé : une baignoire monolithe devant la baie vitrée, une double vasque en marbre veiné, une douche à l'italienne et un sauna habillé de bois clair.",
    materials: 'Marbre sculpté, travertin, bois de cèdre',
    features: 'Baignoire îlot, douche walk-in, sauna privé',
    links: [{ to: 'suite', x: 95, y: 62 }],
    plan: { x: 280, y: 20, w: 120, h: 90 },
  },
  {
    id: 'bureau', n: 5, name: 'Bureau et bibliothèque', short: 'Bureau', img: '/img/penthouse/05.jpg',
    caption: 'Bibliothèque murale éclairée, bureau en noyer et marbre, espace café intégré.',
    text: "Double exposition vitrée. La bibliothèque toute hauteur accueille livres et pièces d'art, complétée par un coin d'entretien et une station café cachée dans les boiseries.",
    materials: 'Noyer massif, cuir pleine fleur, marbre',
    features: 'Bibliothèque rétroéclairée, salon d’accueil, coin café',
    links: [{ to: 'salon', x: 93, y: 62 }, { to: 'terrasse', x: 55, y: 52 }],
    plan: { x: 20, y: 20, w: 260, h: 90 },
  },
  {
    id: 'terrasse', n: 6, name: 'Terrasse et piscine à débordement', short: 'Terrasse', img: '/img/penthouse/06.jpg',
    caption: 'Bassin à débordement sur la baie, salon encaissé avec brasero et cuisine d’été sous pergola.',
    text: "La terrasse en travertin prolonge l'intérieur à ciel ouvert : piscine à débordement, bains de soleil, salon encaissé autour d'un foyer, oliviers en jardinières de pierre et espace repas ombragé.",
    materials: 'Travertin extérieur, aluminium thermolaqué',
    features: 'Piscine à débordement, salon brasero, pergola',
    links: [{ to: 'salon', x: 12, y: 58 }, { to: 'cuisine', x: 37, y: 60 }],
    plan: { x: 20, y: 260, w: 560, h: 100 },
  },
];

export const pAspect = 2986 / 1280;

// Plusieurs tailles en WebP (960 à 2986 px) : chaque appareil charge la résolution adaptée à son écran.
export const pSrcSet = (img: string) => {
  const base = img.replace(/\.jpg$/, '');
  return [960, 1600, 2400, 2986].map((w) => `${base}-${w}.webp ${w}w`).join(', ');
};
// La photo d'une pièce fait 112 % de la largeur de l'écran, ou 112 % de sa hauteur × 2,33 sur écran haut.
export const pSizes = '(min-aspect-ratio: 7/3) 112vw, 262vh';
