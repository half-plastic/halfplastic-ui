import type { Totals } from './theme';

type Food = {
  emoji: string;
  /** Rolls easily. */
  round?: boolean;
  /** What someone might type for it. Anything not listed still logs, as a guess. */
  words: string[];
  /** Calories, then grams of carbs, protein, fat, sugar and fibre, and milligrams of sodium. Rough and made up. */
  facts: [number, number, number, number, number, number, number];
};

/** The app's own shower of system emoji, in the order they turn up in the recording, plus a few to log. */
export const FOODS: Food[] = [
  { emoji: '🌽', words: ['corn'], facts: [90, 19, 3, 1, 6, 2, 15] },
  { emoji: '🍩', round: true, words: ['doughnut', 'donut'], facts: [260, 31, 4, 14, 15, 1, 250] },
  { emoji: '🍤', words: ['prawn', 'shrimp', 'tempura'], facts: [180, 12, 14, 8, 1, 1, 420] },
  { emoji: '🍪', round: true, words: ['cookie', 'biscuit'], facts: [160, 21, 2, 8, 12, 1, 110] },
  { emoji: '🥦', words: ['broccoli'], facts: [50, 10, 4, 1, 2, 4, 50] },
  { emoji: '🍊', round: true, words: ['orange', 'tangerine', 'mandarin'], facts: [60, 15, 1, 0, 12, 3, 0] },
  { emoji: '🍌', words: ['banana'], facts: [110, 27, 1, 0, 14, 3, 0] },
  { emoji: '🥞', round: true, words: ['pancake'], facts: [350, 45, 9, 14, 12, 2, 600] },
  { emoji: '🍦', words: ['ice cream', 'gelato', 'soft serve'], facts: [210, 25, 4, 11, 21, 0, 80] },
  { emoji: '🍓', words: ['strawberr'], facts: [50, 12, 1, 0, 7, 3, 0] },
  { emoji: '🧋', words: ['boba', 'bubble tea', 'milk tea', 'iced latte'], facts: [280, 50, 4, 7, 34, 0, 90] },
  { emoji: '🫐', words: ['blueberr'], facts: [80, 20, 1, 0, 14, 4, 0] },
  { emoji: '🍜', words: ['ramen', 'noodle', 'pho', 'soup'], facts: [480, 62, 20, 16, 5, 4, 1500] },
  { emoji: '🍫', words: ['chocolate'], facts: [220, 25, 3, 13, 22, 2, 30] },
  { emoji: '🍿', words: ['popcorn'], facts: [150, 18, 3, 8, 0, 3, 200] },
  { emoji: '🎂', round: true, words: ['cake', 'cupcake', 'muffin'], facts: [370, 52, 4, 16, 38, 1, 300] },
  { emoji: '🥨', words: ['pretzel'], facts: [340, 70, 9, 3, 1, 3, 700] },
  { emoji: '🥓', words: ['bacon'], facts: [160, 1, 12, 12, 0, 0, 580] },
  { emoji: '🍳', round: true, words: ['egg', 'omelet', 'omelette'], facts: [150, 1, 13, 10, 0, 0, 140] },
  { emoji: '☕️', words: ['coffee', 'latte', 'cappuccino', 'espresso', 'tea'], facts: [90, 9, 6, 4, 8, 0, 90] },
  { emoji: '🧀', words: ['cheese'], facts: [110, 1, 7, 9, 0, 0, 180] },
  { emoji: '🍚', words: ['rice'], facts: [210, 45, 4, 0, 0, 1, 5] },
  { emoji: '🍕', words: ['pizza'], facts: [290, 34, 12, 11, 4, 2, 640] },
  { emoji: '🍔', round: true, words: ['burger'], facts: [540, 40, 28, 29, 8, 2, 950] },
  { emoji: '🥑', words: ['avocado', 'guacamole'], facts: [240, 12, 3, 22, 1, 10, 10] },
  { emoji: '🥗', words: ['salad'], facts: [180, 14, 6, 12, 5, 5, 320] },
  { emoji: '🍎', round: true, words: ['apple'], facts: [90, 25, 0, 0, 19, 4, 0] },
  { emoji: '🍗', words: ['chicken', 'wing', 'turkey'], facts: [280, 6, 34, 13, 0, 0, 480] },
  { emoji: '🍣', words: ['sushi', 'salmon', 'fish', 'tuna'], facts: [320, 40, 18, 8, 6, 2, 620] },
  { emoji: '🍞', words: ['toast', 'bread', 'sandwich', 'bagel'], facts: [180, 32, 6, 3, 4, 3, 300] },
  { emoji: '🥛', words: ['milk', 'shake', 'yogurt', 'yoghurt'], facts: [180, 12, 20, 6, 10, 1, 180] },
  { emoji: '🌮', words: ['taco', 'burrito', 'quesadilla'], facts: [320, 28, 16, 16, 3, 4, 620] },
  { emoji: '🍝', words: ['pasta', 'spaghetti', 'lasagna'], facts: [430, 60, 16, 14, 8, 5, 700] },
];

/** The cat only showers what the recording shows; the rest have to be typed. */
export const SHOWER = 21;

const totals = ([calories, carbs, protein, fat, sugar, fiber, sodium]: Food['facts']): Totals => ({ calories, carbs, protein, fat, sugar, fiber, sodium });

/** Every food named in what was typed, or a guess at a plate of something. */
export function lookUp(typed: string): { kinds: number[]; totals: Totals } {
  const said = ` ${typed.toLowerCase()}`;
  const found: { kind: number; at: number; end: number }[] = [];
  FOODS.forEach((food, kind) => {
    for (const word of food.words) {
      const at = said.indexOf(` ${word}`);
      if (at >= 0) {
        found.push({ kind, at, end: at + word.length + 1 });
        break;
      }
    }
  });
  // "milk tea" is one drink, not a milk and a tea.
  const kept = found.filter((f) => !found.some((g) => g !== f && g.at <= f.at && g.end >= f.end && g.end - g.at > f.end - f.at));
  if (!kept.length) return { kinds: [], totals: totals([250, 30, 10, 10, 6, 3, 350]) };
  const sum = kept.map((f) => totals(FOODS[f.kind].facts)).reduce(add);
  return { kinds: kept.map((f) => f.kind), totals: sum };
}

export function add(a: Totals, b: Totals): Totals {
  return {
    calories: a.calories + b.calories,
    carbs: a.carbs + b.carbs,
    protein: a.protein + b.protein,
    fat: a.fat + b.fat,
    sugar: a.sugar + b.sugar,
    fiber: a.fiber + b.fiber,
    sodium: a.sodium + b.sodium,
  };
}
