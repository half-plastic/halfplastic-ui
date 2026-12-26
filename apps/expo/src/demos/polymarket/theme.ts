import { Easing } from 'react-native-reanimated';

export const fontFiles = {
  'MarketSans-Medium': require('@/assets/polymarket/MarketSans-Medium.ttf'),
  'MarketSans-SemiBold': require('@/assets/polymarket/MarketSans-SemiBold.ttf'),
  'MarketCondensed-Bold': require('@/assets/polymarket/MarketCondensed-Bold.ttf'),
};

export const type = {
  medium: 'MarketSans-Medium',
  semibold: 'MarketSans-SemiBold',
  condensed: 'MarketCondensed-Bold',
} as const;

export const colors = {
  paper: '#FFFFFF',
  ink: '#1F2329',
  soft: '#5F646B',
  grey: '#8E9299',
  faint: '#B9BBC0',
  watermark: '#D9DADC',
  live: '#D92B3A',
  field: '#F3F3F6',
} as const;

/** From one page to the other after a tap: read off the recording, frame by frame. */
export const TURN = { duration: 350, easing: Easing.bezier(0.28, 0, 0.48, 1) };
/** After a swipe. It takes over the finger's speed. */
export const LET_GO = { mass: 1, stiffness: 270, damping: 32.5 };
/** The chat moving up for a new message or for somebody typing. */
export const NUDGE = { duration: 330, easing: Easing.bezier(0.3, 0.1, 0.3, 1) };

/** Where things sit, in points below the picture, on the Game page and on the Chat page. */
export const PANEL = {
  game: { first: 108.7, second: 146, bottom: 182 },
  chat: { first: 27, second: 53.7, bottom: 79.7 },
} as const;

/** From the bottom edge of the buttons block up. */
export const FOOT = { bets: 52.3, combo: 45, gap: 17, height: 114.3 } as const;
export const COMPOSER = 53.4;
/** Between the message field and the two buttons under it. */
export const COMPOSER_GAP = 13;

/** The buttons' distance from the bottom of the screen. */
export const footOf = (inset: number) => (inset > 0 ? inset + 9 : 16);
export const HEADER = 62;
