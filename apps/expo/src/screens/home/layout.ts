import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/theme';

/** Left and right margin of everything on the page. */
export const SIDE = 16;
const COLUMN_GAP = 12;
/** Text grows with the phone's text size up to here; beyond it the rows would fall apart. */
export const MAX_FONT_SCALE = 1.2;

export const KINDS_HEIGHT = 34;
export const CHIPS_HEIGHT = 48;
const FILTERS_HEIGHT = KINDS_HEIGHT + CHIPS_HEIGHT;
const FIRST_ROW_GAP = 8;
const FIRST_CARD_GAP = 14;

/** The line that closes the list. */
export const END_MARK_HEIGHT = 52;

export const BAR_HEIGHT = 52;
const BAR_GAP = 12;

/** Air between the status bar and the title. */
const TITLE_TOP = 6;
const TITLE_ROW = 44;
const COUNT_LINE = 20;
const TITLE_GAP = 18;

/** A row of the list. The heights are known beforehand, so any row can be jumped to without drawing the ones before it. */
export type RowLayout = {
  /** Animations to a row. */
  columns: 1 | 2;
  itemWidth: number;
  /** The whole row, with the space under it. */
  height: number;
  /** Where the stage sits inside the row, and how tall it is. */
  stageTop: number;
  stageHeight: number;
};

/** The parts of a tile, which its skeleton shares. */
export const TILE = { radius: 26, icon: 36, gap: 9, top: 11, inset: 3 } as const;

export function tileSizes(width: number, fontScale: number) {
  const scale = Math.min(fontScale, MAX_FONT_SCALE);
  const stage = Math.round(width * 1.5);
  const app = Math.round(18 * scale);
  const line = Math.round(18 * scale);
  return { stage, app, line, height: stage + TILE.top + app + line * 2 };
}

export const CARD_TITLE_ROW = 52;
export const CARD_GAP = 14;

export function useHomeLayout(large: boolean) {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(fontScale, MAX_FONT_SCALE);

  let row: RowLayout;
  if (large) {
    const itemWidth = width - SIDE * 2;
    const stageTop = CARD_TITLE_ROW + CARD_GAP;
    row = { columns: 1, itemWidth, stageTop, stageHeight: itemWidth, height: stageTop + itemWidth + spacing.xxl };
  } else {
    const itemWidth = Math.floor((width - SIDE * 2 - COLUMN_GAP) / 2);
    const tile = tileSizes(itemWidth, fontScale);
    row = { columns: 2, itemWidth, stageTop: 0, stageHeight: tile.stage, height: tile.height + spacing.lg };
  }

  const titleRow = Math.round(TITLE_ROW * scale);
  const countLine = Math.round(COUNT_LINE * scale);
  const barBottom = Math.max(insets.bottom - 6, spacing.lg);

  return {
    screen: height,
    fontScale,
    top: insets.top,
    titleTop: TITLE_TOP,
    titleRow,
    /** How far the page scrolls before the filters stop under the status bar. */
    stick: TITLE_TOP + titleRow + countLine + TITLE_GAP,
    /** Where the first row starts in the list's contents. */
    start: insets.top + TITLE_TOP + titleRow + countLine + TITLE_GAP + FILTERS_HEIGHT + (large ? FIRST_CARD_GAP : FIRST_ROW_GAP),
    /** Bottom edge of the filters once they have stopped. */
    chipsBottom: insets.top + FILTERS_HEIGHT,
    barBottom,
    /** Room under the last row, so that it can be scrolled clear of the bar. */
    end: barBottom + BAR_HEIGHT + BAR_GAP,
    row,
  };
}

export type HomeLayout = ReturnType<typeof useHomeLayout>;
