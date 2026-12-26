import { INGREDIENTS, RECIPE, type Ingredient } from '../data';

export type Mode = 'amount' | 'serving' | 'ingredient';
export type Units = 'original' | 'metric' | 'imperial';

const GLYPHS: Record<string, string> = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };

/** Up to `places` decimals, with no trailing zeros: 1.08, 3.5, 2. */
export const decimal = (n: number, places = 2) => String(Number(n.toFixed(places)));

/**
 * A quantity the way a recipe writes it: 1 ½, ¾, 1 1/12. The smallest
 * denominator up to twelfths wins, and only the common ones have a glyph.
 * Whatever is no such fraction (13/24) falls back to one decimal.
 */
export function fraction(n: number) {
  const whole = Math.floor(n + 0.005);
  const rest = n - whole;
  if (Math.abs(rest) < 0.005) return String(whole);
  for (let d = 2; d <= 12; d++) {
    const top = Math.round(rest * d);
    if (top <= 0 || top >= d || Math.abs(rest * d - top) > 0.01) continue;
    const part = GLYPHS[`${top}/${d}`] ?? `${top}/${d}`;
    return whole > 0 ? `${whole} ${part}` : part;
  }
  return decimal(n, 1);
}

/** What one of the recipe's units is worth in the chosen system. */
function convert(item: Ingredient, units: Units) {
  if (item.unit && units === 'metric') return { factor: item.unit === 'cup' ? 240 : 5, unit: 'ml' };
  if (item.unit === 'cup' && units === 'imperial') return { factor: 8, unit: 'fl oz' };
  return { factor: 1, unit: item.unit ?? '' };
}

/** The blue part of a row and the rest of it, at a given scale. */
export function describe(item: Ingredient, scale: number, units: Units) {
  const { factor, unit } = convert(item, units);
  const amount = item.amount * scale * factor;
  const number = unit === 'ml' ? decimal(amount, amount < 10 ? 1 : 0) : fraction(amount);
  const label = unit === 'cup' && amount > 1.004 ? 'cups' : unit;
  return {
    quantity: label ? `${number} ${label}` : number,
    name: item.one && amount <= 1.004 ? item.one : item.name,
  };
}

export const servingsAt = (scale: number) => Math.max(1, Math.round(RECIPE.servings * scale));

/** What the slider runs over in each mode, and what one unit of it means as a scale. */
export function dial(mode: Mode, picked: Ingredient, units: Units) {
  if (mode === 'amount') return { min: 0.5, max: 10, step: 0.5, perScale: 1, unit: '' };
  if (mode === 'serving') return { min: 1, max: 30, step: 1, perScale: RECIPE.servings, unit: '' };
  const { factor, unit } = convert(picked, units);
  return { min: 0.5 * factor, max: 20 * factor, step: 0.5 * factor, perScale: picked.amount * factor, unit };
}

/** The list as plain text, for Copy and Share. */
export const listText = (scale: number, units: Units, bullet = '') =>
  INGREDIENTS.map((i) => {
    const { quantity, name } = describe(i, scale, units);
    return `${bullet}${quantity} ${name}`;
  }).join('\n');
