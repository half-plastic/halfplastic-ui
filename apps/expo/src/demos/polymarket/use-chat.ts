import { useCallback, useEffect, useReducer, useRef } from 'react';

import { ME, NEXT, SAID, type Message, type Side, type Viewer } from './data';

/** Older ones are dropped. */
const KEEP = 40;

interface State {
  /** Newest first, as the upside-down list wants them. */
  messages: Message[];
  /** Came in while you were reading further up. */
  held: Message[];
  /** Up to here everything was there when the screen opened. */
  settled: number;
  typing: Viewer | null;
  away: boolean;
  line: number;
  id: number;
}

type Action = { type: 'typing' } | { type: 'arrive' } | { type: 'send'; text: string; side: Side | null; stake: number } | { type: 'away'; away: boolean };

const start: State = {
  messages: SAID.map(([from, text], id) => ({ id, from, text })).reverse(),
  held: [],
  settled: SAID.length - 1,
  typing: null,
  away: false,
  line: 0,
  id: SAID.length,
};

function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'typing':
      return { ...s, typing: NEXT[s.line % NEXT.length][0] };
    case 'arrive': {
      const [from, text] = NEXT[s.line % NEXT.length];
      const message = { id: s.id, from, text };
      const next = { ...s, typing: null, line: s.line + 1, id: s.id + 1 };
      return s.away ? { ...next, held: [message, ...s.held].slice(0, KEEP) } : { ...next, messages: [message, ...s.messages].slice(0, KEEP) };
    }
    case 'send': {
      const message = { id: s.id, from: { name: ME.name, face: ME.face, side: a.side, stake: a.stake }, text: a.text };
      return { ...s, id: s.id + 1, away: false, held: [], messages: [message, ...s.held, ...s.messages].slice(0, KEEP) };
    }
    case 'away':
      if (a.away === s.away) return s;
      return a.away ? { ...s, away: true } : { ...s, away: false, held: [], messages: [...s.held, ...s.messages].slice(0, KEEP) };
  }
}

/** The room: somebody types for a moment, says it, and after a while the next one starts. */
export function useChat() {
  const [state, dispatch] = useReducer(reduce, start);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    let turn = 0;
    const quiet = () => {
      timer.current = setTimeout(
        () => {
          dispatch({ type: 'typing' });
          timer.current = setTimeout(
            () => {
              dispatch({ type: 'arrive' });
              turn += 1;
              quiet();
            },
            1500 + (turn % 3) * 350,
          );
        },
        turn === 0 ? 2600 : 2300 + (turn % 4) * 700,
      );
    };
    quiet();
    return () => clearTimeout(timer.current);
  }, []);
  const send = useCallback((text: string, side: Side | null, stake: number) => dispatch({ type: 'send', text, side, stake }), []);
  const setAway = useCallback((away: boolean) => dispatch({ type: 'away', away }), []);
  return { ...state, send, setAway };
}
