import type { ImageSource } from 'expo-image';

export type Shoe = {
  id: string;
  name: string;
  /** Lowest price in any size, on the grid. */
  from: number;
  /** Price in your size, on the shoe's page. */
  price: number;
  /** The day it comes out, or came out. */
  date?: string;
  style: string;
  color: string;
  /** Height of the shoe itself in its 720 x 376 picture. */
  tall: number;
  big: ImageSource;
  small: ImageSource;
};

/** The pack in the recording's order. Prices are made up; names, colours and style codes are the real shoes'. */
export const shoes: Shoe[] = [
  {
    id: 'marshmallow',
    name: "Vans Premium Old Skool 36 Pearlized 'Marshmallow White'",
    from: 167,
    price: 183,
    date: 'OCT\n8',
    style: 'VN000ZB8CDA',
    color: 'Marshmallow',
    tall: 309,
    big: require('@/assets/goat/marshmallow.webp'),
    small: require('@/assets/goat/marshmallow-small.webp'),
  },
  {
    id: 'black-navy',
    name: "Vans Old Skool 36 LX 'Pearlized Pack - Black Navy'",
    from: 210,
    price: 229,
    date: 'NOV\n19',
    style: 'VN000E8VYA6',
    color: 'Black / Navy',
    tall: 304,
    big: require('@/assets/goat/black-navy.webp'),
    small: require('@/assets/goat/black-navy-small.webp'),
  },
  {
    id: 'fuchsia-red',
    name: "Vans Old Skool 36 LX 'Pearlized Pack - Fuchsia Red'",
    from: 229,
    price: 248,
    style: 'VN000E8VHLE',
    color: 'Fuchsia Red',
    tall: 309,
    big: require('@/assets/goat/fuchsia-red.webp'),
    small: require('@/assets/goat/fuchsia-red-small.webp'),
  },
  {
    id: 'black',
    name: "Vans Old Skool 36 'Pearlized Pack - Black'",
    from: 487,
    price: 487,
    date: '2024',
    style: 'VN000S52BLK',
    color: 'Black',
    tall: 314,
    big: require('@/assets/goat/black.webp'),
    small: require('@/assets/goat/black-small.webp'),
  },
  {
    id: 'marshmallow-black',
    name: "Vans LX Old Skool 36 Pearlized 'Marshmallow Black'",
    from: 308,
    price: 1048,
    date: 'NOV\n27',
    style: 'VN000ZB8BPR',
    color: 'Black / Marshmallow',
    tall: 291,
    big: require('@/assets/goat/marshmallow-black.webp'),
    small: require('@/assets/goat/marshmallow-black-small.webp'),
  },
  {
    id: 'racing-red',
    name: "Vans Old Skool 36 'Pearlized Pack - Racing Red'",
    from: 283,
    price: 337,
    date: 'APR\n21',
    style: 'VN000E8VIZQ',
    color: 'Racing Red',
    tall: 304,
    big: require('@/assets/goat/racing-red.webp'),
    small: require('@/assets/goat/racing-red-small.webp'),
  },
  {
    id: 'vintage-cocoa',
    name: "Vans LX Old Skool 36 'Pearlized Pack - Vintage Cocoa'",
    from: 234,
    price: 321,
    date: 'APR\n21',
    style: 'VN000E8VFST',
    color: 'Vintage Cocoa',
    tall: 297,
    big: require('@/assets/goat/vintage-cocoa.webp'),
    small: require('@/assets/goat/vintage-cocoa-small.webp'),
  },
  {
    id: 'blackout',
    name: "Vans Premium Classic Slip-On 'Pearlized Pack - Blackout'",
    from: 108,
    price: 183,
    date: 'MAR\n19',
    style: 'VN000D9PBKA',
    color: 'Black / Black',
    tall: 257,
    big: require('@/assets/goat/blackout.webp'),
    small: require('@/assets/goat/blackout-small.webp'),
  },
  {
    id: 'indigo',
    name: "Vans Premium Classic Slip-On 'Pearlized Pack - Indigo Blue'",
    from: 124,
    price: 147,
    date: 'MAR\n19',
    style: 'VN000D9PIND',
    color: 'Indigo',
    tall: 253,
    big: require('@/assets/goat/indigo.webp'),
    small: require('@/assets/goat/indigo-small.webp'),
  },
  {
    id: 'camo',
    name: "Vans Premium Classic Slip-On 'Pearlized Pack - Camo Black'",
    from: 185,
    price: 268,
    date: 'MAR\n19',
    style: 'VN000D9PCAK',
    color: 'Camo / Black',
    tall: 244,
    big: require('@/assets/goat/camo.webp'),
    small: require('@/assets/goat/camo-small.webp'),
  },
  {
    id: 'tweed-red',
    name: "Harris Tweed x Vans LX Classic Slip-On 98 'Tweed Red Blue'",
    from: 259,
    price: 291,
    date: '2026',
    style: 'VN000E96BJN',
    color: 'Red / Multi',
    tall: 256,
    big: require('@/assets/goat/tweed-red.webp'),
    small: require('@/assets/goat/tweed-red-small.webp'),
  },
  {
    id: 'floral',
    name: "Vans LX Old Skool 36 'Floral Rivets - Black Multi'",
    from: 338,
    price: 352,
    date: '2026',
    style: 'VN000E8VBML',
    color: 'Black / Multi',
    tall: 318,
    big: require('@/assets/goat/floral.webp'),
    small: require('@/assets/goat/floral-small.webp'),
  },
  {
    id: 'yacht-club',
    name: "Vans Premium Old Skool 36 Pearlized 'Yacht Club'",
    from: 122,
    price: 164,
    style: 'VN000E8VBGK',
    color: 'Green / Multi',
    tall: 300,
    big: require('@/assets/goat/yacht-club.webp'),
    small: require('@/assets/goat/yacht-club-small.webp'),
  },
  {
    id: 'fluro-lime',
    name: "Vans Old Skool 36 LX 'Pearlized Pack - Fluro Lime'",
    from: 251,
    price: 379,
    style: 'VN000E8VHHC',
    color: 'Black / Fluro Lime',
    tall: 303,
    big: require('@/assets/goat/fluro-lime.webp'),
    small: require('@/assets/goat/fluro-lime-small.webp'),
  },
  {
    id: 'tweed-navy',
    name: "Harris Tweed x Vans LX Old Skool 36 'Tweed Navy Blue'",
    from: 183,
    price: 280,
    style: 'VN000E8VBIP',
    color: 'Navy / Multi',
    tall: 304,
    big: require('@/assets/goat/tweed-navy.webp'),
    small: require('@/assets/goat/tweed-navy-small.webp'),
  },
];

export const LAST = shoes.length - 1;
export const PER_PAGE = 9;

export const collections: { label: string; title?: string; picture: ImageSource }[] = [
  { label: 'Vans Pearlized', picture: require('@/assets/goat/thumb-pearlized.webp') },
  { label: 'Trending: Vans Collabs', title: 'Trending:\nVans Collabs', picture: require('@/assets/goat/thumb-collabs.webp') },
  { label: 'Vans Sk8 Hi', title: 'Vans Sk8 Hi', picture: require('@/assets/goat/thumb-sk8-hi.webp') },
  { label: 'The Balance of Innovation', title: 'The Balance\nof Innovatio…', picture: require('@/assets/goat/thumb-skater.webp') },
  { label: 'Vans Knu + Old Skool', title: 'Vans Knu +\nOld Skool', picture: require('@/assets/goat/thumb-knu.webp') },
  { label: 'Classic Slip-Ons', title: 'Classic\nSlip-Ons', picture: require('@/assets/goat/thumb-slip-on.webp') },
  { label: 'Harris Tweed x Vans', title: 'Harris Tweed\nx Vans', picture: require('@/assets/goat/thumb-tweed.webp') },
];

export const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;
