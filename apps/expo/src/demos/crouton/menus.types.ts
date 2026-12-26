import type { Recipe } from './use-recipe';

export type DisplayMenuProps = {
  recipe: Recipe;
  onCopy: () => void;
  /** The blue pill beside Scale, or a white icon for a glass button. */
  look?: 'pill' | 'icon';
};

export type ShareMenuProps = {
  onLink: () => void;
  onText: () => void;
  onMarkdown: () => void;
};

export const TEXT_SIZES = { Small: 17, Default: 20, Large: 26, 'Extra Large': 32 } as const;
export type TextSize = keyof typeof TEXT_SIZES;

export type StepsMenuProps = {
  size: TextSize;
  onSize: (size: TextSize) => void;
  handsFree: boolean;
  onHandsFree: (on: boolean) => void;
};
