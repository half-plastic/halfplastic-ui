import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Measured off the recording, on a 402 × 874 pt screen. */
export const ar = {
  black: '#000000',
  panel: '#EDEAE7',
  ink: '#0E0C0B',
  text: '#2B2827',
  name: '#474443',
  label: '#787573',
  quiet: '#A9A6A4',
  tag: '#9C9997',
  /** The header's thin icons. */
  line: '#CBC9C7',
  hairline: '#DAD7D5',
  border: '#E1DEDB',
  grabber: '#C3C0BF',
  button: '#FBFBFA',
  orange: '#FF5B00',
} as const;

export const font = {
  regular: Platform.select({ ios: 'Helvetica Neue', default: 'sans-serif' }),
  mono: Platform.select({ ios: 'ui-monospace', default: 'monospace' }),
};

/** Corners of every panel. */
export const RADIUS = 36;
/** Black between two panels. */
export const GAP = 8;
export const HEADER = 68;
export const BAR = { width: 193, height: 73 };
export const PILL = 44;
/** The pictures are square, with the object in the middle and room for its shadow. */
export const PICTURE = 354;

/** The opening, fitted to the recording: critically damped, 99% there in a third of a second. */
export const SPRING = { mass: 1, stiffness: 342, damping: 37, overshootClamping: true } as const;

/** Everything whose size depends on the phone. */
export function useLayout() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, 24);
  const scale = W / 402;
  const card = Math.round(W * 1.39);
  /** From the page's top down to its first line of text. */
  const hero = Math.min(560, Math.max(440, H - top - 300));
  return {
    W,
    H,
    top,
    headerBottom: top + HEADER,
    /** The feed starts behind the middle of the header, so no card ever shows past the header's top corners. */
    feedTop: top + HEADER / 2,
    card,
    pitch: card + GAP,
    picture: Math.round(PICTURE * scale),
    /** The object's middle, from the top of its card. */
    objectInCard: Math.round(card * 0.44),
    hero,
    /** The object's middle on the open page. */
    objectOnPage: Math.round(top + hero * 0.645),
    /** How far the words travel to get from below the screen to their place. */
    travel: H - top - hero + 48,
    bottom: Math.max(insets.bottom, 16),
  };
}

export type Layout = ReturnType<typeof useLayout>;
