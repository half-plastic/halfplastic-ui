/** Palette and measurements for the X drawer demo — kept local so the folder copies out cleanly. */
export const x = {
  background: '#000000',
  skeleton: '#1A1A1A',
  separator: '#202327',
  text: '#E7E9EA',
  textSecondary: '#71767B',
  blue: '#1D9BF0',
  avatarRing: '#2A2A2A',
  avatarDot: '#E8000B',
  /** Wash laid over the feed while it's pushed aside. */
  feedWash: 'rgba(255,255,255,0.11)',
} as const;

/** Fraction of the screen the drawer takes; the feed keeps the rest. */
export const DRAWER_RATIO = 0.86;

/** How far behind the drawer starts — it travels this fraction of its width. */
export const DRAWER_PARALLAX = 0.28;

/** No finger: settle without overshoot. Finger: same spring, carrying its velocity. */
export const DRAWER_SPRING = { duration: 380, dampingRatio: 1, overshootClamping: true } as const;
