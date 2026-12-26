export const lk = {
  page: '#DDDFDC',
  ink: '#0E0F0E',
  text: '#1B1D1B',
  soft: '#4A4D4A',
  faint: '#A9ACA8',
  rule: '#CBCEC9',
  blue: '#1E30E6',
  hero: '#1F1BD6',
  pale: '#8C96EE',
  red: '#E51509',
  track: '#CDD0CD',
  thumb: '#E6E8E5',
} as const;

export const mono = {
  regular: 'IBMPlexMono_400Regular',
  medium: 'IBMPlexMono_500Medium',
  bold: 'IBMPlexMono_700Bold',
} as const;

// The calendar of dots, in points on a 393-wide screen.
export const COL_PITCH = 50.7;
export const ROW_PITCH = 48.7;
/** y of the first row's centres, below a 59pt status bar. */
export const GRID_TOP = 547.5;
/** Every dot is drawn at this size and scaled to what it should be. */
export const DOT = 40;
export const ROWS = 5;

/** Where the day sheet's top edge rests, for each of the two views. */
export const SHEET_TOP = { time: 245, invested: 407 } as const;
export const SHEET_SIDE = 8;

export const MODE_MS = 320;
