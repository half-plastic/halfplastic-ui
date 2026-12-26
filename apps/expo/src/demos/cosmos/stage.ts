import { createContext, use, useMemo, useState } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

import type { Item } from './data';
import type { Rect } from './layout';

/** An open page, as the bar at the bottom needs to know it. */
export type OpenPage = { id: number; item: Item; toTop: () => void };

/**
 * What the pages share with the one bar under them: it is the shop's tab bar,
 * the page's three buttons and the way back up, and only changes shape.
 */
export type Stage = {
  /** 0 the tab bar, 1 a page's buttons. */
  bar: SharedValue<number>;
  /** 1 once a page's buttons have folded into the one that scrolls back up. */
  up: SharedValue<number>;
  pages: OpenPage[];
  push: (page: OpenPage) => void;
  pop: (id: number) => void;
  saved: ReadonlySet<string>;
  toggleSaved: (id: string) => void;
};

export const StageContext = createContext<Stage | null>(null);

export function useStage() {
  const stage = use(StageContext);
  if (!stage) throw new Error('No stage above.');
  return stage;
}

export function useNewStage(): Stage {
  const bar = useSharedValue(0);
  const up = useSharedValue(0);
  const [pages, setPages] = useState<OpenPage[]>([]);
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  return useMemo(
    () => ({
      bar,
      up,
      pages,
      push: (page) => setPages((p) => [...p.filter((q) => q.id !== page.id), page]),
      pop: (id) => setPages((p) => p.filter((q) => q.id !== id)),
      saved,
      toggleSaved: (id) =>
        setSaved((s) => {
          const next = new Set(s);
          if (!next.delete(id)) next.add(id);
          return next;
        }),
    }),
    [bar, up, pages, saved],
  );
}

export type HostValue = { open: (item: Item, from: Rect) => void; hidden: SharedValue<string> };

export const HostContext = createContext<HostValue | null>(null);

/** The nearest layer that can open a page over itself. */
export function useHost() {
  const host = use(HostContext);
  if (!host) throw new Error('Tiles need a Host above them.');
  return host;
}
