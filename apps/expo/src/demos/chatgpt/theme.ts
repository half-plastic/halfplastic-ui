import { Easing } from 'react-native-reanimated';

/** Colours sampled off the reference recording (dark mode). */
export const gpt = {
  background: '#000000',
  /** What dark liquid glass reads as over black; used for the non-glass fallback. */
  glassFill: '#1D1D1D',
  composerFill: '#212121',
  text: '#FFFFFF',
  placeholder: '#7F7F7F',
  secondary: '#ABABAB',
  icon: '#FFFFFF',
  action: '#C8C8C8',
  blue: '#315BEE',
  memory: '#4A9FFE',
  memoryInfo: '#35516B',
  userBubble: '#020557',
  userText: '#D8E1FF',
  segmentSelected: '#0C0C0C',
  thinking: '#6E6E6E',
  thinkingHighlight: '#D2D2D2',
} as const;

/** Points, measured off a 390pt-wide capture. */
export const metrics = {
  side: 16,
  headerButton: 44,
  headerTop: 0, // header buttons sit right at the safe area top
  composer: {
    collapsedInset: 34,
    expandedInset: 12,
    collapsedHeight: 48,
    /** Expanded = one text row on top, toolbar row underneath. */
    expandedHeight: 90,
    radius: 24,
    /** Composer bottom sits this far above the keyboard when it's up. */
    keyboardGap: 12,
    button: 32,
    /** Toolbar icon centres, measured from the composer's right edge on a 402pt-wide screen. */
    gaugeFromRight: 123,
    micFromRight: 75,
    lineHeight: 22,
    maxLines: 6,
  },
} as const;

/** The iOS keyboard curve, near enough, for things that move with it but aren't tied to it. */
export const KEYBOARD_EASING = Easing.bezier(0.17, 0.59, 0.4, 0.77);

export const EFFORTS = ['Instant', 'Medium', 'High'] as const;
export type Effort = (typeof EFFORTS)[number];
