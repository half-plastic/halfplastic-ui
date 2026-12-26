import { createContext, use } from 'react';
import type { SharedValue } from 'react-native-reanimated';

import type { Product } from './data';
import type { Rect } from './layout';
import type { Toss } from './toss';
import type { Cart } from './use-cart';

export type OpenPage = {
  id: number;
  product: Product;
  /** The tile it grows out of and goes home to. */
  from: Rect;
  /** Which copy of the product's tile that is, so only this one empties. */
  tile: string;
};

/** What the feed, the pages over it, the bar and the cart know of each other. */
export type Stage = {
  /** How far the first page over the feed has opened: the feed steps back and the back button comes out with it. */
  depth: SharedValue<number>;
  /** 1 while a page is in the hand. */
  grip: SharedValue<number>;
  /** The tile whose page is in the air. */
  hidden: SharedValue<string>;
  open: (product: Product, tile: string, from: Rect) => void;
  /** The finger on a page has pulled it: whatever button it started on wasn't pressed. */
  swiped: SharedValue<boolean>;
  unlessSwiped: (then: () => void) => () => void;
  saved: ReadonlySet<string>;
  toggleSaved: (id: string) => void;
  cart: Cart;
  toss: Toss;
  /** Adds and runs the flight; `centre` is the middle of the picture on the screen. */
  addToCart: (page: OpenPage, count: number, centre: { x: number; y: number }) => void;
  /** Orders placed so far. Each one sets the quantities back to one. */
  orders: number;
  buyNow: (product: Product, count: number) => void;
  /** The page whose button is spinning. */
  adding: number | null;
};

export const StageContext = createContext<Stage | null>(null);

export function useStage() {
  const stage = use(StageContext);
  if (!stage) throw new Error('No stage above.');
  return stage;
}
