/** Measured on the recording, in points on a 402 pt wide phone. */
export const PAGE = {
  side: 13,
  /** The title row, under the status bar. Everything that scrolls is cut off at its foot. */
  head: 44,
};

export const LISTS = {
  gap: 9,
  rows: 8,
  radius: 17,
  /** Height to width. */
  shape: 241 / 184,
};

export const PHOTOS = {
  /** The year's name row, from under the title row down to its first month. */
  tabs: 45,
  side: 8.6,
  /** Between tiles. */
  hair: 1.8,
  /** Between one year and the next, a sliver of which looks in on the right. */
  gap: 9,
  peek: 23,
  shape: 174 / 119.4,
};

/** How far the title rows travel when one page takes over from the other. The pages themselves go the whole width. */
export const NUDGE = 25;

/** Rounded to the pixel grid's half points, so rows of tiles don't drift apart. */
export function listCard(width: number) {
  const w = (width - PAGE.side * 2 - LISTS.gap) / 2;
  return { w, h: w * LISTS.shape, stride: (w + LISTS.gap) * 2 };
}

export function photoPage(width: number) {
  const page = width - PHOTOS.side - PHOTOS.gap - PHOTOS.peek;
  const tile = (page - PHOTOS.hair * 2) / 3;
  return { page, tile, tall: tile * PHOTOS.shape, stride: page + PHOTOS.gap };
}
