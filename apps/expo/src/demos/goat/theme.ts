import { GeistMono_500Medium } from '@expo-google-fonts/geist-mono/500Medium';
import { GeistMono_600SemiBold } from '@expo-google-fonts/geist-mono/600SemiBold';
import { useWindowDimensions, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Close relatives of the app's own typefaces, which aren't for sale. */
export const fontSources = {
  'Goat-400': require('@/assets/goat/instrument-sans-400.ttf'),
  'Goat-500': require('@/assets/goat/instrument-sans-500.ttf'),
  'Goat-600': require('@/assets/goat/instrument-sans-600.ttf'),
  'GoatMono-500': GeistMono_500Medium,
  'GoatMono-600': GeistMono_600SemiBold,
};

export const sans = { regular: 'Goat-400', medium: 'Goat-500', semibold: 'Goat-600' } as const;

/** Geist Mono with its plain zero in place of the slashed one, like the app's. */
export const mono = {
  medium: { fontFamily: 'GoatMono-500', fontVariant: ['stylistic-nine'] },
  semibold: { fontFamily: 'GoatMono-600', fontVariant: ['stylistic-nine'] },
} satisfies Record<string, TextStyle>;

/** The page coming up over the grid and leaving again: critically damped, fitted to the recording. */
export const SLIDE = { mass: 1, stiffness: 400, damping: 40, overshootClamping: true } as const;

/** Space between two cards of the pager. */
export const GAP = 16;
/** From one shoe to the next in the scrubber. */
export const STEP = 28.3;
export const SCRUBBER = { width: 37.5, height: 160.5 } as const;

/** Every measure of both screens, taken on a 402 x 874 screen. Widths follow the screen, the card takes what height is left. */
export function useLayout() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardTop = insets.top + 90.6;
  const cardH = Math.max(360, H - insets.top - insets.bottom - 205);
  return {
    W,
    H,
    top: insets.top,
    bottom: insets.bottom,
    tile: W * 0.2625,
    column: W * 0.327,
    shoe: Math.min(W * 0.587, cardH * 0.6),
    cardTop,
    cardH,
    pitch: cardH + GAP,
  };
}
export type Layout = ReturnType<typeof useLayout>;

/** Height over width of every shoe picture. The soles all stand on the bottom edge. */
export const SHOE_RATIO = 376 / 720;
