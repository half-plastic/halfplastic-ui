import type { ImageSource } from 'expo-image';

export type Unit = { weight: string; price: number; mrp: number; perUnit: string };

/** One picture in the product page's carousel. */
export type Slide = {
  source: ImageSource;
  /** A full-bleed square photo; otherwise a cut-out pack that sits on the hero backdrop. */
  photo?: boolean;
  /** The photo is dark where the paging dots sit. */
  dark?: boolean;
};

export type BrandName = 'Cadbury' | 'Nestlé' | 'Ferrero' | 'Lindt' | "Hershey's" | 'Amul' | 'Snickers';

type Tag = 'chocolates' | 'packs' | 'gifts' | 'wafers' | 'minis' | 'premium' | 'bars';

export type Product = {
  id: string;
  name: string;
  brand: BrandName;
  /** The first is the front of the pack: the tile shows it too, and the card zooms out of it. */
  slides: [Slide, ...Slide[]];
  /** Hero carousel backdrop, top → bottom. */
  hero: [string, string];
  units: Unit[];
  /** Index of the unit shown on the tile. */
  defaultUnit: number;
  rating: number;
  ratings: string;
  flavour: string;
  shelfLife: string;
  tags: Tag[];
  ad?: boolean;
};

/** `grams` is the total weight, which the per-unit price is worked out from. */
function u(weight: string, grams: number, price: number, mrp: number): Unit {
  const per = grams < 50 ? 10 : 100;
  const each = (price / grams) * per;
  return { weight, price, mrp, perUnit: `₹${Number(each.toFixed(each < 100 ? 1 : 0))}/${per} g` };
}

/*
 * Real products, sizes and MRPs; the selling prices, ratings and shelf lives
 * are filled in to look right. Where each picture came from, and who owns it,
 * is in `assets/blinkit/SOURCES.md`.
 */
export const products: Product[] = [
  {
    id: 'silk',
    name: 'Cadbury Dairy Milk Silk Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/silk.webp') },
      { source: require('@/assets/blinkit/silk-2.webp'), photo: true, dark: true },
      { source: require('@/assets/blinkit/silk-3.webp') },
    ],
    hero: ['#E9DDF5', '#CDB6E6'],
    units: [u('55 g', 55, 99, 105), u('140 g', 140, 211, 225)],
    defaultUnit: 1,
    rating: 4.6,
    ratings: '1.7 lac',
    flavour: 'Milk Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
    ad: true,
  },
  {
    id: 'kitkat',
    name: 'Nestlé KitKat 4 Finger Coated Wafer Bar',
    brand: 'Nestlé',
    slides: [
      { source: require('@/assets/blinkit/kitkat.webp') },
      { source: require('@/assets/blinkit/kitkat-2.webp'), photo: true, dark: true },
      { source: require('@/assets/blinkit/kitkat-3.webp') },
    ],
    hero: ['#FFEFD9', '#FAD0A0'],
    units: [u('38.5 g', 38.5, 30, 30), u('2 x 38.5 g', 77, 57, 60), u('3 x 38.5 g', 115.5, 84, 90)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '6 lac',
    flavour: 'Milk Chocolate',
    shelfLife: '9 months',
    tags: ['chocolates', 'wafers'],
  },
  {
    id: 'silk-oreo',
    name: 'Cadbury Dairy Milk Silk Oreo Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/silk-oreo.webp') },
      { source: require('@/assets/blinkit/silk-oreo-2.webp'), photo: true, dark: true },
    ],
    hero: ['#DDF1F8', '#A9D8EA'],
    units: [u('58.5 g', 58.5, 95, 100), u('124 g', 124, 202, 215)],
    defaultUnit: 1,
    rating: 4.6,
    ratings: '1.6 lac',
    flavour: 'Cookies & Cream',
    shelfLife: '9 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'silk-fruit-nut',
    name: 'Cadbury Dairy Milk Silk Fruit & Nut Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/silk-fruit-nut.webp') },
      { source: require('@/assets/blinkit/silk-fruit-nut-2.webp'), photo: true, dark: true },
      { source: require('@/assets/blinkit/silk-fruit-nut-3.webp'), photo: true },
    ],
    hero: ['#F9DEDC', '#EDB4B2'],
    units: [u('51 g', 51, 95, 100), u('129 g', 129, 202, 215)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '1.4 lac',
    flavour: 'Fruit & Nut',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'snickers',
    name: 'Snickers Peanut Filled Chocolate Bar',
    brand: 'Snickers',
    slides: [
      { source: require('@/assets/blinkit/snickers.webp') },
    ],
    hero: ['#F3E3CD', '#DDBD93'],
    units: [u('40 g', 40, 45, 45), u('3 x 40 g', 120, 129, 135)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '2.1 lac',
    flavour: 'Peanut & Caramel',
    shelfLife: '9 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'silk-hazelnut',
    name: 'Cadbury Dairy Milk Silk Hazelnut Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/silk-hazelnut.webp') },
      { source: require('@/assets/blinkit/silk-hazelnut-2.webp'), photo: true, dark: true },
      { source: require('@/assets/blinkit/silk-hazelnut-3.webp'), photo: true },
    ],
    hero: ['#FCE6CC', '#F3BE83'],
    units: [u('134 g', 134, 204, 215)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '48,213',
    flavour: 'Hazelnut',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'munch-max',
    name: 'Nestlé Munch Max Choco Coated Wafer Bar',
    brand: 'Nestlé',
    slides: [
      { source: require('@/assets/blinkit/munch-max.webp') },
      { source: require('@/assets/blinkit/munch-max-2.webp'), photo: true, dark: true },
    ],
    hero: ['#FBD3E6', '#F29BC5'],
    units: [u('38.5 g', 38.5, 20, 20), u('4 x 38.5 g', 154, 76, 80)],
    defaultUnit: 0,
    rating: 4.4,
    ratings: '3.2 lac',
    flavour: 'Chocolate',
    shelfLife: '9 months',
    tags: ['chocolates', 'wafers'],
  },
  {
    id: 'five-star',
    name: 'Cadbury 5 Star Chocolatey Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/five-star.webp') },
      { source: require('@/assets/blinkit/five-star-2.webp') },
    ],
    hero: ['#E4552F', '#B8321A'],
    units: [u('33 g', 33, 20, 20), u('3 x 33 g', 99, 57, 60)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '2.4 lac',
    flavour: 'Caramel & Nougat',
    shelfLife: '9 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'dairy-milk',
    name: 'Cadbury Dairy Milk Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/dairy-milk.webp') },
      { source: require('@/assets/blinkit/dairy-milk-2.webp'), photo: true, dark: true },
    ],
    hero: ['#E6E0F6', '#C3B5E8'],
    units: [u('46 g', 46, 50, 53), u('2 x 46 g', 92, 98, 106)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '5 lac',
    flavour: 'Milk Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'fuse',
    name: 'Cadbury Fuse Peanut & Caramel Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/fuse.webp') },
      { source: require('@/assets/blinkit/fuse-2.webp'), photo: true, dark: true },
      { source: require('@/assets/blinkit/fuse-3.webp'), photo: true, dark: true },
      { source: require('@/assets/blinkit/fuse-4.webp') },
    ],
    hero: ['#FFB27A', '#FF7A3D'],
    units: [u('43 g', 43, 43, 45), u('3 x 43 g', 129, 123, 135)],
    defaultUnit: 0,
    rating: 4.4,
    ratings: '86,540',
    flavour: 'Peanut & Caramel',
    shelfLife: '9 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'bournville',
    name: 'Cadbury Bournville Classic 50% Dark Chocolate Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/bournville.webp') },
      { source: require('@/assets/blinkit/bournville-2.webp') },
    ],
    hero: ['#EADFCB', '#CDB48A'],
    units: [u('75 g', 75, 128, 135)],
    defaultUnit: 0,
    rating: 4.4,
    ratings: '64,902',
    flavour: 'Dark Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars', 'premium'],
  },
  {
    id: 'amul-dark',
    name: 'Amul 55% Dark Chocolate Bar',
    brand: 'Amul',
    slides: [
      { source: require('@/assets/blinkit/amul-dark.webp') },
      { source: require('@/assets/blinkit/amul-dark-2.webp') },
    ],
    hero: ['#F6D9C4', '#E8A67E'],
    units: [u('150 g', 150, 171, 180)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '92,317',
    flavour: 'Dark Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars'],
  },
  {
    id: 'kitkat-chunky',
    name: 'Nestlé KitKat Chunky Caramel Coated Wafer Bar',
    brand: 'Nestlé',
    slides: [
      { source: require('@/assets/blinkit/kitkat-chunky.webp') },
      { source: require('@/assets/blinkit/kitkat-chunky-2.webp') },
    ],
    hero: ['#F6E6DA', '#E2BFA5'],
    units: [u('42 g', 42, 85, 90)],
    defaultUnit: 0,
    rating: 4.3,
    ratings: '9,874',
    flavour: 'Caramel',
    shelfLife: '9 months',
    tags: ['chocolates', 'wafers'],
  },
  {
    id: 'lindt-70',
    name: 'Lindt Excellence 70% Cocoa Dark Chocolate Bar',
    brand: 'Lindt',
    slides: [
      { source: require('@/assets/blinkit/lindt-70.webp') },
    ],
    hero: ['#C9D3E6', '#93A5C6'],
    units: [u('100 g', 100, 549, 599)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '22,410',
    flavour: 'Dark Chocolate',
    shelfLife: '12 months',
    tags: ['chocolates', 'bars', 'premium'],
  },
  {
    id: 'five-star-pack',
    name: 'Cadbury 5 Star Chocolatey Bars, Pack of 6',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/five-star-pack.webp') },
      { source: require('@/assets/blinkit/five-star-pack-2.webp'), photo: true },
      { source: require('@/assets/blinkit/five-star-pack-3.webp'), photo: true, dark: true },
    ],
    hero: ['#DCD3F3', '#B6A5E3'],
    units: [u('6 x 16 g', 96, 50, 53), u('12 x 16 g', 192, 96, 106)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '75,005',
    flavour: 'Caramel & Nougat',
    shelfLife: '9 months',
    tags: ['packs'],
    ad: true,
  },
  {
    id: 'kitkat-minis',
    name: 'Nestlé KitKat Minis Coated Wafer Share Bag',
    brand: 'Nestlé',
    slides: [
      { source: require('@/assets/blinkit/kitkat-minis.webp') },
      { source: require('@/assets/blinkit/kitkat-minis-2.webp') },
    ],
    hero: ['#FFEFD9', '#FAD0A0'],
    units: [u('111 g', 111, 114, 120), u('2 x 111 g', 222, 222, 240)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '98,939',
    flavour: 'Milk Chocolate',
    shelfLife: '9 months',
    tags: ['packs', 'wafers', 'minis'],
  },
  {
    id: 'gems',
    name: 'Cadbury Gems Mini Treats Pack',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/gems.webp') },
      { source: require('@/assets/blinkit/gems-2.webp') },
    ],
    hero: ['#D5F0FB', '#93D4F2'],
    units: [u('94.04 g', 94.04, 95, 100)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '1.3 lac',
    flavour: 'Milk Chocolate',
    shelfLife: '12 months',
    tags: ['packs', 'minis'],
  },
  {
    id: 'dairy-milk-minis',
    name: 'Cadbury Dairy Milk Mini Treats Pack',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/dairy-milk-minis.webp') },
      { source: require('@/assets/blinkit/dairy-milk-minis-2.webp'), photo: true },
    ],
    hero: ['#FFF1C2', '#FBD66B'],
    units: [u('98 g', 98, 126, 133)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '1 lac',
    flavour: 'Milk Chocolate',
    shelfLife: '12 months',
    tags: ['packs', 'minis'],
  },
  {
    id: 'kisses',
    name: "Hershey's Kisses Milk Chocolate Pouch",
    brand: "Hershey's",
    slides: [
      { source: require('@/assets/blinkit/kisses.webp') },
      { source: require('@/assets/blinkit/kisses-2.webp'), photo: true, dark: true },
    ],
    hero: ['#5A3222', '#2E170E'],
    units: [u('103.5 g', 103.5, 147, 155)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '57,660',
    flavour: 'Milk Chocolate',
    shelfLife: '9 months',
    tags: ['packs', 'minis'],
  },
  {
    id: 'perk',
    name: 'Cadbury Perk Choco Coated Wafer Bar',
    brand: 'Cadbury',
    slides: [
      { source: require('@/assets/blinkit/perk.webp') },
      { source: require('@/assets/blinkit/perk-2.webp'), photo: true, dark: true },
    ],
    hero: ['#FFF0A6', '#FFD84D'],
    units: [u('18.2 g', 18.2, 10, 10), u('6 x 18.2 g', 109.2, 57, 60)],
    defaultUnit: 0,
    rating: 4.3,
    ratings: '1.1 lac',
    flavour: 'Chocolate',
    shelfLife: '9 months',
    tags: ['wafers'],
  },
  {
    id: 'ferrero-16',
    name: 'Ferrero Rocher Hazelnut Chocolates, 16 Pieces',
    brand: 'Ferrero',
    slides: [
      { source: require('@/assets/blinkit/ferrero-16.webp') },
    ],
    hero: ['#F8EDD3', '#E8CD93'],
    units: [u('200 g', 200, 499, 549)],
    defaultUnit: 0,
    rating: 4.7,
    ratings: '31,745',
    flavour: 'Hazelnut',
    shelfLife: '9 months',
    tags: ['gifts', 'premium'],
  },
  {
    id: 'ferrero-24',
    name: 'Ferrero Rocher Hazelnut Chocolates Gift Box, 24 Pieces',
    brand: 'Ferrero',
    slides: [
      { source: require('@/assets/blinkit/ferrero-24.webp') },
    ],
    hero: ['#5B3A22', '#341E10'],
    units: [u('300 g', 300, 879, 949)],
    defaultUnit: 0,
    rating: 4.7,
    ratings: '18,206',
    flavour: 'Hazelnut',
    shelfLife: '9 months',
    tags: ['gifts', 'premium'],
  },
  {
    id: 'ferrero-moments',
    name: 'Ferrero Rocher Moments Chocolate Gift Box',
    brand: 'Ferrero',
    slides: [
      { source: require('@/assets/blinkit/ferrero-moments.webp') },
    ],
    hero: ['#3D2416', '#21120A'],
    units: [u('179.2 g', 179.2, 499, 539)],
    defaultUnit: 0,
    rating: 4.5,
    ratings: '12,804',
    flavour: 'Hazelnut',
    shelfLife: '9 months',
    tags: ['gifts', 'premium'],
  },
  {
    id: 'lindor-box',
    name: 'Lindt Lindor Assorted Chocolate Truffles Gift Box',
    brand: 'Lindt',
    slides: [
      { source: require('@/assets/blinkit/lindor-box.webp') },
    ],
    hero: ['#B3202C', '#7C0F1A'],
    units: [u('75 g', 75, 449, 475)],
    defaultUnit: 0,
    rating: 4.6,
    ratings: '4,318',
    flavour: 'Assorted',
    shelfLife: '12 months',
    tags: ['gifts', 'premium'],
  },
];

export const productById = Object.fromEntries(products.map((p) => [p.id, p])) as Record<string, Product>;

export type Subcategory = { id: string; name: string; art: string; tag: Tag };

/** The left rail on the listing. `art` is the product shown as the thumbnail. */
export const subcategories: Subcategory[] = [
  { id: 'all', name: 'Chocolates', art: 'silk', tag: 'chocolates' },
  { id: 'packs', name: 'Chocolate Packs', art: 'five-star-pack', tag: 'packs' },
  { id: 'gifts', name: 'Chocolate Gift Pack', art: 'ferrero-24', tag: 'gifts' },
  { id: 'wafers', name: 'Wafers', art: 'kitkat', tag: 'wafers' },
  { id: 'minis', name: 'Minis & Bites', art: 'gems', tag: 'minis' },
  { id: 'premium', name: 'Premium', art: 'bournville', tag: 'premium' },
  { id: 'bars', name: 'Bars', art: 'dairy-milk', tag: 'bars' },
];

export function productsFor(tag: Tag) {
  return products.filter((p) => p.tags.includes(tag));
}

/** The product page's two shelves: what shares a sub-category with it, then the rest. */
export function shelvesFor(product: Product) {
  const others = products.filter((p) => p.id !== product.id);
  const alike = (p: Product) => p.tags.some((t) => t !== 'chocolates' && product.tags.includes(t));
  return { similar: others.filter(alike).slice(0, 6), top: others.filter((p) => !alike(p)).slice(0, 6) };
}

export type Brand = { name: BrandName; color: string; fg: string };

export const brands: Brand[] = [
  { name: 'Cadbury', color: '#4B1E87', fg: '#FFFFFF' },
  { name: 'Nestlé', color: '#EFEAE4', fg: '#63513D' },
  { name: 'Ferrero', color: '#4A2A14', fg: '#E5C27A' },
  { name: 'Lindt', color: '#14213D', fg: '#D4AF37' },
  { name: "Hershey's", color: '#4B1A12', fg: '#F3E3CF' },
  { name: 'Amul', color: '#D8232A', fg: '#FFFFFF' },
  { name: 'Snickers', color: '#3B2417', fg: '#FFFFFF' },
];

export const brandByName = Object.fromEntries(brands.map((b) => [b.name, b])) as Record<BrandName, Brand>;

export type Category = { id: string; name: string; image: ImageSource };
export type Section = { title: string; items: Category[] };

const c = (id: string, name: string, image: ImageSource): Category => ({ id, name, image });

/** The categories home. Every tile opens the same chocolate catalogue for now. */
export const sections: Section[] = [
  {
    title: 'Grocery & Kitchen',
    items: [
      c('veg', 'Vegetables\n& Fruits', require('@/assets/blinkit/home/veg.webp')),
      c('atta', 'Atta, Rice\n& Dal', require('@/assets/blinkit/home/atta.webp')),
      c('oil', 'Oil, Ghee\n& Masala', require('@/assets/blinkit/home/oil.webp')),
      c('dairy', 'Dairy, Bread\n& Eggs', require('@/assets/blinkit/home/dairy.webp')),
      c('bakery', 'Bakery\n& Biscuits', require('@/assets/blinkit/home/bakery.webp')),
      c('dryfruits', 'Dry Fruits\n& Cereals', require('@/assets/blinkit/home/dryfruits.webp')),
      c('meat', 'Chicken,\nMeat & Fish', require('@/assets/blinkit/home/meat.webp')),
      c('kitchen', 'Kitchenware\n& Appliances', require('@/assets/blinkit/home/kitchen.webp')),
    ],
  },
  {
    title: 'Snacks & Drinks',
    items: [
      c('chips', 'Chips &\nNamkeen', require('@/assets/blinkit/home/chips.webp')),
      c('sweets', 'Sweets &\nChocolates', require('@/assets/blinkit/home-chocolates.webp')),
      c('drinks', 'Drinks\n& Juices', require('@/assets/blinkit/home/drinks.webp')),
      c('tea', 'Tea, Coffee\n& Milk Drinks', require('@/assets/blinkit/home/tea.webp')),
      c('instant', 'Instant\nFood', require('@/assets/blinkit/home/instant.webp')),
      c('sauces', 'Sauces\n& Spreads', require('@/assets/blinkit/home/sauces.webp')),
      c('paan', 'Paan\nCorner', require('@/assets/blinkit/home/paan.webp')),
      c('icecream', 'Ice Creams\n& More', require('@/assets/blinkit/home/icecream.webp')),
    ],
  },
  {
    title: 'Beauty & Personal Care',
    items: [
      c('bath', 'Bath\n& Body', require('@/assets/blinkit/home/bath.webp')),
      c('hair', 'Hair', require('@/assets/blinkit/home/hair.webp')),
      c('skin', 'Skin\n& Face', require('@/assets/blinkit/home/skin.webp')),
      c('beauty', 'Beauty &\nCosmetics', require('@/assets/blinkit/home/beauty.webp')),
      c('feminine', 'Feminine\nHygiene', require('@/assets/blinkit/home/feminine.webp')),
      c('baby', 'Baby\nCare', require('@/assets/blinkit/home/baby.webp')),
      c('pharma', 'Health &\nPharma', require('@/assets/blinkit/home/pharma.webp')),
      c('wellness', 'Sexual\nWellness', require('@/assets/blinkit/home/wellness.webp')),
    ],
  },
  {
    title: 'Household Essentials',
    items: [
      c('home', 'Home &\nLifestyle', require('@/assets/blinkit/home/home.webp')),
      c('cleaners', 'Cleaners &\nRepellents', require('@/assets/blinkit/home/cleaners.webp')),
      c('electronics', 'Electronics', require('@/assets/blinkit/home/electronics.webp')),
      c('stationery', 'Stationery\n& Games', require('@/assets/blinkit/home/stationery.webp')),
    ],
  },
];
