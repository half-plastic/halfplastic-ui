import type { ImageSource } from 'expo-image';

export type Product = {
  id: string;
  title: string;
  price: number;
  /** Lifted off its backdrop; `detail` is a close-up of the same photograph. */
  picture: ImageSource;
  detail: ImageSource;
  /** How much of a square tile it takes up. */
  fill: number;
  ratings?: number;
  bought: string;
  highlights: string[];
  description: string;
  specs: [string, string][];
};

/** The store, its products and prices are made up. The photographs are real: see `assets/shop/SOURCES.md`. */
export const STORE = { name: 'Fernlow General Store', score: '4.9', ratings: '18.4K' };

export const OTHER_STORE = {
  name: 'Nettle & Quire',
  sign: 'NETTLE & QUIRE',
  score: '4.9',
  ratings: '16K',
  front: require('@/assets/shop/other-front.webp') as ImageSource,
  picture: require('@/assets/shop/other-picture.webp') as ImageSource,
};

export const me: ImageSource = require('@/assets/shop/me.webp');

export const FISH: Product = {
  id: 'fish',
  title: 'Handmade Steel Fish Clip',
  price: 3.25,
  picture: require('@/assets/shop/fish.webp'),
  detail: require('@/assets/shop/fish-detail.webp'),
  fill: 0.388,
  ratings: 769,
  bought: '1K',
  highlights: [
    'Pressed by hand: Every fish comes out of the mould a little different',
    'Spring steel: Holds up to twenty sheets and lets go without a mark',
    'Small enough for a tie: Works on paper, money and a shirt pocket',
    'Bare metal: Darkens with use and polishes up again with a cloth',
  ],
  description: 'A small steel fish with a strong bite. Clip it to a stack of receipts, a recipe or the page you got to.',
  specs: [
    ['Length', '38 mm'],
    ['Material', 'Spring steel'],
    ['Finish', 'None'],
  ],
};

const SHARPENER: Product = {
  id: 'sharpener',
  title: 'Lead Pointer with Dial Stop',
  price: 27.5,
  picture: require('@/assets/shop/sharpener.webp'),
  detail: require('@/assets/shop/sharpener-detail.webp'),
  fill: 0.502,
  ratings: 212,
  bought: '100',
  highlights: [
    'Cut from one block: Solid metal, so it stays put on the desk',
    'Dial at the back: Sets how long the point gets, from stubby to needle',
    'Replaceable blade: One screw, and a spare comes in the box',
  ],
  description: 'A draughtsman’s sharpener milled from a single bar. Heavy, quiet and very exact.',
  specs: [
    ['Width', '15 mm'],
    ['Fits', '8 mm pencils'],
    ['Blade', 'Carbon steel'],
  ],
};

const CLIPS: Product = {
  id: 'clips',
  title: 'Collection of Five Clips',
  price: 12,
  picture: require('@/assets/shop/clips.webp'),
  detail: require('@/assets/shop/clips-detail.webp'),
  fill: 0.707,
  ratings: 98,
  bought: '50',
  highlights: [
    'Five shapes: Round, pointed, square, trombone and one in blue',
    'Copper and brass: Plated wire that won’t rust into the paper',
    'For looking at too: Comes flat in a small envelope',
  ],
  description: 'The same bent wire, five ways. A little history of the paper clip for people who notice paper clips.',
  specs: [
    ['Pieces', '5'],
    ['Length', '28 to 33 mm'],
  ],
};

const ENVELOPE: Product = {
  id: 'envelope',
  title: 'Red Paper Document Envelope',
  price: 59.95,
  picture: require('@/assets/shop/envelope.webp'),
  detail: require('@/assets/shop/envelope-detail.webp'),
  fill: 0.844,
  bought: '25',
  highlights: [
    'Dyed through: The same red on the outside, the inside and the edge',
    'Made to be opened: The flap folds a few thousand times before it tires',
    'Box of fifty: Enough for a year of letters worth sending',
  ],
  description: 'A box of heavy red envelopes for whatever shouldn’t get lost in the pile.',
  specs: [
    ['Size', '162 x 229 mm'],
    ['Paper', '160 g cotton'],
    ['Per box', '50'],
  ],
};

export const NOTEBOOK: Product = {
  id: 'notebook',
  title: 'Slate Pocket Notebook 100 Page Edition',
  price: 12,
  picture: require('@/assets/shop/notebook.webp'),
  detail: require('@/assets/shop/notebook-detail.webp'),
  fill: 0.661,
  bought: '25',
  highlights: [
    'Soft slate cover: Bends into a back pocket and flattens out again',
    '100 numbered pages: Leaves room for an index at the front',
    'Cream colored paper: Takes a fountain pen without showing through',
    'Sewn binding: Lies flat on any page, on a desk or on a knee',
    'Red ribbon with a charm: Finds your place and hangs out of the bag',
  ],
  description: 'The notebook the shop’s own orders are written in. Plain on the outside, numbered on the inside.',
  specs: [
    ['Size', '90 x 140 mm'],
    ['Pages', '100, dotted'],
    ['Paper', '100 g'],
  ],
};

const PENCILS: Product = {
  id: 'pencils',
  title: 'Odd Pencils, Set of Five',
  price: 20,
  picture: require('@/assets/shop/pencils.webp'),
  detail: require('@/assets/shop/pencils-detail.webp'),
  fill: 0.73,
  ratings: 341,
  bought: '200',
  highlights: [
    'No two alike: Thin, thick, striped, gold and one with a rubber',
    'Sharpened once: Yours to keep going',
    'Old stock: Found in a school cupboard, still in their boxes',
  ],
  description: 'Five pencils that never belonged together, sold as a set because we couldn’t choose.',
  specs: [
    ['Pieces', '5'],
    ['Lead', 'HB to 4B'],
  ],
};

/** The rest say less about themselves. */
function small(id: string, title: string, price: number, ratings: number, fill: number, picture: ImageSource, detail: ImageSource, highlights: string[]): Product {
  return {
    id,
    title,
    price,
    ratings,
    fill,
    picture,
    detail,
    bought: ratings > 100 ? '100' : '25',
    highlights,
    description: `${title}, picked for the shop because it does one thing properly and looks good doing it.`,
    specs: [
      ['Ships in', '2 days'],
      ['Packed in', 'Brown paper'],
    ],
  };
}

const KNIFE = small('folding-knife', 'Orchard Folding Knife', 14.98, 140, 0.638, require('@/assets/shop/folding-knife.webp'), require('@/assets/shop/folding-knife-detail.webp'), [
  'Beech handle: Oiled, never lacquered',
  'Carbon blade: Goes grey, stays sharp',
]);
const SWISS = small('swiss', 'Pocket Knife, All Out', 16, 21, 0.661, require('@/assets/shop/swiss.webp'), require('@/assets/shop/swiss-detail.webp'), [
  'Fourteen tools: Two of which you will use',
  'Red scales: Easy to find in the grass',
]);
const CUTTER = small('cutter', 'Utility Knife', 15, 29, 0.638, require('@/assets/shop/cutter.webp'), require('@/assets/shop/cutter-detail.webp'), [
  'Snap-off blade: Ten fresh edges',
  'Loud pink: Never lost under the paper',
]);
const DOORSTOP = small('doorstop', 'Black Rubber Door Stop', 14, 4, 0.57, require('@/assets/shop/doorstop.webp'), require('@/assets/shop/doorstop-detail.webp'), [
  'Says what it is: Cast right into the top',
  'Natural rubber: Grips wood, tile and stone',
]);
const SCISSORS = small('scissors', 'Embroidery Scissors', 36, 16, 0.707, require('@/assets/shop/scissors.webp'), require('@/assets/shop/scissors-detail.webp'), [
  'Fine points: Gets under a single stitch',
  'Gilt bows: Warm in the hand',
]);
const PICNIC = small('picnic-knife', 'Folding Picnic Knife', 19, 14, 0.707, require('@/assets/shop/picnic-knife.webp'), require('@/assets/shop/picnic-knife-detail.webp'), [
  'Long blade: Made for bread and cheese',
  'Locking ring: Stays open until you say so',
]);
const TAPE = small('tape-measure', 'Leather Tape Measure', 12, 21, 0.57, require('@/assets/shop/tape-measure.webp'), require('@/assets/shop/tape-measure-detail.webp'), [
  'Brass crank: Folds out to wind the tape back',
  'Sewn leather case: Older than most houses it has measured',
]);
const TOOLBOX = small('toolbox', 'Galvanized Steel Tool Box', 65, 45, 0.752, require('@/assets/shop/toolbox.webp'), require('@/assets/shop/toolbox-detail.webp'), [
  'Folded, not welded: Nothing to come apart',
  'Hook and hasp: Takes a small padlock',
]);
const INK = small('ink', 'Midnight Blue-Black Ink', 2.5, 51, 0.524, require('@/assets/shop/ink.webp'), require('@/assets/shop/ink-detail.webp'), [
  'Goes on blue, dries black: Give it a night',
  'Wide neck: Room for any nib',
]);
const ERASER = small('eraser', 'Drafting Eraser', 10.5, 141, 0.524, require('@/assets/shop/eraser.webp'), require('@/assets/shop/eraser-detail.webp'), [
  'Rubs out lightly: No torn paper',
  'Paper sleeve: Keeps your fingers off it',
]);
const OPENER = small('opener', 'Brewery Bottle Opener', 9, 88, 0.616, require('@/assets/shop/opener.webp'), require('@/assets/shop/opener-detail.webp'), [
  'One piece of iron: Nothing to break',
  'Hole at the end: Hang it by the fridge',
]);
const DOUBLE = small('double-sharpener', 'Two-Hole Sharpener', 6.5, 176, 0.502, require('@/assets/shop/double-sharpener.webp'), require('@/assets/shop/double-sharpener-detail.webp'), [
  'Two sizes: Thin pencils and fat ones',
  'Knurled edge: Doesn’t slip',
]);
const STAPLER = small('stapler', 'White Desk Stapler', 21, 132, 0.684, require('@/assets/shop/stapler.webp'), require('@/assets/shop/stapler-detail.webp'), [
  'Full strip: A box of staples at a time',
  'Blue thumb rest: Kind to the hand',
]);
const MAGNIFIER = small('magnifier', 'Horn Handle Magnifier', 34, 57, 0.661, require('@/assets/shop/magnifier.webp'), require('@/assets/shop/magnifier-detail.webp'), [
  'Three times: Enough for a map or a splinter',
  'Brass rim: Real glass inside',
]);

/** The two cards in the feed, six and four tiles. */
export const FEATURED = [FISH, SHARPENER, CLIPS, ENVELOPE, NOTEBOOK, PENCILS];
export const DRAWER = [OPENER, DOUBLE, STAPLER, MAGNIFIER];

/** What the cart suggests, in the recording's order. */
export const SUGGESTIONS = [KNIFE, SWISS, CUTTER, DOORSTOP, SCISSORS, PICNIC, TAPE, TOOLBOX, INK, ERASER];

const ALSO = [CLIPS, INK, TAPE, SCISSORS, DOUBLE, ERASER];

/** Three others for the foot of a product's page. */
export const alsoLike = (product: Product) => ALSO.filter((p) => p.id !== product.id).slice(0, 3);
