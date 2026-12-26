import type { ViewStyle } from 'react-native';

/** Sizes are measured off a 390-point phone; the bar and card keep their margins on wider ones. */
export const metrics = {
  side: 20,
  /** The bar's margin at rest, and with the goals open. */
  barSide: 32,
  barSideOpen: 27,
  barHeight: 48.6,
  barHeightOpen: 52.6,
  /** From the safe area's bottom edge up to the bar. */
  barBottom: 19.4,
  cardGap: 11.7,
  cardHeight: 284.6,
};

export const am = {
  ink: '#000000',
  soft: 'rgba(60,60,67,0.6)',
  hint: 'rgba(60,60,67,0.3)',
  rail: 'rgba(70,55,75,0.1)',
  carbs: '#FF2A4D',
  protein: '#FFC300',
  fat: '#C528DE',
  under: '#C528DE',
  over: '#FB2531',
  green: '#34C759',
  blue: '#007AFF',
  card: 'rgba(253,251,253,0.82)',
  round: 'rgba(255,255,255,0.72)',
};

/** The page's wash, corner to corner and a little steeper than the diagonal. */
export const WASH = {
  colors: ['#FFF5ED', '#FFF4F1', '#FCF5F4', '#FCF4F7', '#FBF3F9', '#FAF4FC', '#F8F3FF'],
  locations: [0, 0.15, 0.36, 0.55, 0.72, 0.85, 1],
  start: { x: 0, y: 0 },
  end: { x: 0.765, y: 1.036 },
} as const;

export const lift: ViewStyle = { boxShadow: '0px 4px 18px rgba(90,60,90,0.06)' };

/** Round, made-up goals for one day. */
export const GOALS = { calories: 2000, burn: 2500, carbs: 220, protein: 120, fat: 70, sugar: 50, fiber: 30, sodium: 2000 };

export type Totals = { calories: number; carbs: number; protein: number; fat: number; sugar: number; fiber: number; sodium: number };
export const NOTHING: Totals = { calories: 0, carbs: 0, protein: 0, fat: 0, sugar: 0, fiber: 0, sodium: 0 };

export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
