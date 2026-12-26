import { useEffect, useState } from 'react';

import { HISTORY } from './data';

/** Where the price goes from 97, again and again. */
const WALK = [97, 96, 96, 97, 95, 94, 95, 95, 97, 98, 98, 97, 96, 94, 93, 95, 96, 98, 97, 97];

export interface Price {
  now: number;
  tick: number;
  up: boolean;
}

/** The second player's price, nudged every couple of seconds. */
export function usePrice() {
  const [price, setPrice] = useState<Price>({ now: HISTORY[HISTORY.length - 1], tick: 0, up: true });
  useEffect(() => {
    const id = setInterval(
      () =>
        setPrice((was) => {
          const now = WALK[was.tick % WALK.length];
          return { now, tick: was.tick + 1, up: now === was.now ? was.up : now > was.now };
        }),
      2100,
    );
    return () => clearInterval(id);
  }, []);
  return price;
}
