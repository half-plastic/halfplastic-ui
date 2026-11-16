/** Colours sampled off the reference recording (District is dark only). */
export const ds = {
  bg: '#141316',
  bgDeep: '#0E0D10',
  surface: '#1C1B1F',
  surfaceHi: '#242328',
  border: '#2B2A30',
  borderHi: '#3A3940',
  text: '#F4F4F6',
  textSecondary: '#A4A3AA',
  textMuted: '#6E6D74',
  hype: '#F2A93B',
  purple: '#6E4BF5',
  purpleSoft: '#2A2340',
  green: '#3DDC84',
  white: '#FFFFFF',
  skeleton: '#232227',
  /** Behind the movie cards. */
  pagerBg: '#09080B',
} as const;

export const PUSH = { duration: 480, dampingRatio: 1 } as const;

/** Outfit is the closest bundled face to District's geometric sans. */
export const font = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
} as const;
