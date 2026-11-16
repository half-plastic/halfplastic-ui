import { Easing } from 'react-native-reanimated';

/**
 * ten ten onboarding tokens. Measured off a same-device screen recording of
 * the iOS app (390pt wide), so sizes are in points.
 */
export const t = {
  red: '#FF0000',
  black: '#000000',
  white: '#FFFFFF',
  /** Disabled pills, code boxes, "can't find the mail?". White over the red. */
  soft: 'rgba(255,255,255,0.22)',
  /** "continue with email": a step brighter than `soft`. */
  softer: 'rgba(255,255,255,0.38)',
  textDisabled: 'rgba(255,255,255,0.45)',
  textFaint: 'rgba(255,255,255,0.55)',
  placeholder: 'rgba(255,255,255,0.4)',
  /** Dim behind dialogs: red #FF0000 lands on #660000. */
  scrim: 'rgba(0,0,0,0.6)',
  card: '#242424',
  sheet: '#1E1E1E',
  cardText: '#8E8E8E',
  row: '#1C1C1C',
} as const;

export const font = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
} as const;

/** Gap between a pinned button and the top of the keyboard. */
export const KEYBOARD_GAP = 16;

/**
 * Screen push. Off the recording at 15fps the incoming page sat at 68%, 24%,
 * 3% of the width on consecutive frames: an ease-out cubic over ~260ms.
 */
export const PUSH = { duration: 260, easing: Easing.out(Easing.cubic) } as const;

/** Dialog pop: grows out of ~30% with a hint of overshoot. */
export const POP = { duration: 420, dampingRatio: 0.72 } as const;
export const POP_OUT = { duration: 140, easing: Easing.out(Easing.quad) } as const;
export const SCRIM_IN = { duration: 200, easing: Easing.out(Easing.quad) } as const;
