import { useState } from 'react';

export type Sheet = 'ingredients' | 'timer';

/**
 * Which sheet is up. iOS shows one at a time and drops a second without a
 * word, and since the page behind a low sheet still takes touches, it is easy
 * to ask for one while the other is there. So the second waits for the first
 * to be gone.
 */
export function useSheets() {
  const [current, setCurrent] = useState<Sheet | null>(null);
  const [next, setNext] = useState<Sheet | null>(null);
  return {
    current,
    show: (sheet: Sheet) => {
      if (current && current !== sheet) {
        setNext(sheet);
        setCurrent(null);
      } else setCurrent(sheet);
    },
    hide: () => {
      setNext(null);
      setCurrent(null);
    },
    /** A sheet put away by hand, which must not close the one that has taken its place. */
    dismissed: (sheet: Sheet) => setCurrent((c) => (c === sheet ? null : c)),
    /** Called once a sheet has left the screen. */
    gone: () => {
      if (!next) return;
      setCurrent(next);
      setNext(null);
    },
  };
}

export type Sheets = ReturnType<typeof useSheets>;
