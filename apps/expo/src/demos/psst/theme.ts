export type CueKind = 'ask' | 'meditation' | 'streak' | 'dinners' | 'lesson' | 'heatmap' | 'genres';

export type Cue = {
  kind: CueKind;
  /** The screen behind the card. */
  bg: string;
  /** The card's paper: near-white, leaning towards its colour. */
  paper: string;
  /** Accent for the wordmark, links and artwork. */
  ink: string;
  /** Headline colour: the accent, nearly black. */
  dark: string;
  /** For words written straight onto the coloured screen. */
  tone: string;
};

/** The deck, in swipe order. Colours sampled from the reference. */
export const CUES: Cue[] = [
  { kind: 'ask', bg: '#8E6FE5', paper: '#E3DFEA', ink: '#5A22D6', dark: '#2E2350', tone: '#4A22C4' },
  { kind: 'meditation', bg: '#00BC7C', paper: '#DBE3E1', ink: '#0A7F50', dark: '#06301F', tone: '#0B6B45' },
  { kind: 'streak', bg: '#E2539F', paper: '#E6DEE3', ink: '#D2005F', dark: '#4A0A28', tone: '#A80A55' },
  { kind: 'dinners', bg: '#E5516A', paper: '#E7DDDF', ink: '#D30F38', dark: '#470C1B', tone: '#A81230' },
  { kind: 'lesson', bg: '#02A2E4', paper: '#DBE3E6', ink: '#1479CC', dark: '#0E2743', tone: '#17548F' },
  { kind: 'heatmap', bg: '#81CC00', paper: '#E1E4DD', ink: '#4C900C', dark: '#26350F', tone: '#3F7A0C' },
  { kind: 'genres', bg: '#E57204', paper: '#E6E0D8', ink: '#DA4406', dark: '#4A1B02', tone: '#9A3606' },
];

export const CARD_H = 157;
export const CARD_SIDE = 14.5;
export const CARD_RADIUS = 24;
/** Inset of everything inside a card. */
export const PAD = 19;
