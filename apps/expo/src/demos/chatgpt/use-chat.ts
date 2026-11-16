import { useEffect, useRef, useState } from 'react';

import { pickReply, tokenize, type Reply, type Token } from './responses';
import type { Effort } from './theme';

export type TurnStatus = 'waiting' | 'thinking' | 'streaming' | 'done' | 'stopped';

export type Turn = {
  id: string;
  prompt: string;
  effort: Effort;
  reply: Reply;
  tokens: Token[];
  status: TurnStatus;
  /** How many tokens are on screen. */
  shown: number;
  /** When each shown token appeared (ms), for the per-word fade-in. */
  revealedAt: number[];
  /** Seconds spent "thinking", once it's over (High only shows it). */
  thoughtFor?: number;
  finishedAt?: number;
  // engine bookkeeping
  startedAt: number;
  phaseUntil: number;
};

/** Gap before anything shows, then how long "Thinking" runs, per effort. */
const TIMING: Record<Effort, { wait: number; think: number }> = {
  Instant: { wait: 350, think: 0 },
  Medium: { wait: 650, think: 1350 },
  High: { wait: 650, think: 3100 },
};
/** Blank beat between "Thinking" disappearing and the first word. */
const PRE_STREAM = 300;
const TICK = 40;
/** Keep ticking this long after the last word so its fade finishes. */
export const WORD_FADE = 320;

let seq = 0;

function advance(turn: Turn, now: number): Turn {
  switch (turn.status) {
    case 'waiting': {
      if (now < turn.phaseUntil) return turn;
      const { think } = TIMING[turn.effort];
      if (think > 0) return { ...turn, status: 'thinking', phaseUntil: now + think };
      return { ...turn, status: 'streaming', phaseUntil: now };
    }
    case 'thinking': {
      if (now < turn.phaseUntil) return turn;
      const thoughtFor = Math.max(1, Math.round((now - turn.startedAt) / 1000));
      return { ...turn, status: 'streaming', thoughtFor, phaseUntil: now + PRE_STREAM };
    }
    case 'streaming': {
      if (now < turn.phaseUntil) return turn;
      // Uneven chunks, like tokens off a real model.
      const step = Math.random() < 0.35 ? 2 : 1;
      const shown = Math.min(turn.tokens.length, turn.shown + step);
      const revealedAt = turn.revealedAt.concat(Array(shown - turn.shown).fill(now));
      if (shown >= turn.tokens.length) {
        return { ...turn, shown, revealedAt, status: 'done', finishedAt: now };
      }
      return { ...turn, shown, revealedAt, phaseUntil: now + 28 + Math.random() * 40 };
    }
    default:
      return turn;
  }
}

function isSettled(turn: Turn | undefined, now: number) {
  if (!turn) return true;
  if (turn.status !== 'done' && turn.status !== 'stopped') return false;
  return now - (turn.finishedAt ?? 0) > WORD_FADE;
}

/**
 * The whole fake backend: queue a canned reply, "think" for as long as the
 * chosen effort says, then stream it out a word or two at a time.
 */
export function useChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [now, setNow] = useState(0);
  const turnsRef = useRef<Turn[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const commit = (next: Turn[]) => {
    turnsRef.current = next;
    setTurns(next);
  };

  const stopTicking = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const tick = () => {
    const t = Date.now();
    const list = turnsRef.current;
    const last = list[list.length - 1];
    if (last) {
      const next = advance(last, t);
      if (next !== last) commit([...list.slice(0, -1), next]);
    }
    setNow(t);
    if (isSettled(turnsRef.current[turnsRef.current.length - 1], t)) stopTicking();
  };

  const startTicking = () => {
    if (!timer.current) timer.current = setInterval(tick, TICK);
  };

  useEffect(() => stopTicking, []);

  const send = (prompt: string, effort: Effort) => {
    const t = Date.now();
    const reply = pickReply(prompt);
    const turn: Turn = {
      id: `turn-${++seq}`,
      prompt,
      effort,
      reply,
      tokens: tokenize(reply),
      status: 'waiting',
      shown: 0,
      revealedAt: [],
      startedAt: t,
      phaseUntil: t + TIMING[effort].wait,
    };
    // A new message settles whatever was still streaming.
    const settled = turnsRef.current.map((x) =>
      x.status === 'done' || x.status === 'stopped' ? x : { ...x, status: 'stopped' as const, finishedAt: t },
    );
    commit([...settled, turn]);
    setNow(t);
    startTicking();
    return turn.id;
  };

  const stop = () => {
    const list = turnsRef.current;
    const last = list[list.length - 1];
    if (!last || last.status === 'done' || last.status === 'stopped') return;
    const t = Date.now();
    commit([...list.slice(0, -1), { ...last, status: 'stopped', finishedAt: t }]);
  };

  const reset = () => {
    stopTicking();
    commit([]);
  };

  const last = turns[turns.length - 1];
  const busy = !!last && last.status !== 'done' && last.status !== 'stopped';

  return { turns, now, busy, send, stop, reset };
}
