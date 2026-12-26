export const em = {
  page: '#E5E5E5',
  ink: '#2C2C2C',
  soft: '#A2A2A2',
  blue: '#48A9DE',
  blueEdge: '#3C92C2',
  slot: '#DDDDDD',
  slotEdge: '#C9C9C9',
  slotText: '#9A9A9A',
  green: '#4BBE49',
} as const;

export const font = {
  display: 'Fredoka_600SemiBold',
  body: 'Nunito_800ExtraBold',
} as const;

export type Card = {
  id: string;
  color: string;
  /** A headword above a rule, like a flashcard's front. */
  title?: string;
  body: string;
  /** A small label under the text. */
  tag?: string;
};

// Card geometry, in points.
export const CARD_W = 181;
export const CARD_H = 249;
export const GAP = 22;
export const PITCH = CARD_W + GAP;
export const ROW_GAP = 27;
/** Top of the lower row; the upper row is cut off by the top of the screen. */
export const ROW_B_Y = 174;
export const ROW_A_Y = ROW_B_Y - ROW_GAP - CARD_H;

const HTTP: Card = {
  id: 'http',
  color: '#4BBE49',
  title: 'HTTP',
  body: 'HTTP is an application-layer protocol for transmitting hypertext over the web',
};

/** Upper row, left to right. It drifts left, so the spares are on the right. */
export const ROW_A: Card[] = [
  { id: 'a0', color: '#9B4FD0', title: 'la nube', body: 'Hay una nube blanca sobre el mar.' },
  { id: 'a1', color: '#48A9DE', body: '鱼的心脏有两个心房：一颗把血液泵向鳃，另一颗负责把血液泵向全身。', tag: '冷知识' },
  { id: 'a2', color: '#E577B0', body: 'Genetic information flows from DNA to RNA to protein.' },
  { id: 'a3', color: '#B79AA6', body: 'ごちそうさまでした。とてもおいしかったです。', tag: 'たべもの' },
  { id: 'a4', color: '#E0A63A', title: 'Stoicism', body: 'We suffer more often in imagination than in reality.' },
];
export const ROW_A_CENTRE = 1;

/** Lower row. It drifts right, so the spares are on the left. */
export const ROW_B: Card[] = [
  { id: 'b0', color: '#48A9DE', title: 'mitosis', body: 'One cell divides into two identical daughter cells.' },
  { id: 'b1', color: '#E577B0', title: 'ubiquitous', body: 'Present, appearing, or found everywhere.' },
  { id: 'b2', color: '#3A3A3C', body: '친구에게 “안녕히 가세요”라고 말했어요.', tag: '我对朋友说了“再见”' },
  { id: 'b3', color: '#A7A7A7', title: 'der Stuhl', body: 'Ich sitze auf dem Stuhl und trinke meinen Kaffee.' },
  HTTP,
  { id: 'b5', color: '#E58845', body: 'Inner distinction between leaders and followers is how they treat failure.' },
];
export const ROW_B_HERO = 4;

export type Word = { text: string; color: string };

const GREEN = '#22C27A';
export const VERBS: Word[] = ['Read', 'Get', 'Play', 'Review', 'Learn', 'Memorize', 'Teach', 'Read', 'Learn'].map((text) => ({
  text,
  color: GREEN,
}));
export const TOPICS: Word[] = [
  { text: 'Medical\nKnowledge', color: '#E2A04A' },
  { text: 'IELTS\nWords', color: '#8E3FC8' },
  { text: 'Legal\nArticle', color: '#D93A3A' },
  { text: 'Bio\nSubject', color: '#2B3E73' },
  { text: 'Great\nQuotes', color: '#2FB3A8' },
  { text: 'Medical\nKnowledge', color: '#1FA85F' },
  { text: 'AI\nReviews', color: '#F0A33B' },
  { text: 'Computer\nKey Points', color: '#F0963B' },
];

/**
 * When each word lands, in ms after the reel starts. It rattles through them
 * like a slot machine and settles on the last pair.
 */
export const VERB_AT = [0, 250, 350, 550, 650, 750, 950, 1150, 1550];
export const TOPIC_AT = [200, 450, 550, 650, 750, 950, 1250, 1650];

/** Shade a '#RRGGBB' towards black: the card's rim. */
export function shade(hex: string, k = 0.86) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * k).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}
