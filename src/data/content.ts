import { asset } from '../lib/asset';

export const company = {
  name: 'KANTE & KALK',
  claim: 'Meisterhafte Malerarbeiten in Wien',
  street: 'Musterstraße 12',
  city: '1070 Wien',
  phone: '+43 1 000 00 00',
  phoneHref: 'tel:+4310000000',
  email: 'anfrage@kante-kalk.example',
  hours: 'Mo–Fr 7:30–17:00',
  region: 'Wien & Niederösterreich',
};

export const navItems = [
  { id: 'leistungen', label: 'Leistungen' },
  { id: 'projekte', label: 'Projekte' },
  { id: 'farbkonfigurator', label: 'Farbkonfigurator' },
  { id: 'kostenrechner', label: 'Kostenrechner' },
  { id: 'ueber-uns', label: 'Über uns' },
  { id: 'kontakt', label: 'Kontakt' },
] as const;

export type Service = {
  id: string;
  no: string;
  title: string;
  lead: string;
  points: string[];
  image: string;
  alt: string;
};

export const services: Service[] = [
  {
    id: 'innen',
    no: '01',
    title: 'Innenmalerei',
    lead: 'Wände und Decken in Wohnungen, Häusern und Büros – sauber abgeklebt, gleichmäßig deckend, mit emissionsarmen Farben.',
    points: ['Wand- und Deckenanstriche', 'Lackierung von Türen & Fenstern', 'Schutz von Böden und Möbeln'],
    image: asset('images/service-innen.jpg'),
    alt: 'Frisch gestrichene Wandecke mit Farbroller auf Farbwanne',
  },
  {
    id: 'fassade',
    no: '02',
    title: 'Fassadenanstrich',
    lead: 'Witterungsbeständige Anstriche für Einfamilienhäuser und Gründerzeitfassaden – abgestimmt auf Untergrund und Bestand.',
    points: ['Reinigung & Untergrundprüfung', 'Silikat- und Kalkfarben', 'Gerüstkoordination'],
    image: asset('images/service-fassade.jpg'),
    alt: 'Restaurierte Gründerzeitfassade mit Fensterornament in Sandton',
  },
  {
    id: 'putz',
    no: '03',
    title: 'Putzarbeiten',
    lead: 'Von der Ausbesserung einzelner Risse bis zur vollflächigen Glättung – mineralisch, diffusionsoffen und dauerhaft.',
    points: ['Spachteln in Q2–Q4', 'Kalk- und Lehmputze', 'Riss- und Schadstellensanierung'],
    image: asset('images/service-putz.jpg'),
    alt: 'Hand mit Glättkelle beim Auftragen von Kalkputz',
  },
  {
    id: 'sanierung',
    no: '04',
    title: 'Renovierung',
    lead: 'Koordinierte Renovierung bewohnter oder leerstehender Räume – mit klarem Ablauf, festen Ansprechpersonen und besenreiner Übergabe.',
    points: ['Tapetenentfernung', 'Schimmel- und Wasserschadenbehandlung', 'Altbau-Stuck instandsetzen'],
    image: asset('images/service-sanierung.jpg'),
    alt: 'Altbauzimmer während der Renovierung mit abgeklebten Fenstern und Leiter',
  },
  {
    id: 'dekor',
    no: '05',
    title: 'Dekorative Oberflächen',
    lead: 'Kalkglätte, Lasuren und Stucco Veneziano – handwerkliche Oberflächen mit Tiefe, die Licht und Raum verändern.',
    points: ['Stucco Veneziano & Tadelakt-Optik', 'Kalklasuren', 'Akzentwände & Farbberatung'],
    image: asset('images/service-dekor.jpg'),
    alt: 'Dekorative Kalkglätte in tiefem Terrakotta mit Messingschalter',
  },
];

export type Project = {
  id: string;
  title: string;
  place: string;
  category: string;
  scope: string;
  before: string;
  after: string;
  alt: string;
};

export const projects: Project[] = [
  {
    id: 'p1',
    title: 'Altbauküche in Salbei',
    place: 'Wien-Neubau',
    category: 'Innenmalerei · Putz',
    scope: 'Rissbehandlung, Q3-Spachtelung, Wandanstrich in Salbeigrün, Stuckdecke ausgebessert.',
    before: asset('images/project1-before.jpg'),
    after: asset('images/project1-after.jpg'),
    alt: 'Altbauküche',
  },
  {
    id: 'p2',
    title: 'Gründerzeitfassade',
    place: 'Wien-Wieden',
    category: 'Fassade',
    scope: 'Reinigung, Ornamentergänzung, Silikatanstrich in Sandton mit weißen Faschen.',
    before: asset('images/project2-before.jpg'),
    after: asset('images/project2-after.jpg'),
    alt: 'Gründerzeitfassade',
  },
  {
    id: 'p3',
    title: 'Atelier mit Kalkwand',
    place: 'Wien-Leopoldstadt',
    category: 'Dekorative Oberflächen',
    scope: 'Untergrund egalisiert, Akzentwand in anthrazitfarbener Kalkglätte, Restflächen in Weiß.',
    before: asset('images/project3-before.jpg'),
    after: asset('images/project3-after.jpg'),
    alt: 'Büroatelier',
  },
  {
    id: 'p4',
    title: 'Schlafzimmer in Lehmton',
    place: 'Baden bei Wien',
    category: 'Renovierung',
    scope: 'Alttapete entfernt, Decke saniert, mineralische Kalklasur in warmem Ziegelton.',
    before: asset('images/project4-before.jpg'),
    after: asset('images/project4-after.jpg'),
    alt: 'Schlafzimmer',
  },
];

export type WallColor = { name: string; code: string; hex: string };

export const wallColors: WallColor[] = [
  { name: 'Kalkweiß', code: 'KK 01', hex: '#EFE9DC' },
  { name: 'Sandstein', code: 'KK 12', hex: '#DDD0BC' },
  { name: 'Salbei', code: 'KK 24', hex: '#A3AD95' },
  { name: 'Ziegel', code: 'KK 31', hex: '#BA492F' },
  { name: 'Ocker', code: 'KK 36', hex: '#C9A15C' },
  { name: 'Taubenblau', code: 'KK 42', hex: '#8E9EA6' },
  { name: 'Olivgrün', code: 'KK 47', hex: '#6F7556' },
  { name: 'Graphit', code: 'KK 90', hex: '#3E4141' },
];
