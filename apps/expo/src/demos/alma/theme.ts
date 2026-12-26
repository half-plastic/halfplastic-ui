import { Platform } from 'react-native';

export const al = {
  page: '#EEEEEE',
  green: '#2E4A1C',
  ink: '#1D1D1B',
  text: '#3C3B38',
  soft: '#8B8B88',
  card: 'rgba(244,243,240,0.94)',
} as const;

export const serif = Platform.select({ ios: 'ui-serif', default: 'serif' });

/** A stretch of the explainer: plain words, or a word set in a little pill with its emoji. */
export type Bit = string | { chip: string; emoji: string };

export type Action = {
  id: string;
  emoji: string;
  title: string;
  /** Where the small card rests, from the screen's top centre, and its tilt. */
  x: number;
  y: number;
  tilt: number;
  soon?: boolean;
  copy: Bit[];
};

export const ACTIONS: Action[] = [
  {
    id: 'ask',
    emoji: '🙋',
    title: 'Ask\nquestions',
    x: -92,
    y: 372,
    tilt: -11,
    copy: [
      'Find answers about nutrition that actually help.',
      { chip: 'Ask', emoji: '🗣️' },
      'Alma what to eat today, get personalized',
      { chip: 'ideas', emoji: '💡' },
      'for your next meal or',
      { chip: 'snap', emoji: '📸' },
      'any restaurant menu for dish suggestions. Each',
      { chip: 'conversation', emoji: '💬' },
      'makes Alma’s',
      { chip: 'advice', emoji: '📚' },
      'even more tailored to you.',
    ],
  },
  {
    id: 'track',
    emoji: '✍️',
    title: 'Track\nmeals',
    x: 0,
    y: 260,
    tilt: 1.5,
    copy: [
      'Log what you eat without the busywork.',
      { chip: 'Say', emoji: '🎙️' },
      'it out loud,',
      { chip: 'type', emoji: '⌨️' },
      'a quick note, or take a',
      { chip: 'photo', emoji: '📷' },
      'of your plate. Alma works out the',
      { chip: 'calories', emoji: '🔥' },
      'and',
      { chip: 'macros', emoji: '🥑' },
      'and files the meal under the right hour of your day.',
    ],
  },
  {
    id: 'explore',
    emoji: '🍎',
    title: 'Explore\nfood',
    x: 91,
    y: 370,
    tilt: 12,
    soon: true,
    copy: [
      'Get to know what is on your plate.',
      { chip: 'Search', emoji: '🔎' },
      'any food to see what is in it,',
      { chip: 'compare', emoji: '⚖️' },
      'two options side by side, and find',
      { chip: 'swaps', emoji: '🔁' },
      'that fit your goals. Coming soon.',
    ],
  },
];

/** Things to try saying, in three rows that slide past at different speeds. */
export const PROMPTS: { emoji: string; text: string }[][] = [
  [
    { emoji: '🥗', text: 'What’s a good pre-workout meal for my activity level?' },
    { emoji: '🥪', text: 'Are there any easy meal prep ideas for the week?' },
    { emoji: '🍽️', text: 'What’s a nutritious dinner option?' },
  ],
  [
    { emoji: '💧', text: 'How much water should I drink daily?' },
    { emoji: '🔍', text: 'What are some protein-rich breakfast options?' },
    { emoji: '🥩', text: 'What’s a great source of lean protein for lunch?' },
  ],
  [
    { emoji: '🥦', text: 'How can I incorporate more vegetables into my meals?' },
    { emoji: '🍚', text: 'What are some good carbohydrate sources for energy?' },
    { emoji: '🥑', text: 'Which fats are the healthy ones?' },
  ],
];

export const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM', '7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'];
export const MACROS = [
  { label: '0 cal', color: '#E2E2E2' },
  { label: '0g', color: '#F0D8D1' },
  { label: '0g', color: '#E2E8D0' },
  { label: '0g', color: '#F0E6CB' },
];

// The round buttons, as offsets from the bottom centre of the screen.
export const PLUS = { x: 0, up: 70, size: 78 };
export const MIC = { x: 0, up: 174.5, size: 78 };
export const KEYS = { x: -75, up: 127.5, size: 68 };
export const CAM = { x: 74.5, up: 127.5, size: 68 };

export const CARD_W = 137;
export const CARD_H = 150;

export function clamp01(v: number) {
  'worklet';
  return Math.min(1, Math.max(0, v));
}
