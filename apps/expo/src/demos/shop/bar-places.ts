import { metrics } from './theme';

/** Bottom edge of the bar, from the bottom of the screen. */
export const barBottom = (inset: number) => Math.max(inset - 5.5, 12);

/** The middle of the purple cart button when it is out. */
export function cartCentre(W: number, H: number, inset: number) {
  return { x: (W + metrics.barW) / 2 + metrics.between + metrics.cart / 2, y: H - barBottom(inset) - metrics.bar / 2 };
}
