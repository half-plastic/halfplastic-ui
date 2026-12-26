import type { drinkArt } from './characters';

export type Drink = { name: string; short: string; mg: number };
export type Shelf = { id: string; name: string; title: string; art: keyof typeof drinkArt; drinks: Drink[] };

const sizes = (name: string, mgs: [number, number, number]): Drink[] => [
  { name: `${name} (12oz)`, short: `${name} (Small)`, mg: mgs[0] },
  { name: `${name} (16oz)`, short: `${name} (Medium)`, mg: mgs[1] },
  { name: `${name} (20oz)`, short: `${name} (Large)`, mg: mgs[2] },
];

export const shelves: Shelf[] = [
  {
    id: 'espresso',
    name: 'Espresso',
    title: 'Espresso Drinks',
    art: 'beans',
    drinks: [
      { name: 'Single Shot', short: 'Single Shot', mg: 64 },
      { name: 'Double Shot', short: 'Double Shot', mg: 128 },
      { name: 'Triple Shot', short: 'Triple Shot', mg: 192 },
      { name: 'Ristretto', short: 'Ristretto', mg: 63 },
      { name: 'Lungo', short: 'Lungo', mg: 77 },
      { name: 'Decaf Shot', short: 'Decaf Shot', mg: 3 },
    ],
  },
  {
    id: 'based',
    name: 'Espresso-Based',
    title: 'Espresso-Based Drinks',
    art: 'togo',
    drinks: [...sizes('Latte', [64, 128, 128]), ...sizes('Mocha', [80, 150, 165]), { name: 'Flat White', short: 'Flat White', mg: 130 }, { name: 'Cortado', short: 'Cortado', mg: 128 }],
  },
  {
    id: 'brewed',
    name: 'Brewed Coffee',
    title: 'Brewed Coffee Drinks',
    art: 'togo',
    drinks: [...sizes('Drip', [142, 190, 238]), { name: 'Pour Over', short: 'Pour Over', mg: 175 }, { name: 'French Press', short: 'French Press', mg: 160 }, { name: 'Instant', short: 'Instant', mg: 62 }],
  },
  {
    id: 'cold',
    name: 'Cold Coffee',
    title: 'Cold Coffee Drinks',
    art: 'iced',
    drinks: [...sizes('Frappuccino', [75, 95, 120]), ...sizes('Cold Brew', [150, 200, 300]), ...sizes('Iced Coffee', [120, 165, 235])],
  },
  {
    id: 'tea',
    name: 'Tea',
    title: 'Tea',
    art: 'teapot',
    drinks: [
      { name: 'Black Tea', short: 'Black Tea', mg: 47 },
      { name: 'Green Tea', short: 'Green Tea', mg: 28 },
      { name: 'Matcha', short: 'Matcha', mg: 70 },
      { name: 'Chai', short: 'Chai', mg: 50 },
      { name: 'Oolong', short: 'Oolong', mg: 38 },
    ],
  },
  {
    id: 'energy',
    name: 'Energy Drink',
    title: 'Energy Drinks',
    art: 'can',
    drinks: [
      { name: 'Small Can (8oz)', short: 'Small Can', mg: 80 },
      { name: 'Tall Can (16oz)', short: 'Tall Can', mg: 160 },
      { name: 'Pre-Workout', short: 'Pre-Workout', mg: 200 },
      { name: 'Energy Shot', short: 'Energy Shot', mg: 200 },
    ],
  },
  {
    id: 'soda',
    name: 'Soda',
    title: 'Sodas',
    art: 'soda',
    drinks: [
      { name: 'Cola (12oz)', short: 'Cola', mg: 34 },
      { name: 'Diet Cola (12oz)', short: 'Diet Cola', mg: 46 },
      { name: 'Citrus Soda (12oz)', short: 'Citrus Soda', mg: 54 },
      { name: 'Root Beer (12oz)', short: 'Root Beer', mg: 22 },
    ],
  },
];

export type Entry = { id: number; name: string; mg: number };

/** Earlier weeks, oldest first. The current one starts empty and is filled in by hand. */
export const pastWeeks = [
  [120, 95, 240, 180, 60, 300, 210],
  [180, 240, 130, 90, 200, 150, 64],
];
export const DAYS = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** The demo's clock is stopped at half past twelve. */
export const NOW = 12 * 60 + 30;
