import type { ImageSource } from 'expo-image';

import type { IconProps } from '@/components/icon';

type Symbol = Pick<IconProps, 'sf' | 'ion'>;

export type CategoryId = 'lakefront' | 'icons' | 'omg' | 'views' | 'creative' | 'cabins' | 'pools' | 'country';

/** Two symbols for the lakefront: a lodge standing on its waves. */
export const CATEGORIES: { id: CategoryId; name: string; icon: Symbol; under?: Symbol }[] = [
  { id: 'lakefront', name: 'Lakefront', icon: { sf: 'house.lodge', ion: 'home-outline' }, under: { sf: 'water.waves', ion: 'water-outline' } },
  { id: 'icons', name: 'Icons', icon: { sf: 'ticket', ion: 'ticket-outline' } },
  { id: 'omg', name: 'OMG!', icon: { sf: 'sparkles', ion: 'sparkles-outline' } },
  { id: 'views', name: 'Amazing views', icon: { sf: 'photo.artframe', ion: 'image-outline' } },
  { id: 'creative', name: 'Creative spaces', icon: { sf: 'paintpalette', ion: 'color-palette-outline' } },
  { id: 'cabins', name: 'Cabins', icon: { sf: 'tent', ion: 'bonfire-outline' } },
  { id: 'pools', name: 'Amazing pools', icon: { sf: 'figure.pool.swim', ion: 'water-outline' } },
  { id: 'country', name: 'Countryside', icon: { sf: 'tree', ion: 'leaf-outline' } },
];

export type RegionId = 'flexible' | 'utah' | 'europe' | 'italy' | 'california' | 'uk';

export const REGIONS: { id: RegionId; name: string; map: ImageSource }[] = [
  { id: 'flexible', name: 'I’m flexible', map: require('@/assets/airbnb/world.webp') },
  { id: 'utah', name: 'Utah', map: require('@/assets/airbnb/utah.webp') },
  { id: 'europe', name: 'Europe', map: require('@/assets/airbnb/europe.webp') },
  { id: 'italy', name: 'Italy', map: require('@/assets/airbnb/italy.webp') },
  { id: 'california', name: 'California', map: require('@/assets/airbnb/california.webp') },
  { id: 'uk', name: 'United Kingdom', map: require('@/assets/airbnb/united-kingdom.webp') },
];

export interface Listing {
  id: string;
  title: string;
  spot: string;
  rating: string;
  /** Days from today to the first free night, and for how long. */
  from: number;
  nights: number;
  night: number;
  regions: RegionId[];
  categories: CategoryId[];
  photos: ImageSource[];
}

/** The places, names and prices are made up; the houses are real ones in freely licensed photographs. */
export const LISTINGS: Listing[] = [
  {
    id: 'willow',
    title: 'Three Coves, Alabama',
    spot: 'Heron Lake',
    rating: '5.0',
    from: 9,
    nights: 5,
    night: 412,
    regions: [],
    categories: ['lakefront', 'views'],
    photos: [
      require('@/assets/airbnb/willow-1.webp'),
      require('@/assets/airbnb/willow-2.webp'),
      require('@/assets/airbnb/willow-3.webp'),
      require('@/assets/airbnb/willow-4.webp'),
      require('@/assets/airbnb/willow-5.webp'),
    ],
  },
  {
    id: 'pleasant',
    title: 'Alder Falls, New York',
    spot: 'Lake Osprey',
    rating: '4.87',
    from: 21,
    nights: 4,
    night: 186,
    regions: [],
    categories: ['lakefront', 'cabins'],
    photos: [require('@/assets/airbnb/pleasant-1.webp'), require('@/assets/airbnb/pleasant-2.webp'), require('@/assets/airbnb/pleasant-3.webp')],
  },
  {
    id: 'caragh',
    title: 'Glenfarra, Ireland',
    spot: 'Lough Sillan shore',
    rating: '4.96',
    from: 14,
    nights: 6,
    night: 338,
    regions: ['europe'],
    categories: ['lakefront', 'views', 'country'],
    photos: [
      require('@/assets/airbnb/caragh-1.webp'),
      require('@/assets/airbnb/caragh-2.webp'),
      require('@/assets/airbnb/caragh-3.webp'),
      require('@/assets/airbnb/caragh-4.webp'),
      require('@/assets/airbnb/caragh-5.webp'),
    ],
  },
  {
    id: 'mesa',
    title: 'Sandbar Mesa, Utah',
    spot: 'High desert, no one for miles',
    rating: '4.98',
    from: 5,
    nights: 5,
    night: 465,
    regions: ['utah'],
    categories: ['icons', 'omg', 'views', 'creative', 'pools'],
    photos: [
      require('@/assets/airbnb/mesa-1.webp'),
      require('@/assets/airbnb/mesa-2.webp'),
      require('@/assets/airbnb/mesa-3.webp'),
      require('@/assets/airbnb/mesa-4.webp'),
      require('@/assets/airbnb/mesa-5.webp'),
    ],
  },
  {
    id: 'aframe',
    title: 'Fernhollow, California',
    spot: 'A-frame under the redwoods',
    rating: '4.91',
    from: 11,
    nights: 3,
    night: 274,
    regions: ['california'],
    categories: ['icons', 'omg', 'creative', 'cabins'],
    photos: [
      require('@/assets/airbnb/aframe-1.webp'),
      require('@/assets/airbnb/aframe-2.webp'),
      require('@/assets/airbnb/aframe-3.webp'),
      require('@/assets/airbnb/aframe-4.webp'),
    ],
  },
  {
    id: 'villa',
    title: 'Montevara, Italy',
    spot: 'Olive hills',
    rating: '4.93',
    from: 30,
    nights: 7,
    night: 521,
    regions: ['europe', 'italy'],
    categories: ['views', 'pools', 'country'],
    photos: [
      require('@/assets/airbnb/villa-1.webp'),
      require('@/assets/airbnb/villa-2.webp'),
      require('@/assets/airbnb/villa-3.webp'),
      require('@/assets/airbnb/villa-4.webp'),
    ],
  },
  {
    id: 'zion',
    title: 'Redstone Fork, Utah',
    spot: 'Under the canyon wall',
    rating: '4.89',
    from: 17,
    nights: 4,
    night: 229,
    regions: ['utah'],
    categories: ['omg', 'views', 'cabins', 'country'],
    photos: [require('@/assets/airbnb/zion-1.webp'), require('@/assets/airbnb/zion-2.webp'), require('@/assets/airbnb/zion-3.webp')],
  },
  {
    id: 'helford',
    title: 'Pendrew, Cornwall',
    spot: 'Thatched cottage by the creek',
    rating: '4.95',
    from: 25,
    nights: 5,
    night: 197,
    regions: ['europe', 'uk'],
    categories: ['icons', 'creative', 'country'],
    photos: [
      require('@/assets/airbnb/helford-1.webp'),
      require('@/assets/airbnb/helford-2.webp'),
      require('@/assets/airbnb/helford-3.webp'),
      require('@/assets/airbnb/helford-4.webp'),
    ],
  },
];

/** What typing in the field finds. */
export const DESTINATIONS: { name: string; note: string; region: RegionId }[] = [
  { name: 'Utah', note: 'State in the United States', region: 'utah' },
  { name: 'Sandbar Mesa', note: 'Town in Utah', region: 'utah' },
  { name: 'Redstone Fork', note: 'Canyon in Utah', region: 'utah' },
  { name: 'Italy', note: 'Country in Europe', region: 'italy' },
  { name: 'Montevara', note: 'Village in Italy', region: 'italy' },
  { name: 'Europe', note: 'Anywhere on the continent', region: 'europe' },
  { name: 'California', note: 'State in the United States', region: 'california' },
  { name: 'Fernhollow', note: 'Forest in California', region: 'california' },
  { name: 'United Kingdom', note: 'Country in Europe', region: 'uk' },
  { name: 'Pendrew', note: 'Fishing village in Cornwall', region: 'uk' },
];

export type GuestKind = 'adults' | 'children' | 'infants' | 'pets';
export const GUEST_KINDS: { id: GuestKind; name: string; note: string; max: number }[] = [
  { id: 'adults', name: 'Adults', note: 'Ages 13 or above', max: 16 },
  { id: 'children', name: 'Children', note: 'Ages 2 – 12', max: 15 },
  { id: 'infants', name: 'Infants', note: 'Under 2', max: 5 },
  { id: 'pets', name: 'Pets', note: 'Bringing a friend?', max: 5 },
];
export type Guests = Record<GuestKind, number>;
export const NO_GUESTS: Guests = { adults: 0, children: 0, infants: 0, pets: 0 };

/** Days counted from today. */
export interface Stay {
  from: number | null;
  to: number | null;
}

export interface Trip {
  region: RegionId;
  /** What was picked, when it is more exact than the region. */
  place: string | null;
  stay: Stay;
  guests: Guests;
}
export const NO_TRIP: Trip = { region: 'flexible', place: null, stay: { from: null, to: null }, guests: NO_GUESTS };

/* Dates. */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY = 86400000;
/** Noon, so that no change of clocks can push a day over. */
const TODAY = (() => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
})();
const dateAt = (day: number) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + day, 12);
const short = (d: Date) => MONTHS[d.getMonth()].slice(0, 3);

export interface Month {
  key: string;
  name: string;
  /** Empty places before the 1st, with Sunday first. */
  lead: number;
  /** The date the first of `days` is. */
  first: number;
  /** The dates of the month, counted from today. */
  days: number[];
}
export function monthsAhead(count: number): Month[] {
  return Array.from({ length: count }, (_, i) => {
    const first = new Date(TODAY.getFullYear(), TODAY.getMonth() + i, 1, 12);
    const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const offset = Math.round((first.getTime() - TODAY.getTime()) / DAY);
    // Weeks of this month that are over are left out.
    const gone = i === 0 ? Math.max(0, TODAY.getDate() - 1 - TODAY.getDay()) : 0;
    return {
      key: `${first.getFullYear()}-${first.getMonth()}`,
      name: `${MONTHS[first.getMonth()]} ${first.getFullYear()}`,
      lead: gone ? 0 : first.getDay(),
      first: gone + 1,
      days: Array.from({ length: length - gone }, (_, d) => offset + gone + d),
    };
  });
}
export const dayName = (day: number) => {
  const d = dateAt(day);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
};
export function range(from: number, to: number) {
  const a = dateAt(from);
  const b = dateAt(to);
  return a.getMonth() === b.getMonth() ? `${short(a)} ${a.getDate()} – ${b.getDate()}` : `${short(a)} ${a.getDate()} – ${short(b)} ${b.getDate()}`;
}

export function stayText({ from, to }: Stay) {
  if (from === null) return null;
  return to === null ? dayName(from) : range(from, to);
}
export function guestsText(g: Guests) {
  const some = (n: number, one: string, more = `${one}s`) => (n ? `${n} ${n === 1 ? one : more}` : null);
  return [some(g.adults + g.children, 'guest'), some(g.infants, 'infant'), some(g.pets, 'pet')].filter(Boolean).join(', ') || null;
}
export const regionName = (id: RegionId) => REGIONS.find((r) => r.id === id)!.name;
export const whereText = (trip: Trip) => trip.place ?? regionName(trip.region);

export const money = (n: number) => `$${n.toLocaleString('en-US')}`;
export function listingDates(l: Listing, stay: Stay) {
  const from = stay.from ?? l.from;
  const nights = stay.from !== null && stay.to !== null ? stay.to - stay.from : l.nights;
  return { nights, text: `${nights} ${nights === 1 ? 'night' : 'nights'} · ${range(from, from + nights)}` };
}

/** The homes for a trip: those in the region, then the rest of the category. */
export function homesFor(trip: Trip, category: CategoryId) {
  const inCategory = LISTINGS.filter((l) => l.categories.includes(category));
  if (trip.region === 'flexible') return { found: inCategory, others: [] as Listing[] };
  const found = LISTINGS.filter((l) => l.regions.includes(trip.region));
  // A place picked by name comes first.
  found.sort((a, b) => Number(b.title.startsWith(trip.place ?? '-')) - Number(a.title.startsWith(trip.place ?? '-')));
  return { found, others: inCategory.filter((l) => !found.includes(l)) };
}
