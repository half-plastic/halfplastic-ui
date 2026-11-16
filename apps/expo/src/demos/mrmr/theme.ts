/** mrmr is dark only: black canvas, iOS greys, a single pink accent. */
export const mr = {
  bg: '#000000',
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  textMuted: '#888888',
  pink: '#FAC9E3',
  pinkSoft: 'rgba(250,201,227,0.15)',
  pinkLine: 'rgba(250,201,227,0.3)',
  /** Your own DM bubbles. */
  mine: '#640A3A',
  surface: '#1C1C1E',
  surfaceHi: '#2C2C2E',
  surfaceTop: '#3A3A3C',
  divider: '#222222',
  card: 'rgba(255,255,255,0.08)',
  cardLine: 'rgba(255,255,255,0.12)',
  purple: '#A855F7',
  green: '#22C55E',
  danger: '#CC362E',
} as const;

/** A native-stack push: critically damped, about half a second. */
export const PUSH = { duration: 480, dampingRatio: 1 } as const;

/** Profile colours (names are what the API stores). */
export const COLOURS = {
  yellow: '#FFD700',
  purple: '#9B59B6',
  mint: '#98FFB0',
  blue: '#3498DB',
  orange: '#FF8C00',
  'cherry red': '#CC042C',
  'brick red': '#DA291C',
  puke: '#9D9D00',
  'baby blue': '#89CFF0',
  'royal blue': '#4169E1',
  sage: '#83A96F',
  pink: '#F685B4',
  'hot pink': '#E4277D',
  'brat green': '#60D72A',
  violet: '#8F00FF',
  coffee: '#845331',
  black: '#424247',
} as const;

export type ColourId = keyof typeof COLOURS;

export const REACTIONS = [
  { key: 'heart', emoji: '❤️' },
  { key: 'thumbsup', emoji: '👍' },
  { key: 'laughing', emoji: '😂' },
  { key: 'surprised', emoji: '😮' },
  { key: 'sad', emoji: '😢' },
  { key: 'party', emoji: '🎉' },
] as const;

export type ReactionKey = (typeof REACTIONS)[number]['key'];

export const emojiFor = (key: ReactionKey) => REACTIONS.find((r) => r.key === key)?.emoji ?? key;
