/**
 * halfplastic ui — app chrome tokens.
 *
 * These style the gallery shell only (home list, floating controls). Each demo
 * under `src/demos/<slug>/` owns its own palette so it can be copied out on its
 * own.
 */
export const colors = {
  background: '#161616',
  surface: '#222222',
  separator: 'rgba(255,255,255,0.08)',
  text: '#F5F5F2',
  textSecondary: '#8E8E8A',
  /** Card stage behind each preview — warm off-white, like a photo backdrop. */
  stage: '#FEFFF3',
  accent: '#3DD6F0',
  accentDim: 'rgba(61,214,240,0.16)',
  onAccent: '#04222A',
} as const;

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  /** The two halves of the name, and nothing else. */
  markSerif: 'InstrumentSerif_400Regular_Italic',
  markSans: 'HankenGrotesk_800ExtraBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  card: 33,
  pill: 999,
} as const;

/** Strong ease-out for UI; iOS sheet curve for anything sheet/drawer-like. */
export const motion = {
  press: { duration: 120, scale: 0.97 },
  spring: { duration: 400, dampingRatio: 0.8 },
} as const;
