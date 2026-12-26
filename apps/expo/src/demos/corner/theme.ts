/** What Corner's screens share: colours, type and the one spring everything moves on. */
export const co = {
  ink: '#0F0F11',
  paper: '#FFFFFF',
  /** The map's blocks. */
  ground: '#EDEBEE',
  handle: '#C9C7CA',
  hint: '#858589',
  dot: '#4282F7',
  /** Laid over a photo, behind words. */
  shade: 'rgba(28,18,14,0.3)',
};

export const cf = {
  text: 'Corner-Text',
  bold: 'Corner-Bold',
  /** Headings are wide and set tight. */
  wide: 'Corner-Wide',
  /** Names on the map. iOS has DIN built in. */
  map: process.env.EXPO_OS === 'ios' ? 'DINAlternate-Bold' : 'sans-serif-condensed-medium',
};

export const fontFiles = {
  [cf.text]: require('@/assets/corner/Chivo-Regular.ttf'),
  [cf.bold]: require('@/assets/corner/Chivo-Bold.ttf'),
  [cf.wide]: require('@/assets/corner/ArchivoExpanded-Bold.ttf'),
};

/** Fitted to the recording frame by frame: critically damped, there in about a quarter of a second. */
export const SPRING = { mass: 1, stiffness: 506, damping: 45 } as const;
