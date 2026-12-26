export type Dept = 'women' | 'men' | 'else';
export type Sort = 'new' | 'recommended' | 'trending' | 'price-up' | 'price-down' | 'off-up' | 'off-down';
export type Category = 'CLOTHING' | 'SHOES' | 'BAGS';
export type Brand = 'ATELIER MIRE' | 'HALDEN' | 'OKASHI STUDIO';

export type Filters = { dept: Dept; brand: string | null; category: string | null; sale: boolean };

export const DEPTS: { id: Dept; label: string }[] = [
  { id: 'women', label: 'WOMENSWEAR' },
  { id: 'men', label: 'MENSWEAR' },
  { id: 'else', label: 'EVERYTHING ELSE' },
];

export const SORTS: { id: Sort; label: string }[] = [
  { id: 'new', label: 'NEW ARRIVALS' },
  { id: 'recommended', label: 'RECOMMENDED' },
  { id: 'trending', label: 'TRENDING' },
  { id: 'price-up', label: 'PRICE: LOW TO HIGH' },
  { id: 'price-down', label: 'PRICE: HIGH TO LOW' },
  { id: 'off-up', label: 'DISCOUNT: LOW TO HIGH' },
  { id: 'off-down', label: 'DISCOUNT: HIGH TO LOW' },
];

export const CATEGORIES: Category[] = ['CLOTHING', 'SHOES', 'BAGS'];
export const BRANDS: Brand[] = ['ATELIER MIRE', 'HALDEN', 'OKASHI STUDIO'];

export const START: Filters = { dept: 'men', brand: 'ATELIER MIRE', category: null, sale: true };

const BRAND_NAMES: Record<Brand, string> = {
  'ATELIER MIRE': 'Atelier Mire',
  HALDEN: 'Halden',
  'OKASHI STUDIO': 'Okashi Studio',
};

export type Product = {
  id: string;
  name: string;
  brand: Brand;
  brandName: string;
  category: Category;
  depts: Dept[];
  price: number;
  was?: number;
  /** Places in the three editorial orders; "new" is the order of the list itself. */
  recommended: number;
  trending: number;
  image: number;
};

type Row = [
  id: string,
  name: string,
  brand: Brand,
  category: Category,
  depts: string,
  price: number,
  was: number | undefined,
  recommended: number,
  trending: number,
  image: number,
];

const MIRE = 'ATELIER MIRE';
const HALDEN = 'HALDEN';
const OKASHI = 'OKASHI STUDIO';

/** Newest first. The designers are made up; the photographs are real (see assets/ssense/SOURCES.md). */
const ROWS: Row[] = [
  ['boot-suede', 'Suede Heeled Boots', MIRE, 'SHOES', 'mw', 855, 1500, 2, 9, require('@/assets/ssense/boot-suede.webp')],
  ['sneaker', 'Suede Runners', MIRE, 'SHOES', 'm', 581, 880, 11, 1, require('@/assets/ssense/sneaker.webp')],
  ['parka', 'Hooded Down Parka', MIRE, 'CLOTHING', 'mw', 1011, 1630, 4, 6, require('@/assets/ssense/parka.webp')],
  ['cardigan-white', 'Pocket Cardigan', MIRE, 'CLOTHING', 'mw', 369, 820, 1, 14, require('@/assets/ssense/cardigan-white.webp')],
  ['jeans-indigo', 'Straight Raw Jeans', MIRE, 'CLOTHING', 'm', 533, 820, 13, 3, require('@/assets/ssense/jeans-indigo.webp')],
  ['leather-jacket', 'Zip Leather Jacket', MIRE, 'CLOTHING', 'm', 2381, 2645, 3, 2, require('@/assets/ssense/leather-jacket.webp')],
  ['saddle-black', 'Saddle Bag', MIRE, 'BAGS', 'mwe', 227, 360, 5, 10, require('@/assets/ssense/saddle-black.webp')],
  ['loafer', 'Penny Loafers', MIRE, 'SHOES', 'm', 893, 1190, 16, 7, require('@/assets/ssense/loafer.webp')],
  ['bomber', 'Flight Bomber', MIRE, 'CLOTHING', 'm', 754, 1125, 9, 4, require('@/assets/ssense/bomber.webp')],
  ['plaid-coat', 'Plaid Double-Breasted Coat', MIRE, 'CLOTHING', 'mw', 844, 1120, 7, 12, require('@/assets/ssense/plaid-coat.webp')],
  ['boot-white', 'Woven Ankle Boots', HALDEN, 'SHOES', 'w', 506, 1125, 12, 18, require('@/assets/ssense/boot-white.webp')],
  ['duffle', 'Bowling Bag', HALDEN, 'BAGS', 'mwe', 195, 390, 18, 5, require('@/assets/ssense/duffle.webp')],
  ['jeans-black', 'Washed Black Jeans', MIRE, 'CLOTHING', 'mw', 863, 1280, 6, 8, require('@/assets/ssense/jeans-black.webp')],
  ['high-top', 'Slouch High-Tops', MIRE, 'SHOES', 'mw', 711, 790, 8, 16, require('@/assets/ssense/high-top.webp')],
  ['anorak', 'Nylon Shell Jacket', MIRE, 'CLOTHING', 'm', 486, undefined, 15, 11, require('@/assets/ssense/anorak.webp')],
  ['backpack', 'Canvas Backpack', MIRE, 'BAGS', 'me', 2094, 2720, 10, 13, require('@/assets/ssense/backpack.webp')],
  ['cardigan-navy', 'Shawl Collar Cardigan', MIRE, 'CLOTHING', 'm', 664, 910, 14, 15, require('@/assets/ssense/cardigan-navy.webp')],
  ['monk', 'Double Monk Shoes', MIRE, 'SHOES', 'm', 792, 960, 17, 17, require('@/assets/ssense/monk.webp')],
  ['denim-jacket', 'Trucker Jacket', MIRE, 'CLOTHING', 'mw', 913, 1260, 20, 19, require('@/assets/ssense/denim-jacket.webp')],
  ['boot-tall', 'Knee-High Boots', OKASHI, 'SHOES', 'w', 1240, 1680, 19, 21, require('@/assets/ssense/boot-tall.webp')],
  ['boot-woven', 'Woven Leather Boots', MIRE, 'SHOES', 'mw', 896, 995, 21, 20, require('@/assets/ssense/boot-woven.webp')],
  ['trousers', 'Pleated Trousers', MIRE, 'CLOTHING', 'mw', 420, undefined, 24, 23, require('@/assets/ssense/trousers.webp')],
  ['saddle-tan', 'Saddle Bag', OKASHI, 'BAGS', 'we', 164, 285, 22, 24, require('@/assets/ssense/saddle-tan.webp')],
  ['field-coat', 'Suede Field Coat', HALDEN, 'CLOTHING', 'm', 1390, undefined, 23, 22, require('@/assets/ssense/field-coat.webp')],
];

const DEPT_OF: Record<string, Dept> = { m: 'men', w: 'women', e: 'else' };

export const PRODUCTS: Product[] = ROWS.map(([id, name, brand, category, depts, price, was, recommended, trending, image]) => ({
  id,
  name,
  brand,
  brandName: BRAND_NAMES[brand],
  category,
  depts: [...depts].map((d) => DEPT_OF[d]),
  price,
  was,
  recommended,
  trending,
  image,
}));

const off = (p: Product) => (p.was ? 1 - p.price / p.was : 0);

const ORDER: Record<Sort, ((a: Product, b: Product) => number) | null> = {
  new: null,
  recommended: (a, b) => a.recommended - b.recommended,
  trending: (a, b) => a.trending - b.trending,
  'price-up': (a, b) => a.price - b.price,
  'price-down': (a, b) => b.price - a.price,
  'off-up': (a, b) => off(a) - off(b),
  'off-down': (a, b) => off(b) - off(a),
};

export function apply(f: Filters, sort: Sort) {
  const list = PRODUCTS.filter(
    (p) =>
      p.depts.includes(f.dept) &&
      (!f.brand || p.brand === f.brand) &&
      (!f.category || p.category === f.category) &&
      (!f.sale || p.was !== undefined),
  );
  const order = ORDER[sort];
  return order ? list.sort(order) : list;
}
