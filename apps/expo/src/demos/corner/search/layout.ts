/** Everything is placed from the top of what is in the drawer: the sheet's edge, its handle, the chips above it. */
export const CARD = {
  side: 10,
  radius: 22,
  /** Between one place and the next. */
  gap: 21.5,
  /** From the sheet's edge down to its contents. */
  head: 21,
  /** Room under a card for a look at the next one. */
  foot: 60,
};

export const VIBE_HEIGHT = 283;

/** Where the drawer rests, as the top of its contents. */
export function restsFor(height: number, safeTop: number) {
  const open = Math.round(height * 0.4485);
  return {
    /** Shut: a strip of the first photo looks out. */
    shut: height - 60,
    open,
    search: safeTop + 77,
    card: height - open - CARD.foot,
  };
}
export type Rests = ReturnType<typeof restsFor>;
