import type { ImageSource } from 'expo-image';

import type { FaceName } from '../faces';

export type Kind = 'restaurant' | 'café' | 'bar' | 'shop' | 'culture';

export type Place = {
  id: string;
  name: string;
  kind: Kind;
  latitude: number;
  longitude: number;
  tags: string[];
  faces: FaceName[];
  /** How many people have it on their map. */
  count: number;
  photo: ImageSource;
  pin: ImageSource;
};

/** The middle of the map when it opens, and how much of the world one point covers. MapKit fits this inside the safe area, so it shows a little more. */
export const HOME = { latitude: 37.77389, longitude: -122.438, latPerPt: 3.216e-5, lngPerPt: 4.072e-5 };
/** You are here. */
export const YOU = { latitude: 37.77645, longitude: -122.438 };

/** Made-up places on real street corners round Alamo Square, San Francisco. */
export const PLACES: Place[] = [
  {
    id: 'terrace',
    name: 'La Chaise Rouge',
    kind: 'café',
    latitude: 37.77003,
    longitude: -122.44502,
    tags: ['cafe', 'bright', 'sunny', 'airy', 'outside seats'],
    faces: ['field', 'red', 'flowers'],
    count: 22,
    photo: require('@/assets/corner/search/terrace.webp'),
    pin: require('@/assets/corner/search/terrace-pin.webp'),
  },
  {
    id: 'bright',
    name: 'Fernlight Coffee',
    kind: 'café',
    latitude: 37.77224,
    longitude: -122.43753,
    tags: ['cafe', 'vibey', 'indie', 'high ceilings'],
    faces: ['curly', 'lime', 'street'],
    count: 41,
    photo: require('@/assets/corner/search/bright.webp'),
    pin: require('@/assets/corner/search/bright-pin.webp'),
  },
  {
    id: 'counter',
    name: 'Proofroom',
    kind: 'café',
    latitude: 37.77714,
    longitude: -122.44233,
    tags: ['bakery', 'cosy', 'warm', 'fresh bread'],
    faces: ['locs', 'scarf', 'field'],
    count: 38,
    photo: require('@/assets/corner/search/counter.webp'),
    pin: require('@/assets/corner/search/counter-pin.webp'),
  },
  {
    id: 'concrete',
    name: 'Slab & Spoke',
    kind: 'café',
    latitude: 37.77561,
    longitude: -122.44601,
    tags: ['cafe', 'roomy', 'bikes inside', 'fast wifi'],
    faces: ['lime', 'curly', 'locs'],
    count: 17,
    photo: require('@/assets/corner/search/concrete.webp'),
    pin: require('@/assets/corner/search/concrete-pin.webp'),
  },
  {
    id: 'lamps',
    name: 'Copperbell',
    kind: 'restaurant',
    latitude: 37.77733,
    longitude: -122.43852,
    tags: ['restaurant', 'lively', 'brick walls', 'big tables'],
    faces: ['flowers', 'street', 'red'],
    count: 64,
    photo: require('@/assets/corner/search/lamps.webp'),
    pin: require('@/assets/corner/search/lamps-pin.webp'),
  },
  {
    id: 'brick',
    name: 'Old Kiln Coffee',
    kind: 'café',
    latitude: 37.77468,
    longitude: -122.43636,
    tags: ['cafe', 'quiet', 'warm', 'long table'],
    faces: ['scarf', 'field', 'curly'],
    count: 29,
    photo: require('@/assets/corner/search/brick.webp'),
    pin: require('@/assets/corner/search/brick-pin.webp'),
  },
  {
    id: 'arch',
    name: 'Long Vault',
    kind: 'bar',
    latitude: 37.77127,
    longitude: -122.43686,
    tags: ['wine bar', 'calm', 'candles', 'good for two'],
    faces: ['red', 'locs', 'lime'],
    count: 33,
    photo: require('@/assets/corner/search/arch.webp'),
    pin: require('@/assets/corner/search/arch-pin.webp'),
  },
  {
    id: 'blinds',
    name: 'Slats',
    kind: 'café',
    latitude: 37.77099,
    longitude: -122.43215,
    tags: ['cafe', 'window seats', 'plants', 'slow'],
    faces: ['street', 'flowers', 'scarf'],
    count: 12,
    photo: require('@/assets/corner/search/blinds.webp'),
    pin: require('@/assets/corner/search/blinds-pin.webp'),
  },
  {
    id: 'corner',
    name: 'Tall Order',
    kind: 'café',
    latitude: 37.76604,
    longitude: -122.43542,
    tags: ['cafe', 'big windows', 'busy', 'stools'],
    faces: ['field', 'lime', 'red'],
    count: 26,
    photo: require('@/assets/corner/search/corner.webp'),
    pin: require('@/assets/corner/search/corner-pin.webp'),
  },
  {
    id: 'garage',
    name: 'Roll-Up Roasters',
    kind: 'café',
    latitude: 37.77625,
    longitude: -122.43775,
    tags: ['cafe', 'roastery', 'loud', 'open air'],
    faces: ['curly', 'scarf', 'street'],
    count: 57,
    photo: require('@/assets/corner/search/garage.webp'),
    pin: require('@/assets/corner/search/garage-pin.webp'),
  },
  {
    id: 'barista',
    name: 'Second Shift',
    kind: 'shop',
    latitude: 37.77437,
    longitude: -122.43120,
    tags: ['coffee shop', 'open late', 'plugs', 'friendly'],
    faces: ['locs', 'red', 'flowers'],
    count: 19,
    photo: require('@/assets/corner/search/barista.webp'),
    pin: require('@/assets/corner/search/barista-pin.webp'),
  },
  {
    id: 'ovens',
    name: 'Night Crumb',
    kind: 'restaurant',
    latitude: 37.76907,
    longitude: -122.43184,
    tags: ['kitchen', 'open late', 'cosy', 'counter seats'],
    faces: ['lime', 'street', 'field'],
    count: 45,
    photo: require('@/assets/corner/search/ovens.webp'),
    pin: require('@/assets/corner/search/ovens-pin.webp'),
  },
];

export const IDEAS = ['first date but not too fancy', 'spots to co-work from', 'for a sunny day'];

/** Corner itself puts the system's emoji in these. */
export const KINDS: { kind: Kind; emoji: string }[] = [
  { kind: 'restaurant', emoji: '🍽️' },
  { kind: 'café', emoji: '☕️' },
  { kind: 'bar', emoji: '🍸' },
  { kind: 'shop', emoji: '👜' },
  { kind: 'culture', emoji: '🏛️' },
];

/** Stands in for the search: the same places, in an order that belongs to the words. */
export function search(words: string): Place[] {
  const q = words.trim().toLowerCase();
  if (q === IDEAS[1]) return PLACES;
  let seed = 7;
  for (const c of q) seed = (seed * 31 + c.charCodeAt(0)) % 9973;
  const rank = (p: Place, i: number) => (p.kind === q ? -1e4 : 0) + ((i + 3) * (seed + 11) * 131) % 997;
  return PLACES.map((p, i) => ({ p, r: rank(p, i) }))
    .sort((a, b) => a.r - b.r)
    .map(({ p }) => p);
}
