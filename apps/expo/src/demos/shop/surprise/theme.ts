import { Easing } from 'react-native-reanimated';

/** Colours read off the recording. */
export const su = {
  page: '#FCFCFC',
  pale: '#EFF3F6',
  text: '#171717',
  soft: '#6B6B6B',
  cart: '#4524DB',
  pill: 'rgba(0,0,0,0.22)',
  heart: 'rgba(60,60,60,0.42)',
} as const;

/** The board of collections, in points. */
export const card = { w: 156, h: 232, pitchX: 186, pitchY: 272, radius: 25, inset: 14.5 } as const;

/** The board of products inside a collection. */
export const tile = { size: 150.5, pitch: 184.8, radius: 24 } as const;
/** How far each column of products hangs below the row it starts on. */
export const TILE_DROP = [-24, 39, 0, 62];

/** How much bigger the card in the middle of the screen is. */
export const NEAR = 0.045;

/** Zoom is kept as a logarithm, so the same step always looks like the same step. This one is the globe. */
export const GLOBE = Math.log(0.153);
/** Radius of the tiled ball at that size, and of the glass around it. */
export const BALL = 147.5;
export const GLASS = 1.045;
/** The middle of the globe sits this much above the middle of the screen. */
export const GLOBE_UP = 21;

/** "Surprise me", in milliseconds from the tap. */
export const SURPRISE = {
  shrink: 470,
  crouch: 455,
  leap: 550,
  shake: 645,
  burst: 690,
  fall: 910,
  land: 1040,
  /** The globe starts to come closer again. */
  dive: 1130,
  grow: 1090,
} as const;

export const SHRINK = Easing.bezier(0.33, 0, 0.35, 1);
export const GROW = Easing.bezier(0.42, 0, 0.36, 1);
/** The board slides to the chosen card ahead of the zoom. */
export const TRAVEL = Easing.bezier(0.3, 0, 0.12, 1);

/** Into a collection and out again. The first part is the board's, the rest the products'. */
export const DIVE = { in: 780, out: 560, board: 0.44 } as const;

/** Everything else on the board is this faint while one card is singled out. */
export const DIM = 0.6;
