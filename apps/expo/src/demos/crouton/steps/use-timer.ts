import { useEffect, useState } from 'react';

import { notificationAsync, NotificationFeedbackType } from '@/utils/haptics';

export type TimerUnit = 'hours' | 'minutes' | 'seconds';
export const TIMER_UNITS: readonly TimerUnit[] = ['hours', 'minutes', 'seconds'];

const two = (n: number) => String(n).padStart(2, '0');

/** 12:00, or 1:02:00 once there are hours. */
export function clock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const rest = `${two(Math.floor((seconds % 3600) / 60))}:${two(seconds % 60)}`;
  return h > 0 ? `${h}:${rest}` : rest;
}

type Fields = Record<TimerUnit, number>;
const split = (s: number): Fields => ({ hours: Math.floor(s / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 });

/** What the timer keypad types into: two digits for whichever unit is selected. */
export function useTimerInput(initial: number) {
  const [fields, setFields] = useState(() => split(initial));
  const [unit, setUnit] = useState<TimerUnit>('minutes');
  const seconds = fields.hours * 3600 + fields.minutes * 60 + fields.seconds;
  return {
    unit,
    setUnit,
    seconds,
    display: `${two(fields.hours)}:${two(fields.minutes)}:${two(fields.seconds)}`,
    /** Digits come in from the right and push the oldest one out. */
    digit: (d: number) => setFields((f) => ({ ...f, [unit]: (f[unit] * 10 + d) % 100 })),
    remove: () => setFields((f) => ({ ...f, [unit]: Math.floor(f[unit] / 10) })),
    /** The green keys add, and carry over into the next unit up. */
    add: (n: number) =>
      setFields((f) => {
        const total = f.hours * 3600 + f.minutes * 60 + f.seconds + n * (unit === 'hours' ? 3600 : unit === 'minutes' ? 60 : 1);
        return split(Math.min(total, 99 * 3600 + 59 * 60 + 59));
      }),
  };
}

/** A running countdown: what is left of it, and null when there is none. */
export function useCountdown() {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => {
      const rest = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(rest);
      if (rest > 0) return;
      clearInterval(id);
      notificationAsync(NotificationFeedbackType.Success);
    }, 200);
    return () => clearInterval(id);
  }, [endsAt]);
  return {
    left: endsAt === null ? null : left,
    start: (seconds: number) => {
      setLeft(seconds);
      setEndsAt(Date.now() + seconds * 1000);
    },
    stop: () => setEndsAt(null),
  };
}

export type Countdown = ReturnType<typeof useCountdown>;
