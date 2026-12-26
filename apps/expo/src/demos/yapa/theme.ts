import { Easing } from 'react-native-reanimated';

/** Everything is measured off the recording at 402 x 874 pt. */
export const colors = {
  page: '#FBFBFB',
  ink: '#0B0B0D',
  /** Labels on the panels: grey that lets a little of the wash through. */
  soft: 'rgba(40,34,52,0.58)',
  faint: 'rgba(40,34,52,0.42)',
  line: 'rgba(60,50,80,0.19)',
  panel: 'rgba(255,255,255,0.72)',
  blue: '#2A8FCB',
  up: '#33CC5A',
  down: '#DC1F52',
};

export const MARGIN = 17;
export const COLUMN_GAP = 15;
export const ROW_GAP = 13;
/** A card is this much taller than it is wide. */
export const RATIO = 1024 / 734;
/** The big card leaves this much of the screen for its neighbours and the gaps. */
export const CARD_INSET = 81;
export const CARD_GAP = 23;
export const PANEL_MARGIN = 20;
export const PANEL_GAP = 15;
/** Height of the bar with the round buttons, below the status bar. */
export const BAR = 60;

/** The card's flight: critically damped, so it never overshoots its slot. */
export const FLIGHT = { mass: 1, stiffness: 961, damping: 62 } as const;
/** The page over the grid, in and out. */
export const PAGE_IN = { duration: 330, easing: Easing.inOut(Easing.quad) } as const;
export const PAGE_OUT = { duration: 380, easing: Easing.out(Easing.quad) } as const;
/** The wash takes its time; the words and figures don't. */
export const WASH = { duration: 880, easing: Easing.inOut(Easing.quad) } as const;
export const SWAP = { duration: 400, easing: Easing.inOut(Easing.quad) } as const;
