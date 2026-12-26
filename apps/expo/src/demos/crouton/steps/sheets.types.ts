import type { Recipe } from '../use-recipe';

export type IngredientsSheetProps = {
  open: boolean;
  onClose: () => void;
  /** The sheet has finished leaving. */
  onGone: () => void;
  recipe: Recipe;
  /** The step on screen, for showing only what it uses. */
  step: number;
  ticked: readonly string[];
  onTick: (id: string) => void;
  onCopy: () => void;
};

export type TimerSheetProps = {
  open: boolean;
  onClose: () => void;
  /** The sheet has finished leaving. */
  onGone: () => void;
  /** What the timer is set to when the sheet comes up. */
  seconds: number;
  onStart: (seconds: number) => void;
};

export const SCALES = [0.5, 1, 1.5, 2, 3, 4] as const;

/** The keypad, row by row, with the gap the app leaves over the 0. */
export const KEYS = [
  ['+1', '7', '8', '9', ''],
  ['+10', '4', '5', '6', '0'],
  ['+15', '1', '2', '3', 'delete'],
] as const;
