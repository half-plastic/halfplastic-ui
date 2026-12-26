import type { ImageSource } from 'expo-image';

import { FIRST_TILE } from './board-map';

/**
 * Stores, collections, products and prices are made up. The photographs are
 * real: see `assets/shop-surprise/SOURCES.md`. A collection's words are set by
 * the app; its picture, down to the small tiles and shop signs, is one file.
 */
export type Collection = {
  kind: string;
  title: string;
  /** Runs along under the title once it is open. */
  about: string;
  face: number;
  /** White words, over a photograph. */
  dark?: boolean;
  /** The product in the middle, and the shelf the rest come from. */
  first: string;
  shelf: Shelf;
};

export type Gift = { id: string; title: string; price: number; picture: ImageSource; on: Shelf[] };

export type Shelf =
  | 'jewel'
  | 'bag'
  | 'tech'
  | 'outer'
  | 'home'
  | 'shades'
  | 'desk'
  | 'boot'
  | 'art'
  | 'wear'
  | 'toy'
  | 'shoe'
  | 'watch'
  | 'room'
  | 'knit'
  | 'camp'
  | 'camera'
  | 'lamp'
  | 'kitchen'
  | 'party'
  | 'sport'
  | 'book'
  | 'kids'
  | 'hero';

/** What to fill up with when a shelf runs short. */
const NEXT_TO: Record<Shelf, Shelf[]> = {
  jewel: ['watch', 'shades', 'wear'],
  bag: ['shoe', 'outer'],
  tech: ['camera', 'desk'],
  outer: ['wear', 'knit'],
  home: ['lamp', 'room'],
  shades: ['wear', 'watch', 'jewel'],
  desk: ['book', 'lamp'],
  boot: ['shoe', 'outer'],
  art: ['book', 'room'],
  wear: ['outer', 'knit'],
  toy: ['kids', 'party'],
  shoe: ['boot', 'wear'],
  watch: ['jewel', 'shades', 'tech'],
  room: ['lamp', 'home'],
  knit: ['wear', 'outer'],
  camp: ['boot', 'outer', 'kitchen'],
  camera: ['tech', 'desk'],
  lamp: ['room', 'home'],
  kitchen: ['camp', 'home', 'party'],
  party: ['home', 'toy', 'kitchen'],
  sport: ['shoe', 'wear'],
  book: ['art', 'desk'],
  kids: ['toy', 'knit'],
  hero: [],
};

/** Eight by eight, as they lie on the board. */
export const COLLECTIONS: Collection[] = [
  { kind: 'Jewelry & personal accessories', title: 'Statement necklaces', about: 'Pieces that do all the talking at dinner, from estate sales and small studios.', face: require('@/assets/shop-surprise/cards/00.webp'), dark: true, first: 'collar', shelf: 'jewel' },
  { kind: 'Fashion & accessories', title: 'Everyday saddle bags', about: 'Structured leather that softens with you, in black and tan.', face: require('@/assets/shop-surprise/cards/01.webp'), first: 'saddle-tan', shelf: 'bag' },
  { kind: 'Tech, gadgets & desk', title: 'Headphones worth keeping', about: 'Open backs, closed backs and one very good pair of pads.', face: require('@/assets/shop-surprise/cards/02.webp'), dark: true, first: 'headphones-brown', shelf: 'tech' },
  { kind: 'Fashion & accessories', title: 'Most-loved gifts: Ottermoor', about: 'Waxed coats, field bags and boots that get better every winter.', face: require('@/assets/shop-surprise/cards/03.webp'), first: 'field-coat', shelf: 'outer' },
  { kind: 'Home fragrance & cozy', title: 'Candles for long evenings', about: 'Slow-burning wax in smoke, fig and cedar.', face: require('@/assets/shop-surprise/cards/04.webp'), dark: true, first: 'candle-dark', shelf: 'home' },
  { kind: 'Fashion & accessories', title: 'Sunglasses under $100', about: 'Big frames, wooden frames and a pair for the pool.', face: require('@/assets/shop-surprise/cards/05.webp'), dark: true, first: 'lens-red', shelf: 'shades' },
  { kind: 'Tech, gadgets & desk', title: 'Pencil case upgrades', about: 'Good graphite, better sharpeners and a rubber that works.', face: require('@/assets/shop-surprise/cards/06.webp'), first: 'pencils', shelf: 'desk' },
  { kind: 'Sports & outdoors', title: 'Boots for wet leaves', about: 'Rubber toes, wool liners and laces that stay tied.', face: require('@/assets/shop-surprise/cards/07.webp'), dark: true, first: 'duck-boots', shelf: 'boot' },
  { kind: 'Tech, gadgets & desk', title: 'Gift spotlight: Fernlow', about: 'A general store for desks: clips, ink and well-made knives.', face: require('@/assets/shop-surprise/cards/08.webp'), first: 'ink', shelf: 'desk' },
  { kind: 'Books, art & decor', title: 'Posters from the 1890s', about: 'Big colour prints that were pasted on walls the first time round.', face: require('@/assets/shop-surprise/cards/09.webp'), dark: true, first: 'poster-lembree', shelf: 'art' },
  { kind: 'Fashion & accessories', title: 'Bright shirts for dark months', about: 'Mustard, marigold and one loud pattern.', face: require('@/assets/shop-surprise/cards/10.webp'), dark: true, first: 'marigold-shirt', shelf: 'wear' },
  { kind: 'Home fragrance & cozy', title: 'Green thumbs, small pots', about: 'Things that grow on a windowsill, and what to grow them in.', face: require('@/assets/shop-surprise/cards/11.webp'), dark: true, first: 'plants', shelf: 'home' },
  { kind: "Kids' toys", title: 'Old wooden horses', about: 'Carved and painted by hand, one at a time.', face: require('@/assets/shop-surprise/cards/12.webp'), dark: true, first: 'dala', shelf: 'toy' },
  { kind: 'Fashion & accessories', title: 'Most-loved gifts: Pell & Quince', about: 'Soft leather shoes, resoled for life.', face: require('@/assets/shop-surprise/cards/13.webp'), first: 'monk', shelf: 'shoe' },
  { kind: 'Jewelry & personal accessories', title: 'Watches with a face', about: 'Mechanical, readable and built to be handed on.', face: require('@/assets/shop-surprise/cards/14.webp'), dark: true, first: 'steel-watch', shelf: 'watch' },
  { kind: 'Books, art & decor', title: 'Reading nooks, furnished', about: 'A low chair, a tall shelf and a lamp in the right place.', face: require('@/assets/shop-surprise/cards/15.webp'), dark: true, first: 'armchair', shelf: 'room' },
  { kind: 'Fashion & accessories', title: 'Scarves with some volume', about: 'Woven big enough to share.', face: require('@/assets/shop-surprise/cards/16.webp'), dark: true, first: 'scarf-coat', shelf: 'knit' },
  { kind: 'Sports & outdoors', title: 'The Cold Camp Connoisseur', about: 'Canvas, stoves and mugs for people who camp in January.', face: require('@/assets/shop-surprise/cards/17.webp'), first: 'dome-tent', shelf: 'camp' },
  { kind: 'Jewelry & personal accessories', title: 'Gift spotlight: Ondine', about: 'Rings and pearls, set by two sisters in one room.', face: require('@/assets/shop-surprise/cards/18.webp'), first: 'solitaire', shelf: 'jewel' },
  { kind: 'Tech, gadgets & desk', title: 'Cameras that make you wait', about: 'Instant, half-frame and fully manual.', face: require('@/assets/shop-surprise/cards/19.webp'), dark: true, first: 'silver-camera', shelf: 'camera' },
  { kind: 'Fashion & accessories', title: 'Shirt jackets, all weights', about: 'From spring denim to a proper winter check.', face: require('@/assets/shop-surprise/cards/20.webp'), first: 'plaid-coat', shelf: 'outer' },
  { kind: 'Home fragrance & cozy', title: 'Lamps with a warm heart', about: 'Low light for the end of the day.', face: require('@/assets/shop-surprise/cards/21.webp'), dark: true, first: 'pendant-lamp', shelf: 'lamp' },
  { kind: "Kids' toys", title: 'Most-loved gifts: Mossop', about: 'Tin robots and sailing boats that really sail.', face: require('@/assets/shop-surprise/cards/22.webp'), first: 'robot', shelf: 'toy' },
  { kind: 'Fashion & accessories', title: 'Black knits, forever', about: 'Roll necks and fine gauge for every single day.', face: require('@/assets/shop-surprise/cards/23.webp'), dark: true, first: 'roll-neck', shelf: 'knit' },
  { kind: 'Books, art & decor', title: 'Flowers that outlast Sunday', about: 'Stems, vases and a peony or two.', face: require('@/assets/shop-surprise/cards/24.webp'), dark: true, first: 'peonies', shelf: 'home' },
  { kind: 'Food & drink', title: 'Gift spotlight: Saltbox', about: 'Mugs and bottles for slow mornings.', face: require('@/assets/shop-surprise/cards/25.webp'), first: 'black-mug', shelf: 'kitchen' },
  { kind: 'Fashion & accessories', title: 'Backstage denim', about: 'Broken in by somebody else, better for it.', face: require('@/assets/shop-surprise/cards/26.webp'), dark: true, first: 'denim-man', shelf: 'wear' },
  { kind: 'Jewelry & personal accessories', title: 'Weekend holdalls', about: 'One bag, two nights, no wheels.', face: require('@/assets/shop-surprise/cards/27.webp'), dark: true, first: 'canvas-holdall', shelf: 'bag' },
  { kind: 'Jewelry & personal accessories', title: 'Watches for small wrists', about: 'Thin straps, plain dials and one that tells you to stand up.', face: require('@/assets/shop-surprise/cards/28.webp'), dark: true, first: 'gold-watch', shelf: 'watch' },
  { kind: 'Fashion & accessories', title: 'Most-loved gifts: Larch & Loon', about: 'Lakeside knits, loungewear and caps for slow weekends by the water.', face: require('@/assets/shop-surprise/cards/29.webp'), first: 'bobble-cap', shelf: 'hero' },
  { kind: "Kids' toys", title: 'Model trains, very small', about: 'Tiny engines with more detail than they need.', face: require('@/assets/shop-surprise/cards/30.webp'), dark: true, first: 'train', shelf: 'toy' },
  { kind: 'Beauty, self-care & wellness', title: 'Slow bathroom shelf', about: 'Botanical oils and room sprays that smell of outside.', face: require('@/assets/shop-surprise/cards/31.webp'), dark: true, first: 'candle-eucalyptus', shelf: 'home' },
  { kind: 'Sports & outdoors', title: 'Technical outerwear for him', about: 'Shells and fleeces that work above the tree line.', face: require('@/assets/shop-surprise/cards/32.webp'), dark: true, first: 'blanket-coat', shelf: 'outer' },
  { kind: 'Tech, gadgets & desk', title: 'Typewriters, still working', about: 'Ribbon included. Backspace not.', face: require('@/assets/shop-surprise/cards/33.webp'), dark: true, first: 'red-typewriter', shelf: 'desk' },
  { kind: 'Sports & outdoors', title: 'Trainers, grown up', about: 'Suede, leather and soles you can walk all day on.', face: require('@/assets/shop-surprise/cards/34.webp'), first: 'high-top', shelf: 'shoe' },
  { kind: 'Fashion & accessories', title: 'Collected coats', about: 'Tweed and herringbone with real buttons.', face: require('@/assets/shop-surprise/cards/35.webp'), dark: true, first: 'tweed-man', shelf: 'outer' },
  { kind: 'Home fragrance & cozy', title: 'Most-loved gifts: Tarn Supply', about: 'Teal glass, reeds and very clean smells.', face: require('@/assets/shop-surprise/cards/36.webp'), first: 'candle-teal', shelf: 'home' },
  { kind: 'Books, art & decor', title: 'Digital frames & gallery walls', about: 'Hang it, plug it in, forget about it.', face: require('@/assets/shop-surprise/cards/37.webp'), dark: true, first: 'poster-milton', shelf: 'art' },
  { kind: 'Sports & outdoors', title: 'Chelsea boots, sorted', about: 'Woven, plain, white and black.', face: require('@/assets/shop-surprise/cards/38.webp'), first: 'woven-boot', shelf: 'boot' },
  { kind: 'Tech, gadgets & desk', title: 'Couch co-op', about: 'Controllers and headsets for two.', face: require('@/assets/shop-surprise/cards/39.webp'), dark: true, first: 'gamepad', shelf: 'tech' },
  { kind: 'Home fragrance & cozy', title: 'The Early Night Enthusiast', about: 'Soft cushions, warm lamps and nowhere to be.', face: require('@/assets/shop-surprise/cards/40.webp'), first: 'cushions', shelf: 'room' },
  { kind: 'Fashion & accessories', title: 'Red carpet, small budget', about: 'Dresses with a bit of theatre.', face: require('@/assets/shop-surprise/cards/41.webp'), dark: true, first: 'satin-jacket', shelf: 'wear' },
  { kind: 'Tech, gadgets & desk', title: 'Gift spotlight: Inkwell Row', about: 'Notebooks and paper for people who still write.', face: require('@/assets/shop-surprise/cards/42.webp'), first: 'notebook', shelf: 'desk' },
  { kind: 'Food & drink', title: 'Birthday table, done', about: 'Candles, cake and a sparkler for later.', face: require('@/assets/shop-surprise/cards/43.webp'), dark: true, first: 'sparklers', shelf: 'party' },
  { kind: 'Food & drink', title: 'Bar cart basics', about: 'An opener with some history and a small knife for lemons.', face: require('@/assets/shop-surprise/cards/44.webp'), first: 'opener', shelf: 'kitchen' },
  { kind: 'Fashion & accessories', title: 'Beanies for big heads', about: 'Ribbed, rolled and never itchy.', face: require('@/assets/shop-surprise/cards/45.webp'), dark: true, first: 'grey-beanie', shelf: 'knit' },
  { kind: 'Jewelry & personal accessories', title: 'Gift spotlight: Vesper Lane', about: 'Beads, stones and clasps you can do up alone.', face: require('@/assets/shop-surprise/cards/46.webp'), first: 'amber-beads', shelf: 'jewel' },
  { kind: 'Books, art & decor', title: 'A chair to fall asleep in', about: 'Leather slings and sprung oak.', face: require('@/assets/shop-surprise/cards/47.webp'), dark: true, first: 'sling', shelf: 'room' },
  { kind: 'Fashion & accessories', title: 'Most-loved gifts: Kestrel Row', about: 'Coats, denim and a bomber that fits.', face: require('@/assets/shop-surprise/cards/48.webp'), first: 'bomber', shelf: 'outer' },
  { kind: 'Sports & outdoors', title: 'Runners before breakfast', about: 'Light shoes and reflective everything.', face: require('@/assets/shop-surprise/cards/49.webp'), dark: true, first: 'trainers', shelf: 'shoe' },
  { kind: 'Beauty, self-care & wellness', title: 'Yoga, stretch and recover', about: 'Weights that look good left out.', face: require('@/assets/shop-surprise/cards/50.webp'), dark: true, first: 'dumbbells', shelf: 'sport' },
  { kind: "Kids' toys", title: 'Socks with faces', about: 'Foxes, mostly.', face: require('@/assets/shop-surprise/cards/51.webp'), dark: true, first: 'socks', shelf: 'kids' },
  { kind: 'Books, art & decor', title: 'Second-hand first editions', about: 'Cloth covers and gilt spines.', face: require('@/assets/shop-surprise/cards/52.webp'), dark: true, first: 'books-old', shelf: 'book' },
  { kind: 'Home fragrance & cozy', title: 'Statement Christmas lights', about: 'Hundreds of tiny bulbs and one good timer.', face: require('@/assets/shop-surprise/cards/53.webp'), dark: true, first: 'fairy-lights', shelf: 'party' },
  { kind: "Kids' toys", title: 'Most-loved gifts: Juno Pine', about: 'Mittens on strings and hand-sewn flowers.', face: require('@/assets/shop-surprise/cards/54.webp'), first: 'string-mittens', shelf: 'kids' },
  { kind: 'Tech, gadgets & desk', title: 'Sound for the kitchen', about: 'Red cans, warm bass, no cables on the counter.', face: require('@/assets/shop-surprise/cards/55.webp'), dark: true, first: 'headphones-red', shelf: 'tech' },
  { kind: 'Food & drink', title: 'Coffee bundle gift sets', about: 'Beans, a slow pour and the mug to match.', face: require('@/assets/shop-surprise/cards/56.webp'), dark: true, first: 'cocoa', shelf: 'kitchen' },
  { kind: 'Sports & outdoors', title: 'Pocket tools, politely sharp', about: 'Folding knives with wooden handles.', face: require('@/assets/shop-surprise/cards/57.webp'), first: 'folding-knife', shelf: 'camp' },
  { kind: 'Fashion & accessories', title: 'Gift spotlight: Bramblewick', about: 'Totes and cardigans from a mill town.', face: require('@/assets/shop-surprise/cards/58.webp'), first: 'canvas-tote', shelf: 'bag' },
  { kind: 'Fashion & accessories', title: 'Party boots', about: 'Flowers on the outside, wool on the inside.', face: require('@/assets/shop-surprise/cards/59.webp'), dark: true, first: 'flower-boots', shelf: 'boot' },
  { kind: "Kids' toys", title: 'Things your dog will destroy', about: 'Balls, ropes and squeaky fruit. Good luck.', face: require('@/assets/shop-surprise/cards/60.webp'), dark: true, first: 'dog-ball', shelf: 'toy' },
  { kind: 'Home fragrance & cozy', title: 'Stocking fillers: gardeners', about: 'Secateurs, twine and small sharp things.', face: require('@/assets/shop-surprise/cards/61.webp'), first: 'scissors', shelf: 'desk' },
  { kind: 'Sports & outdoors', title: 'Weekend under canvas', about: 'A tent that stands up in a storm.', face: require('@/assets/shop-surprise/cards/62.webp'), dark: true, first: 'tent', shelf: 'camp' },
  { kind: 'Jewelry & personal accessories', title: 'Gift spotlight: Cobb & Daughters', about: 'Pearls and silver, engraved while you wait.', face: require('@/assets/shop-surprise/cards/63.webp'), first: 'pearls', shelf: 'jewel' },
];

/** Where "Surprise me" lands, in turn, and "For me". */
export const SURPRISES = [29, 12, 22, 46, 19, 54];
export const FOR_ME = [39, 60, 57, 2];

const GIFTS: Gift[] = [
  { id: 'win-sweater', title: 'Letter Jacquard Sweater', price: 148, picture: require('@/assets/shop-surprise/products/win-sweater.webp'), on: ['hero', 'knit', 'wear'] },
  { id: 'bobble-cap', title: 'Patterned Fishing Cap', price: 58, picture: require('@/assets/shop-surprise/products/bobble-cap.webp'), on: ['hero', 'knit'] },
  { id: 'striped-beanie', title: 'Bobble Beanie, Navy', price: 44, picture: require('@/assets/shop-surprise/products/striped-beanie.webp'), on: ['hero', 'knit'] },
  { id: 'chunky-beanie', title: 'Hand-Spun Beanie, Plum', price: 52, picture: require('@/assets/shop-surprise/products/chunky-beanie.webp'), on: ['hero', 'knit', 'kids'] },
  { id: 'grey-beanie', title: 'Everyday Rib Beanie', price: 36, picture: require('@/assets/shop-surprise/products/grey-beanie.webp'), on: ['hero', 'knit'] },
  { id: 'blanket-coat', title: 'Lodge Blanket Coat', price: 188, picture: require('@/assets/shop-surprise/products/blanket-coat.webp'), on: ['hero', 'outer', 'knit'] },
  { id: 'roll-neck', title: 'Fine Roll Neck, Black', price: 98, picture: require('@/assets/shop-surprise/products/roll-neck.webp'), on: ['hero', 'knit', 'wear'] },
  { id: 'scarf-coat', title: 'Market Scarf, Oversized', price: 84, picture: require('@/assets/shop-surprise/products/scarf-coat.webp'), on: ['hero', 'knit', 'wear'] },
  { id: 'navy-cardigan', title: 'Shawl Collar Cardigan', price: 128, picture: require('@/assets/shop-surprise/products/navy-cardigan.webp'), on: ['hero', 'knit', 'wear', 'outer'] },
  { id: 'white-cardigan', title: 'Club Cardigan, Cream', price: 118, picture: require('@/assets/shop-surprise/products/white-cardigan.webp'), on: ['hero', 'knit', 'wear'] },
  { id: 'string-mittens', title: 'Mittens on a String', price: 28, picture: require('@/assets/shop-surprise/products/string-mittens.webp'), on: ['hero', 'knit', 'kids'] },
  { id: 'flower-mittens', title: 'Embroidered Mittens', price: 74, picture: require('@/assets/shop-surprise/products/flower-mittens.webp'), on: ['knit', 'kids', 'jewel'] },
  { id: 'flower-gloves', title: 'Beaded Gauntlets', price: 96, picture: require('@/assets/shop-surprise/products/flower-gloves.webp'), on: ['knit', 'kids', 'jewel'] },
  { id: 'marigold-shirt', title: 'Marigold Boxy Shirt', price: 68, picture: require('@/assets/shop-surprise/products/marigold-shirt.webp'), on: ['hero', 'wear'] },
  { id: 'denim-man', title: 'Beach Denim Jacket', price: 110, picture: require('@/assets/shop-surprise/products/denim-man.webp'), on: ['hero', 'wear', 'outer'] },
  { id: 'plaid-coat', title: 'Lakeside Wool Check Coat', price: 210, picture: require('@/assets/shop-surprise/products/plaid-coat.webp'), on: ['hero', 'wear', 'outer'] },
  { id: 'canvas-tote', title: 'Workshop Canvas Tote', price: 38, picture: require('@/assets/shop-surprise/products/canvas-tote.webp'), on: ['hero', 'bag'] },
  { id: 'duck-boots', title: 'Lace-Up Duck Boot', price: 145, picture: require('@/assets/shop-surprise/products/duck-boots.webp'), on: ['hero', 'boot', 'outer'] },
  { id: 'red-shirt', title: 'Heavy Tee, Heather', price: 42, picture: require('@/assets/shop-surprise/products/red-shirt.webp'), on: ['hero', 'wear', 'sport'] },
  { id: 'satin-jacket', title: 'Teal Satin Shirt', price: 120, picture: require('@/assets/shop-surprise/products/satin-jacket.webp'), on: ['wear'] },
  { id: 'swallow-shirt', title: 'Swallow Print Shirt', price: 78, picture: require('@/assets/shop-surprise/products/swallow-shirt.webp'), on: ['wear'] },
  { id: 'tweed-man', title: 'Herringbone Overcoat', price: 320, picture: require('@/assets/shop-surprise/products/tweed-man.webp'), on: ['wear', 'outer'] },
  { id: 'polka-shirt', title: 'Polka Dot Blouse', price: 64, picture: require('@/assets/shop-surprise/products/polka-shirt.webp'), on: ['wear'] },
  { id: 'red-dress', title: 'Cafe Dress, Red', price: 112, picture: require('@/assets/shop-surprise/products/red-dress.webp'), on: ['wear'] },
  { id: 'denim-jacket', title: 'Trucker Shirt, Washed', price: 96, picture: require('@/assets/shop-surprise/products/denim-jacket.webp'), on: ['wear', 'outer'] },
  { id: 'bomber', title: 'Flight Bomber, Sand', price: 165, picture: require('@/assets/shop-surprise/products/bomber.webp'), on: ['wear', 'outer'] },
  { id: 'parka', title: 'Down Parka, Oat', price: 290, picture: require('@/assets/shop-surprise/products/parka.webp'), on: ['outer', 'camp'] },
  { id: 'anorak', title: 'Rain Shell, Moss', price: 130, picture: require('@/assets/shop-surprise/products/anorak.webp'), on: ['outer', 'camp'] },
  { id: 'field-coat', title: 'Waxed Field Coat', price: 240, picture: require('@/assets/shop-surprise/products/field-coat.webp'), on: ['outer', 'camp'] },
  { id: 'leather-jacket', title: 'Leather Zip Jacket', price: 380, picture: require('@/assets/shop-surprise/products/leather-jacket.webp'), on: ['outer', 'wear'] },
  { id: 'indigo-jeans', title: 'High Flare, Indigo', price: 89, picture: require('@/assets/shop-surprise/products/indigo-jeans.webp'), on: ['wear'] },
  { id: 'black-jeans', title: 'Worn-In Jean, Ash', price: 92, picture: require('@/assets/shop-surprise/products/black-jeans.webp'), on: ['wear'] },
  { id: 'curved-jeans', title: 'Curved Leg Jean', price: 99, picture: require('@/assets/shop-surprise/products/curved-jeans.webp'), on: ['wear'] },
  { id: 'backpack', title: 'Roll-Top Field Pack', price: 175, picture: require('@/assets/shop-surprise/products/backpack.webp'), on: ['bag', 'outer', 'camp'] },
  { id: 'duffle', title: 'Top-Handle Bag, Black', price: 260, picture: require('@/assets/shop-surprise/products/duffle.webp'), on: ['bag'] },
  { id: 'saddle-tan', title: 'Saddle Bag, Tan', price: 195, picture: require('@/assets/shop-surprise/products/saddle-tan.webp'), on: ['bag'] },
  { id: 'saddle-black', title: 'Saddle Bag, Black', price: 195, picture: require('@/assets/shop-surprise/products/saddle-black.webp'), on: ['bag'] },
  { id: 'holdall', title: 'Leather Weekender, Oxblood', price: 340, picture: require('@/assets/shop-surprise/products/holdall.webp'), on: ['bag'] },
  { id: 'canvas-holdall', title: 'Canvas Holdall', price: 155, picture: require('@/assets/shop-surprise/products/canvas-holdall.webp'), on: ['bag', 'camp'] },
  { id: 'satchel', title: 'Mustard Satchel', price: 125, picture: require('@/assets/shop-surprise/products/satchel.webp'), on: ['bag'] },
  { id: 'striped-clutch', title: 'Woven Stripe Clutch', price: 58, picture: require('@/assets/shop-surprise/products/striped-clutch.webp'), on: ['bag', 'shades'] },
  { id: 'city-tote', title: 'Every City Tote', price: 22, picture: require('@/assets/shop-surprise/products/city-tote.webp'), on: ['bag'] },
  { id: 'suede-boot', title: 'Block Heel Boot, Navy', price: 180, picture: require('@/assets/shop-surprise/products/suede-boot.webp'), on: ['boot', 'shoe'] },
  { id: 'tall-boot', title: 'Riding Boot, Grey', price: 260, picture: require('@/assets/shop-surprise/products/tall-boot.webp'), on: ['boot'] },
  { id: 'white-boot', title: 'Woven Chelsea, White', price: 170, picture: require('@/assets/shop-surprise/products/white-boot.webp'), on: ['boot', 'shoe'] },
  { id: 'woven-boot', title: 'Woven Chelsea, Black', price: 170, picture: require('@/assets/shop-surprise/products/woven-boot.webp'), on: ['boot', 'shoe'] },
  { id: 'high-top', title: 'Back-Zip High Top', price: 140, picture: require('@/assets/shop-surprise/products/high-top.webp'), on: ['boot', 'shoe'] },
  { id: 'flower-boots', title: 'Flower Combat Boot', price: 135, picture: require('@/assets/shop-surprise/products/flower-boots.webp'), on: ['boot'] },
  { id: 'beach-boot', title: 'Pull-On Boot, Brown', price: 160, picture: require('@/assets/shop-surprise/products/beach-boot.webp'), on: ['boot'] },
  { id: 'work-boots', title: 'Work Boot, Tobacco', price: 185, picture: require('@/assets/shop-surprise/products/work-boots.webp'), on: ['boot'] },
  { id: 'hike-boot', title: 'Trail Boot', price: 210, picture: require('@/assets/shop-surprise/products/hike-boot.webp'), on: ['boot', 'camp'] },
  { id: 'loafer', title: 'Penny Loafer, Slate', price: 150, picture: require('@/assets/shop-surprise/products/loafer.webp'), on: ['shoe'] },
  { id: 'monk', title: 'Double Monk, Cognac', price: 230, picture: require('@/assets/shop-surprise/products/monk.webp'), on: ['shoe'] },
  { id: 'sneaker', title: 'Retro Runner, Blue', price: 95, picture: require('@/assets/shop-surprise/products/sneaker.webp'), on: ['shoe', 'sport'] },
  { id: 'trainers', title: 'Sock Runner', price: 120, picture: require('@/assets/shop-surprise/products/trainers.webp'), on: ['shoe', 'sport'] },
  { id: 'gold-watch', title: 'Rose Gold Everyday Watch', price: 95, picture: require('@/assets/shop-surprise/products/gold-watch.webp'), on: ['watch', 'jewel'] },
  { id: 'steel-watch', title: 'Industrial Automatic', price: 890, picture: require('@/assets/shop-surprise/products/steel-watch.webp'), on: ['watch'] },
  { id: 'square-watch', title: 'Smart Watch, Mesh Band', price: 299, picture: require('@/assets/shop-surprise/products/square-watch.webp'), on: ['watch', 'tech'] },
  { id: 'wrist-watch', title: 'Field Watch, White Dial', price: 160, picture: require('@/assets/shop-surprise/products/wrist-watch.webp'), on: ['watch'] },
  { id: 'dark-watch', title: 'Black Band Tracker', price: 129, picture: require('@/assets/shop-surprise/products/dark-watch.webp'), on: ['watch', 'tech', 'sport'] },
  { id: 'pearls', title: 'Three-Strand Pearls', price: 240, picture: require('@/assets/shop-surprise/products/pearls.webp'), on: ['jewel'] },
  { id: 'collar', title: 'Medallion Collar', price: 185, picture: require('@/assets/shop-surprise/products/collar.webp'), on: ['jewel'] },
  { id: 'solitaire', title: 'Halo Ring', price: 1250, picture: require('@/assets/shop-surprise/products/solitaire.webp'), on: ['jewel'] },
  { id: 'band-rings', title: 'Stacking Rings, Set of 3', price: 420, picture: require('@/assets/shop-surprise/products/band-rings.webp'), on: ['jewel'] },
  { id: 'olive-beads', title: 'Olive Silk Beads', price: 64, picture: require('@/assets/shop-surprise/products/olive-beads.webp'), on: ['jewel'] },
  { id: 'amber-beads', title: 'Amber & Brass Necklace', price: 88, picture: require('@/assets/shop-surprise/products/amber-beads.webp'), on: ['jewel'] },
  { id: 'pendant', title: 'Leaf Pendant', price: 72, picture: require('@/assets/shop-surprise/products/pendant.webp'), on: ['jewel'] },
  { id: 'cameo', title: 'Carved Cameo Ring', price: 310, picture: require('@/assets/shop-surprise/products/cameo.webp'), on: ['jewel'] },
  { id: 'silver-cross', title: 'Silver Rosary Chain', price: 78, picture: require('@/assets/shop-surprise/products/silver-cross.webp'), on: ['jewel'] },
  { id: 'wood-shades', title: 'Beechwood Sunglasses', price: 85, picture: require('@/assets/shop-surprise/products/wood-shades.webp'), on: ['shades'] },
  { id: 'pool-shades', title: 'Round Pool Sunglasses', price: 48, picture: require('@/assets/shop-surprise/products/pool-shades.webp'), on: ['shades'] },
  { id: 'beach-shades', title: 'Matte Black Wayfarer', price: 60, picture: require('@/assets/shop-surprise/products/beach-shades.webp'), on: ['shades'] },
  { id: 'frames', title: 'Reading Glasses, Black', price: 75, picture: require('@/assets/shop-surprise/products/frames.webp'), on: ['shades', 'desk'] },
  { id: 'lens-red', title: 'Mirror Lens Sunglasses', price: 90, picture: require('@/assets/shop-surprise/products/lens-red.webp'), on: ['shades', 'wear'] },
  { id: 'candle-dark', title: 'Smoke & Cedar Candle', price: 38, picture: require('@/assets/shop-surprise/products/candle-dark.webp'), on: ['home', 'party'] },
  { id: 'candle-glass', title: 'Teakwood Candle', price: 32, picture: require('@/assets/shop-surprise/products/candle-glass.webp'), on: ['home'] },
  { id: 'candle-brass', title: 'Brass Chamber Stick', price: 46, picture: require('@/assets/shop-surprise/products/candle-brass.webp'), on: ['home', 'lamp'] },
  { id: 'candle-teal', title: 'Reed Diffuser Set', price: 64, picture: require('@/assets/shop-surprise/products/candle-teal.webp'), on: ['home'] },
  { id: 'candle-white', title: 'Unscented Soy Candle', price: 28, picture: require('@/assets/shop-surprise/products/candle-white.webp'), on: ['home'] },
  { id: 'candle-eucalyptus', title: 'Eucalyptus Tealight Tray', price: 24, picture: require('@/assets/shop-surprise/products/candle-eucalyptus.webp'), on: ['home'] },
  { id: 'candle-tumbler', title: 'Tumbler Candle, Mist', price: 30, picture: require('@/assets/shop-surprise/products/candle-tumbler.webp'), on: ['home', 'party'] },
  { id: 'vase', title: 'Tall Stem Vase', price: 52, picture: require('@/assets/shop-surprise/products/vase.webp'), on: ['home', 'art'] },
  { id: 'peonies', title: 'Peonies in a Pot', price: 65, picture: require('@/assets/shop-surprise/products/peonies.webp'), on: ['home', 'art', 'party'] },
  { id: 'plants', title: 'House Plant Trio', price: 110, picture: require('@/assets/shop-surprise/products/plants.webp'), on: ['home', 'room'] },
  { id: 'cushion', title: 'Printed Cushion, Navy', price: 58, picture: require('@/assets/shop-surprise/products/cushion.webp'), on: ['room', 'art'] },
  { id: 'cushions', title: 'Geometric Cushions, Pair', price: 72, picture: require('@/assets/shop-surprise/products/cushions.webp'), on: ['room'] },
  { id: 'armchair', title: 'Tan Lounge Chair', price: 890, picture: require('@/assets/shop-surprise/products/armchair.webp'), on: ['room'] },
  { id: 'sling', title: 'Leather Sling Chair', price: 540, picture: require('@/assets/shop-surprise/products/sling.webp'), on: ['room'] },
  { id: 'yellow-chair', title: 'Spindle Chair, Yellow', price: 280, picture: require('@/assets/shop-surprise/products/yellow-chair.webp'), on: ['room'] },
  { id: 'lime-chair', title: 'Desk Chair, Lime', price: 320, picture: require('@/assets/shop-surprise/products/lime-chair.webp'), on: ['room'] },
  { id: 'shell-chair', title: 'Shell Chair & Basket', price: 190, picture: require('@/assets/shop-surprise/products/shell-chair.webp'), on: ['room'] },
  { id: 'stool', title: 'Slice Stool', price: 140, picture: require('@/assets/shop-surprise/products/stool.webp'), on: ['room'] },
  { id: 'wall-lamp', title: 'Swing Arm Lamp', price: 165, picture: require('@/assets/shop-surprise/products/wall-lamp.webp'), on: ['lamp', 'room'] },
  { id: 'floor-lamp', title: 'Twin Floor Lamp', price: 210, picture: require('@/assets/shop-surprise/products/floor-lamp.webp'), on: ['lamp', 'room'] },
  { id: 'desk-lamp', title: 'Task Lamp, White', price: 85, picture: require('@/assets/shop-surprise/products/desk-lamp.webp'), on: ['lamp', 'desk'] },
  { id: 'bankers', title: 'Study Lamp', price: 95, picture: require('@/assets/shop-surprise/products/bankers.webp'), on: ['lamp', 'desk'] },
  { id: 'pendant-lamp', title: 'Enamel Pendant', price: 120, picture: require('@/assets/shop-surprise/products/pendant-lamp.webp'), on: ['lamp'] },
  { id: 'window-lamp', title: 'Gooseneck Lamp', price: 78, picture: require('@/assets/shop-surprise/products/window-lamp.webp'), on: ['lamp'] },
  { id: 'fairy-lights', title: 'Tree Lights, 300 Bulbs', price: 42, picture: require('@/assets/shop-surprise/products/fairy-lights.webp'), on: ['party', 'lamp'] },
  { id: 'string-lights', title: 'Star Lights, Warm', price: 36, picture: require('@/assets/shop-surprise/products/string-lights.webp'), on: ['party', 'lamp'] },
  { id: 'sparklers', title: 'Sparklers, Pack of 20', price: 8, picture: require('@/assets/shop-surprise/products/sparklers.webp'), on: ['party'] },
  { id: 'gift-bag', title: 'Embroidered Gift Bag', price: 16, picture: require('@/assets/shop-surprise/products/gift-bag.webp'), on: ['party', 'kids'] },
  { id: 'bow-box', title: 'Ready-Wrapped Gift Box', price: 12, picture: require('@/assets/shop-surprise/products/bow-box.webp'), on: ['party'] },
  { id: 'birthday', title: 'Birthday Candle Set', price: 9, picture: require('@/assets/shop-surprise/products/birthday.webp'), on: ['party'] },
  { id: 'red-typewriter', title: 'Portable Typewriter, Red', price: 320, picture: require('@/assets/shop-surprise/products/red-typewriter.webp'), on: ['desk'] },
  { id: 'blue-typewriter', title: 'Electric Typewriter, Sky', price: 290, picture: require('@/assets/shop-surprise/products/blue-typewriter.webp'), on: ['desk'] },
  { id: 'diary', title: 'Pocket Diary, Tan', price: 34, picture: require('@/assets/shop-surprise/products/diary.webp'), on: ['desk', 'book'] },
  { id: 'notebook', title: 'Black Notebook', price: 18, picture: require('@/assets/shop-surprise/products/notebook.webp'), on: ['desk', 'book'] },
  { id: 'pencils', title: 'Pencil Mix, Set of 5', price: 14, picture: require('@/assets/shop-surprise/products/pencils.webp'), on: ['desk'] },
  { id: 'ink', title: 'Midnight Ink', price: 16, picture: require('@/assets/shop-surprise/products/ink.webp'), on: ['desk'] },
  { id: 'sharpener', title: 'Brass Sharpener', price: 11, picture: require('@/assets/shop-surprise/products/sharpener.webp'), on: ['desk'] },
  { id: 'stapler', title: 'Two-Tone Stapler', price: 24, picture: require('@/assets/shop-surprise/products/stapler.webp'), on: ['desk'] },
  { id: 'eraser', title: 'Soft Eraser', price: 4, picture: require('@/assets/shop-surprise/products/eraser.webp'), on: ['desk'] },
  { id: 'clips', title: 'Oversize Paper Clips', price: 6, picture: require('@/assets/shop-surprise/products/clips.webp'), on: ['desk'] },
  { id: 'envelope', title: 'Red Envelope, 10 Pack', price: 9, picture: require('@/assets/shop-surprise/products/envelope.webp'), on: ['desk', 'party'] },
  { id: 'fish-clip', title: 'Steel Fish Clip', price: 12, picture: require('@/assets/shop-surprise/products/fish-clip.webp'), on: ['desk'] },
  { id: 'magnifier', title: 'Horn Magnifier', price: 58, picture: require('@/assets/shop-surprise/products/magnifier.webp'), on: ['desk', 'book'] },
  { id: 'scissors', title: 'Tailor Scissors', price: 42, picture: require('@/assets/shop-surprise/products/scissors.webp'), on: ['desk'] },
  { id: 'tape', title: 'Leather Tape Measure', price: 38, picture: require('@/assets/shop-surprise/products/tape.webp'), on: ['desk'] },
  { id: 'secateurs', title: 'Ratchet Secateurs', price: 29, picture: require('@/assets/shop-surprise/products/secateurs.webp'), on: ['desk'] },
  { id: 'secateurs-red', title: 'Orchard Secateurs', price: 34, picture: require('@/assets/shop-surprise/products/secateurs-red.webp'), on: ['desk'] },
  { id: 'folding-knife', title: 'Beech Folding Knife', price: 26, picture: require('@/assets/shop-surprise/products/folding-knife.webp'), on: ['camp', 'kitchen'] },
  { id: 'picnic-knife', title: 'Picnic Knife', price: 22, picture: require('@/assets/shop-surprise/products/picnic-knife.webp'), on: ['camp', 'kitchen'] },
  { id: 'swiss', title: 'Pocket Multitool', price: 45, picture: require('@/assets/shop-surprise/products/swiss.webp'), on: ['camp'] },
  { id: 'toolbox', title: 'Riveted Tool Box', price: 64, picture: require('@/assets/shop-surprise/products/toolbox.webp'), on: ['camp', 'desk'] },
  { id: 'tent', title: 'Bell Tent, Canvas', price: 620, picture: require('@/assets/shop-surprise/products/tent.webp'), on: ['camp'] },
  { id: 'dome-tent', title: 'Four-Season Dome', price: 410, picture: require('@/assets/shop-surprise/products/dome-tent.webp'), on: ['camp'] },
  { id: 'black-mug', title: 'Enamel Camp Mug', price: 18, picture: require('@/assets/shop-surprise/products/black-mug.webp'), on: ['camp', 'kitchen'] },
  { id: 'opener', title: 'Brewery Opener', price: 15, picture: require('@/assets/shop-surprise/products/opener.webp'), on: ['kitchen', 'camp'] },
  { id: 'iced-coffee', title: 'Cold Brew Concentrate', price: 16, picture: require('@/assets/shop-surprise/products/iced-coffee.webp'), on: ['kitchen'] },
  { id: 'latte', title: 'Barista Oat Kit', price: 24, picture: require('@/assets/shop-surprise/products/latte.webp'), on: ['kitchen'] },
  { id: 'beans', title: 'House Beans, 250 g', price: 14, picture: require('@/assets/shop-surprise/products/beans.webp'), on: ['kitchen'] },
  { id: 'cocoa', title: 'Cocoa & Cookies Set', price: 28, picture: require('@/assets/shop-surprise/products/cocoa.webp'), on: ['kitchen', 'book'] },
  { id: 'jars', title: 'Mason Jar Glasses, 4', price: 26, picture: require('@/assets/shop-surprise/products/jars.webp'), on: ['kitchen', 'party'] },
  { id: 'headphones-brown', title: 'Closed-Back, Walnut', price: 349, picture: require('@/assets/shop-surprise/products/headphones-brown.webp'), on: ['tech'] },
  { id: 'headphones-open', title: 'Open-Back Headphones', price: 179, picture: require('@/assets/shop-surprise/products/headphones-open.webp'), on: ['tech'] },
  { id: 'headphones-studio', title: 'Studio Monitor Headphones', price: 159, picture: require('@/assets/shop-surprise/products/headphones-studio.webp'), on: ['tech'] },
  { id: 'headphones-red', title: 'Street Headphones, Red', price: 99, picture: require('@/assets/shop-surprise/products/headphones-red.webp'), on: ['tech'] },
  { id: 'gamepad', title: 'Wireless Controller', price: 69, picture: require('@/assets/shop-surprise/products/gamepad.webp'), on: ['tech'] },
  { id: 'cassette', title: 'Blank Tape, C90', price: 7, picture: require('@/assets/shop-surprise/products/cassette.webp'), on: ['tech', 'camera'] },
  { id: 'silver-camera', title: '35 mm Rangefinder', price: 260, picture: require('@/assets/shop-surprise/products/silver-camera.webp'), on: ['camera'] },
  { id: 'instant-camera', title: 'Instant Camera, Classic', price: 139, picture: require('@/assets/shop-surprise/products/instant-camera.webp'), on: ['camera'] },
  { id: 'slr', title: 'Digital SLR Body', price: 780, picture: require('@/assets/shop-surprise/products/slr.webp'), on: ['camera', 'tech'] },
  { id: 'instant-film', title: 'Instant Film, 8 Shots', price: 18, picture: require('@/assets/shop-surprise/products/instant-film.webp'), on: ['camera'] },
  { id: 'robot', title: 'Tin Eyes Robot', price: 54, picture: require('@/assets/shop-surprise/products/robot.webp'), on: ['toy', 'tech'] },
  { id: 'robot-car', title: 'Pocket Robot', price: 149, picture: require('@/assets/shop-surprise/products/robot-car.webp'), on: ['toy', 'tech'] },
  { id: 'boats', title: 'Pond Sailing Boat', price: 48, picture: require('@/assets/shop-surprise/products/boats.webp'), on: ['toy', 'kids'] },
  { id: 'dala', title: 'Painted Horse & Cart', price: 66, picture: require('@/assets/shop-surprise/products/dala.webp'), on: ['toy', 'kids'] },
  { id: 'dala-pair', title: 'Painted Horse on Wheels', price: 52, picture: require('@/assets/shop-surprise/products/dala-pair.webp'), on: ['toy', 'kids'] },
  { id: 'rocking-horse', title: 'Dappled Pull Horse', price: 88, picture: require('@/assets/shop-surprise/products/rocking-horse.webp'), on: ['toy', 'kids'] },
  { id: 'train', title: 'Rail Car, 1:87', price: 74, picture: require('@/assets/shop-surprise/products/train.webp'), on: ['toy'] },
  { id: 'bead-maze', title: 'Bead Maze', price: 32, picture: require('@/assets/shop-surprise/products/bead-maze.webp'), on: ['toy', 'kids'] },
  { id: 'socks', title: 'Fox Face Socks', price: 14, picture: require('@/assets/shop-surprise/products/socks.webp'), on: ['kids', 'toy'] },
  { id: 'dog-ball', title: 'Squeaky Lemon', price: 11, picture: require('@/assets/shop-surprise/products/dog-ball.webp'), on: ['toy'] },
  { id: 'dumbbells', title: 'Cast Dumbbells, Pair', price: 58, picture: require('@/assets/shop-surprise/products/dumbbells.webp'), on: ['sport'] },
  { id: 'wraps', title: 'Boxing Gloves, Black', price: 72, picture: require('@/assets/shop-surprise/products/wraps.webp'), on: ['sport'] },
  { id: 'hoop', title: 'Driveway Hoop', price: 240, picture: require('@/assets/shop-surprise/products/hoop.webp'), on: ['sport'] },
  { id: 'poster-lembree', title: 'Lembree Poster, 1897', price: 45, picture: require('@/assets/shop-surprise/products/poster-lembree.webp'), on: ['art', 'book'] },
  { id: 'poster-revue', title: 'La Revue Blanche Poster', price: 45, picture: require('@/assets/shop-surprise/products/poster-revue.webp'), on: ['art', 'book'] },
  { id: 'poster-milton', title: 'May Milton Poster', price: 45, picture: require('@/assets/shop-surprise/products/poster-milton.webp'), on: ['art', 'book'] },
  { id: 'poster-print', title: 'Sculptress Poster', price: 45, picture: require('@/assets/shop-surprise/products/poster-print.webp'), on: ['art', 'book'] },
  { id: 'poster-masters', title: 'Masters Poster', price: 45, picture: require('@/assets/shop-surprise/products/poster-masters.webp'), on: ['art', 'book'] },
  { id: 'books-old', title: 'Cloth-Bound Classics', price: 120, picture: require('@/assets/shop-surprise/products/books-old.webp'), on: ['book', 'art'] },
  { id: 'books-stack', title: 'Mystery Box of Books', price: 35, picture: require('@/assets/shop-surprise/products/books-stack.webp'), on: ['book'] },
  { id: 'trinkets', title: 'Coffee Table Reader', price: 40, picture: require('@/assets/shop-surprise/products/trinkets.webp'), on: ['book', 'art'] },
  { id: 'stamps', title: 'Rubber Stamp Alphabet', price: 26, picture: require('@/assets/shop-surprise/products/stamps.webp'), on: ['book', 'art', 'desk'] },
];

const byId = new Map(GIFTS.map((g) => [g.id, g]));

/** The first store's own table, laid by hand: four columns, left to right. */
const LARCH_AND_LOON = [
  'chunky-beanie', 'duck-boots', 'denim-man', 'navy-cardigan',
  'grey-beanie', 'marigold-shirt', 'win-sweater', 'canvas-tote',
  'blanket-coat', 'roll-neck', 'bobble-cap', 'striped-beanie',
  'scarf-coat', 'red-shirt', 'plaid-coat', 'string-mittens',
];

const COUNT = 16;

const made = new Map<number, Gift[]>();

/** Sixteen products for a collection, its own kind first. The same ones every time. */
export function productsOf(index: number): Gift[] {
  const known = made.get(index);
  if (known) return known;
  const { shelf, first } = COLLECTIONS[index];
  let gifts: Gift[];
  if (shelf === 'hero') {
    gifts = LARCH_AND_LOON.map((id) => byId.get(id)!);
  } else {
    const lead = byId.get(first)!;
    const picked = [shelf, ...NEXT_TO[shelf]].flatMap((s) => {
      const all = GIFTS.filter((g) => g.on.includes(s) && g !== lead);
      // Another collection from the same shelf starts further along it.
      const from = (index * 5) % Math.max(1, all.length);
      return [...all.slice(from), ...all.slice(0, from)];
    });
    gifts = [...new Set(picked)].slice(0, COUNT - 1);
    // The nearest to the middle are the likeliest.
    const order = [6, 9, 11, 14, 5, 7, 13, 15, 2, 8, 1, 3, 4, 12, 0];
    const placed: Gift[] = [];
    placed[FIRST_TILE] = lead;
    gifts.forEach((g, i) => (placed[order[i]] = g));
    gifts = placed;
  }
  made.set(index, gifts);
  return gifts;
}
