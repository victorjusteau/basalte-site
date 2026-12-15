// Contenu du site. Entreprise, projets et chiffres fictifs (site de démonstration).

export const site = {
  name: 'Basalte Construction',
  short: 'Basalte',
  description:
    'Basalte construit des logements, des bureaux et des équipements publics dans le nord de la France depuis 1988.',
  email: 'contact@basalte-construction.example',
  phone: '03 00 00 00 00',
  phoneHref: '+33300000000',
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
};

export type Category = 'Logement' | 'Bureaux';
export type Status = 'Livré' | 'En chantier';

export type Project = {
  slug: string;
  name: string;
  city: string;
  year: number;
  category: Category;
  status: Status;
  image: string;
  imageAlt: string;
  gallery: { src: string; alt: string }[];
  surface: string;
  height: string;
  levels: number;
  bays: number;
  client: string;
  duration: string;
  text: string[];
};

export const projects: Project[] = [
  {
    slug: 'campus-euratechnique',
    name: 'Campus Euratechnique',
    city: 'Lille',
    year: 2024,
    category: 'Bureaux',
    status: 'Livré',
    image: '/img/bureaux.jpg',
    imageAlt: 'Immeuble de bureaux vitré à lames verticales bronze, au crépuscule',
    gallery: [{ src: '/img/verre.jpg', alt: 'Détail du mur-rideau et des lames en aluminium' }],
    surface: '12 400 m²',
    height: 'R+5',
    levels: 6,
    bays: 14,
    client: 'Investisseur privé',
    duration: '26 mois',
    text: [
      "Immeuble de bureaux de cinq étages sur un socle de commerces. Le mur-rideau est rythmé par des lames verticales en aluminium anodisé bronze, espacées de 1,35 m, qui filtrent le soleil de l'après-midi.",
      'La toiture est plantée et accessible aux occupants. Les plateaux de 2 400 m², sans poteau intermédiaire, sont portés par des poutres précontraintes de 16 m.',
    ],
  },
  {
    slug: 'les-hautes-rives',
    name: 'Les Hautes Rives',
    city: 'Lille',
    year: 2025,
    category: 'Logement',
    status: 'Livré',
    image: '/img/residence.jpg',
    imageAlt: 'Résidence en brique claire avec balcons filants et jardin',
    gallery: [
      { src: '/img/balcons.jpg', alt: 'Balcons et jardinières coulées avec les dalles' },
      { src: '/img/jardin.jpg', alt: 'Jardin partagé au pied de la résidence' },
    ],
    surface: '6 800 m²',
    height: 'R+7',
    levels: 8,
    bays: 9,
    client: 'Promoteur privé',
    duration: '22 mois',
    text: [
      "92 logements répartis autour d'un jardin partagé. Les façades associent une brique claire et des bandeaux de béton blanc qui portent les balcons filants.",
      'Les jardinières des balcons sont coulées avec les dalles. Le bâtiment est raccordé au réseau de chaleur urbain.',
    ],
  },
  {
    slug: 'tour-horizon',
    name: 'Tour Horizon',
    city: 'Valenciennes',
    year: 2027,
    category: 'Logement',
    status: 'En chantier',
    image: '/img/chantier.jpg',
    imageAlt: 'Tour de logements en construction avec une grue à tour au coucher du soleil',
    gallery: [
      { src: '/img/grue.jpg', alt: 'Grue à tour au sommet de la tour' },
      { src: '/img/facade.jpg', alt: 'Façade en pierre agrafée des premiers niveaux' },
    ],
    surface: '9 100 m²',
    height: 'R+11',
    levels: 12,
    bays: 6,
    client: 'Bailleur social',
    duration: '33 mois',
    text: [
      '118 logements sociaux et en accession dans une tour de douze niveaux. Structure en voiles et planchers béton, parement en pierre agrafée.',
      'Le dernier plancher a été coulé en novembre 2026. La grue sera démontée en février 2027, la livraison est prévue en décembre 2027.',
    ],
  },
];

export const indexRows: { year: number; name: string; program: string; city: string; status: Status; slug?: string }[] = [
  { year: 2027, name: 'Tour Horizon', program: '118 logements', city: 'Valenciennes', status: 'En chantier', slug: 'tour-horizon' },
  { year: 2026, name: 'Îlot Gambetta', program: '64 logements, maison de santé', city: 'Lille', status: 'En chantier' },
  { year: 2025, name: 'Les Hautes Rives', program: '92 logements', city: 'Lille', status: 'Livré', slug: 'les-hautes-rives' },
  { year: 2025, name: 'Collège Pasteur', program: 'Extension, 8 classes', city: 'Lens', status: 'Livré' },
  { year: 2024, name: 'Campus Euratechnique', program: 'Bureaux, 12 400 m²', city: 'Lille', status: 'Livré', slug: 'campus-euratechnique' },
  { year: 2024, name: 'Résidence Le Beffroi', program: 'Réhabilitation, 80 logements', city: 'Douai', status: 'Livré' },
  { year: 2024, name: 'Ateliers municipaux', program: 'Locaux techniques', city: 'Arras', status: 'Livré' },
  { year: 2023, name: 'Médiathèque du port', program: 'Équipement culturel', city: 'Dunkerque', status: 'Livré' },
  { year: 2023, name: 'Les Tilleuls', program: 'EHPAD, 84 lits', city: 'Cambrai', status: 'Livré' },
  { year: 2022, name: 'Quai des Brasseurs', program: '48 logements', city: 'Roubaix', status: 'Livré' },
];

export const steps = [
  { title: 'Préparation', img: '/img/brique.jpg', text: 'Synthèse technique sur maquette BIM, installation de chantier, plan de circulation des grues.' },
  { title: 'Ossature', img: '/img/ossature.jpg', text: 'Voiles et planchers coulés en place par nos équipes, un niveau tous les dix jours environ.' },
  { title: 'Levage', img: '/img/grue.jpg', text: 'Six grues à tour en propre, montées et entretenues par nos grutiers.' },
  { title: 'Façades', img: '/img/verre.jpg', text: 'Mur-rideau, brique ou pierre agrafée, posés avec nos partenaires de longue date.' },
  { title: 'Finitions', img: '/img/balcons.jpg', text: 'Second œuvre, lots techniques, essais et contrôles avant réception.' },
  { title: 'Livraison', img: '/img/jardin.jpg', text: 'Levée des réserves, aménagements extérieurs et dossier des ouvrages exécutés.' },
];

export const journal = [
  { date: '2026-11-28', title: 'Tour Horizon, dernier plancher', text: 'Le plancher haut du R+11 est coulé en une journée, 140 m³ de béton.' },
  { date: '2026-10-14', title: 'Douze alternants', text: 'Coffreurs, maçons et un futur conducteur de travaux rejoignent les équipes.' },
  { date: '2026-09-02', title: 'Béton bas carbone à Roubaix', text: 'Premier immeuble de logements coulé entièrement avec un ciment à faible empreinte.' },
];

export const jobs = [
  { title: 'Conducteur de travaux principal', place: 'Lille' },
  { title: 'Chef de chantier gros œuvre', place: 'Valenciennes' },
  { title: 'Coffreur bancheur', place: 'Lille' },
  { title: 'Grutier à tour', place: 'Nord' },
  { title: 'Alternance ingénieur travaux', place: 'Lille, 2027' },
];

export const facts = [
  { value: '420', label: 'salariés' },
  { value: '260', label: 'compagnons' },
  { value: '1 250', label: 'logements livrés depuis 2015' },
  { value: '6', label: 'grues à tour' },
];

export const subjects = ['Logement collectif', 'Maison individuelle', 'Bureaux', 'Équipement public', 'Réhabilitation', "Bâtiment d'activité", 'Candidature', 'Presse', 'Autre'] as const;
