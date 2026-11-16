export type ArtKind = 'bar' | 'flat' | 'pouch' | 'box';

export type Art = {
  kind: ArtKind;
  /** Wrapper colour. */
  color: string;
  /** Lettering / trim. */
  accent: string;
  /** Big word on the pack. */
  label: string;
  /** Small script brand mark. */
  brand: string;
  badge?: string;
};

export type Unit = { weight: string; price: number; mrp: number; perUnit: string };

export type Product = {
  id: string;
  name: string;
  brand: string;
  art: Art;
  /** Hero carousel backdrop, top → bottom. */
  hero: [string, string];
  units: Unit[];
  /** Index of the unit shown on the tile. */
  defaultUnit: number;
  rating: number;
  ratings: string;
  flavour: string;
  shelfLife: string;
  tags: string[];
  ad?: boolean;
};

const u = (weight: string, price: number, mrp: number, perUnit: string): Unit => ({ weight, price, mrp, perUnit });

export const products: Product[] = [
  {
    id: 'silk-family',
    name: 'Cocoa Co. Silk Milk Chocolate Bar Family Pack',
    brand: 'Cocoa Co. Silk',
    art: { kind: 'bar', color: '#3B1C7A', accent: '#F1C75B', label: 'Silk', brand: 'Cocoa Co.', badge: 'Family Pack' },
    hero: ['#6A5A55', '#3E302C'],
    units: [u('112 g', 115, 130, '₹103/100 g'), u('2 x 112 g', 221, 260, '₹98.7/100 g')],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '51,162',
    flavour: 'Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
    ad: true,
  },
  {
    id: 'crunchio-4',
    name: 'Crunchio 4 Fingers Choco Coated Wafer Bar',
    brand: 'Crunchio',
    art: { kind: 'flat', color: '#D2121C', accent: '#FFFFFF', label: 'Crunchio', brand: 'wafer' },
    hero: ['#C40F1C', '#9E0A12'],
    units: [u('2 x 38.5 g', 57, 60, '₹74/100 g'), u('38.5 g', 30, 30, '₹7.79/10 g'), u('3 x 38.5 g', 84, 90, '₹72.7/100 g')],
    defaultUnit: 1,
    rating: 4.5,
    ratings: '6 lac',
    flavour: 'Chocolate',
    shelfLife: '8 months',
    tags: ['chocolates', 'wafers'],
  },
  {
    id: 'silk-25',
    name: 'Cocoa Co. Silk Milk Chocolate Bar',
    brand: 'Cocoa Co. Silk',
    art: { kind: 'bar', color: '#3B1C7A', accent: '#F1C75B', label: 'Silk', brand: 'Cocoa Co.' },
    hero: ['#F4F3F8', '#E6E3EE'],
    units: [u('25 g', 25, 25, '₹10/10 g')],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '1.7 lac',
    flavour: 'Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'silk-fruitnut',
    name: 'Cocoa Co. Silk Fruit & Nut Chocolate Bar',
    brand: 'Cocoa Co. Silk',
    art: { kind: 'bar', color: '#4A1D6B', accent: '#E5484D', label: 'Fruit & Nut', brand: 'Cocoa Co.' },
    hero: ['#EFE9F4', '#DCD2E6'],
    units: [u('36 g', 50, 50, '₹13.9/10 g'), u('80 g', 100, 110, '₹12.5/10 g')],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '1.4 lac',
    flavour: 'Fruit & Nut',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'cookie-crunch',
    name: 'Cocoa Co. Silk Cookie Crunch Chocolate Bar',
    brand: 'Cocoa Co. Silk',
    art: { kind: 'bar', color: '#2F3A8F', accent: '#FFFFFF', label: 'Cookie', brand: 'Cocoa Co.' },
    hero: ['#E9EDF8', '#D2DAF0'],
    units: [u('58.5 g', 100, 100, '₹171/100 g')],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '1.6 lac',
    flavour: 'Cookies & Cream',
    shelfLife: '9 months',
    tags: ['chocolates', 'bars', 'premium'],
  },
  {
    id: 'zesto-max',
    name: 'Zesto Max Choco Coated Crunchy Wafer Bar',
    brand: 'Zesto',
    art: { kind: 'flat', color: '#5B1E86', accent: '#FFD60A', label: 'zesto', brand: 'MAX' },
    hero: ['#6B2A9A', '#3E1260'],
    units: [u('38.5 g', 20, 20, '₹5.19/10 g'), u('4 x 38.5 g', 76, 80, '₹49.4/100 g')],
    defaultUnit: 0,
    rating: 4.4,
    ratings: '3.2 lac',
    flavour: 'Chocolate',
    shelfLife: '9 months',
    tags: ['chocolates', 'wafers'],
  },
  {
    id: 'caramel-stars',
    name: 'Cocoa Co. Caramel Stars Kitted Pack Chocolatey Bars',
    brand: 'Cocoa Co.',
    art: { kind: 'pouch', color: '#E8A21A', accent: '#5A2A0C', label: 'Stars', brand: 'Cocoa Co.', badge: 'x6' },
    hero: ['#F6C14A', '#E39A12'],
    units: [u('96 g', 48, 53, '₹50/100 g'), u('192 g', 92, 106, '₹47.9/100 g')],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '75,005',
    flavour: 'Caramel',
    shelfLife: '9 months',
    tags: ['packs'],
    ad: true,
  },
  {
    id: 'nutty-pack',
    name: 'Nutty Milk Chocolate Pack',
    brand: 'Nutty',
    art: { kind: 'pouch', color: '#B3121A', accent: '#FFE8C2', label: 'Nutty', brand: 'Cocoa Co.' },
    hero: ['#B91C24', '#7E0D12'],
    units: [u('30 g', 45, 45, '₹15/10 g')],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '1 lac',
    flavour: 'Milk Chocolate',
    shelfLife: '9 months',
    tags: ['packs', 'minis'],
  },
  {
    id: 'mellow-bag',
    name: 'Mellow Strawberry Choco ShareBag',
    brand: 'Mellow',
    art: { kind: 'pouch', color: '#FFD233', accent: '#E8327A', label: 'Mellow', brand: 'share bag', badge: '9 pcs' },
    hero: ['#FFE066', '#F7B500'],
    units: [u('80 g', 50, 50, '₹62.5/100 g')],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '1.3 lac',
    flavour: 'Strawberry',
    shelfLife: '9 months',
    tags: ['packs', 'minis'],
  },
  {
    id: 'crunchio-minis',
    name: 'Crunchio Minis Choco Coated Wafer Bar',
    brand: 'Crunchio',
    art: { kind: 'pouch', color: '#D2121C', accent: '#FFFFFF', label: 'Minis', brand: 'Crunchio', badge: '16' },
    hero: ['#C40F1C', '#9E0A12'],
    units: [u('111 g', 120, 120, '₹108/100 g'), u('222 g', 230, 240, '₹104/100 g')],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '98,939',
    flavour: 'Chocolate',
    shelfLife: '8 months',
    tags: ['packs', 'wafers', 'minis'],
  },
  {
    id: 'velve-dark',
    name: 'Velvé 70% Dark Chocolate Bar',
    brand: 'Velvé',
    art: { kind: 'bar', color: '#14213D', accent: '#D4AF37', label: '70%', brand: 'Velvé' },
    hero: ['#2B3A5C', '#14213D'],
    units: [u('80 g', 175, 199, '₹219/100 g'), u('2 x 80 g', 330, 398, '₹206/100 g')],
    defaultUnit: 0,
    rating: 4.4,
    ratings: '22,410',
    flavour: 'Dark Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'premium', 'bars'],
  },
  {
    id: 'praline-box',
    name: 'Velvé Assorted Pralines Gift Box',
    brand: 'Velvé',
    art: { kind: 'box', color: '#C9973B', accent: '#7A1F2B', label: 'Pralines', brand: 'Velvé' },
    hero: ['#F3E6CC', '#E2C995'],
    units: [u('16 pcs', 399, 450, '₹24.9/pc'), u('24 pcs', 579, 650, '₹24.1/pc')],
    defaultUnit: 0,
    rating: 4.7,
    ratings: '12,804',
    flavour: 'Assorted',
    shelfLife: '6 months',
    tags: ['gifts', 'premium'],
  },
  {
    id: 'gold-box',
    name: 'Cocoa Co. Celebrations Gift Pack',
    brand: 'Cocoa Co.',
    art: { kind: 'box', color: '#5B2C8C', accent: '#F1C75B', label: 'Celebrate', brand: 'Cocoa Co.' },
    hero: ['#EDE4F7', '#D3C2EA'],
    units: [u('196 g', 199, 220, '₹102/100 g')],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '48,213',
    flavour: 'Assorted',
    shelfLife: '9 months',
    tags: ['gifts', 'packs'],
  },
];

export const productById = Object.fromEntries(products.map((p) => [p.id, p])) as Record<string, Product>;

export type Subcategory = { id: string; name: string; art: string; tag: string };

/** The left rail on the listing. `art` is a product id drawn as the thumbnail. */
export const subcategories: Subcategory[] = [
  { id: 'all', name: 'Chocolates', art: 'silk-family', tag: 'chocolates' },
  { id: 'packs', name: 'Chocolate Packs', art: 'caramel-stars', tag: 'packs' },
  { id: 'gifts', name: 'Chocolate Gift Pack', art: 'praline-box', tag: 'gifts' },
  { id: 'wafers', name: 'Wafers', art: 'crunchio-4', tag: 'wafers' },
  { id: 'minis', name: 'Minis & Bites', art: 'mellow-bag', tag: 'minis' },
  { id: 'premium', name: 'Premium', art: 'velve-dark', tag: 'premium' },
  { id: 'bars', name: 'Bars', art: 'silk-fruitnut', tag: 'bars' },
];

export function productsFor(tag: string) {
  return products.filter((p) => p.tags.includes(tag));
}

export const brands = [
  { name: 'Cocoa Co.', color: '#3B1C7A', fg: '#F1C75B' },
  { name: 'Crunchio', color: '#D2121C', fg: '#FFFFFF' },
  { name: 'Velvé', color: '#14213D', fg: '#D4AF37' },
  { name: 'Mellow', color: '#FFD233', fg: '#E8327A' },
  { name: 'Zesto', color: '#5B1E86', fg: '#FFD60A' },
];

export type Category = { id: string; name: string; emoji: string[] };
export type Section = { title: string; items: Category[] };

const c = (id: string, name: string, emoji: string[]): Category => ({ id, name, emoji });

/** The categories home. Every tile opens the same chocolate catalogue for now. */
export const sections: Section[] = [
  {
    title: 'Grocery & Kitchen',
    items: [
      c('veg', 'Vegetables\n& Fruits', ['🍉', '🥦', '🥕']),
      c('atta', 'Atta, Rice\n& Dal', ['🌾', '🍚']),
      c('oil', 'Oil, Ghee\n& Masala', ['🫒', '🌶️']),
      c('dairy', 'Dairy, Bread\n& Eggs', ['🥛', '🍞', '🥚']),
      c('bakery', 'Bakery\n& Biscuits', ['🍪', '🥐']),
      c('dryfruits', 'Dry Fruits\n& Cereals', ['🥜', '🥣']),
      c('meat', 'Chicken,\nMeat & Fish', ['🍗', '🐟']),
      c('kitchen', 'Kitchenware\n& Appliances', ['🍳', '🫖']),
    ],
  },
  {
    title: 'Snacks & Drinks',
    items: [
      c('chips', 'Chips &\nNamkeen', ['🍿', '🥨']),
      c('sweets', 'Sweets &\nChocolates', ['🍫', '🍬']),
      c('drinks', 'Drinks\n& Juices', ['🥤', '🧃']),
      c('tea', 'Tea, Coffee\n& Milk Drinks', ['☕️', '🫖']),
      c('instant', 'Instant\nFood', ['🍜', '🥫']),
      c('sauces', 'Sauces\n& Spreads', ['🍯', '🥫']),
      c('paan', 'Paan\nCorner', ['🌿', '🍃']),
      c('icecream', 'Ice Creams\n& More', ['🍦', '🍨']),
    ],
  },
  {
    title: 'Beauty & Personal Care',
    items: [
      c('bath', 'Bath\n& Body', ['🧴', '🧼']),
      c('hair', 'Hair', ['💇', '🪮']),
      c('skin', 'Skin\n& Face', ['🧖', '🧴']),
      c('beauty', 'Beauty &\nCosmetics', ['💄', '💅']),
      c('feminine', 'Feminine\nHygiene', ['🌸', '🧻']),
      c('baby', 'Baby\nCare', ['🍼', '🧸']),
      c('pharma', 'Health &\nPharma', ['💊', '🩹']),
      c('wellness', 'Sexual\nWellness', ['❤️', '🫧']),
    ],
  },
  {
    title: 'Household Essentials',
    items: [
      c('home', 'Home &\nLifestyle', ['🪴', '🛋️']),
      c('cleaners', 'Cleaners &\nRepellents', ['🧽', '🧹']),
      c('electronics', 'Electronics', ['🔌', '💡']),
      c('stationery', 'Stationery\n& Games', ['✏️', '🎲']),
    ],
  },
];
