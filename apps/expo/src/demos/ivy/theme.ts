export const ivy = {
  page: '#E4E4E4',
  peach: '#E6D3C4',
  review: '#D8D6D8',
  text: '#141414',
  body: '#1C1C1E',
  gray: '#8E8782',
  faint: '#B9B4B1',
  orange: '#E5531A',
  star: '#F0531F',
} as const;

export type Done = { time: string; title: string };

export type Day =
  | { kind: 'recap'; title: string; tracked: string; moved: number; done: Done[] }
  | { kind: 'list'; title: string; todos: string[] };

/** The days you can swipe between. The demo opens on Yesterday. */
export const DAYS: Day[] = [
  {
    kind: 'recap',
    title: 'Aug 23',
    tracked: '25 min',
    moved: 1,
    done: [
      { time: '9:05 AM', title: 'Morning pages' },
      { time: '4:48 PM', title: 'Send Q3 invoice' },
    ],
  },
  {
    kind: 'recap',
    title: 'Yesterday',
    tracked: '0 min',
    moved: 0,
    done: [
      { time: '1:52 PM', title: 'Garden + Q4 plans with sister' },
      { time: '2:36 PM', title: 'Climbing schedule' },
      { time: '3:19 PM', title: 'Look @ desk prices' },
    ],
  },
  {
    kind: 'list',
    title: 'Today',
    todos: [
      '12 emails',
      'Weekly sketch night w the clay crew',
      'Post ceramics class photos',
      'Bank appointment @ 2:30',
      'Ping landlord',
      'Stamps',
      'Reply to choir + 30 min walk',
    ],
  },
  { kind: 'list', title: 'Tomorrow', todos: ['Book flights', 'Draft the offsite agenda'] },
  { kind: 'list', title: 'Wednesday', todos: ['Long run', 'Dentist @ 4:30'] },
];

export const START = 1;
/** 1 where a day is a recap (titles centred, peach sky), 0 where it is a list. */
export const RECAP = DAYS.map((d) => (d.kind === 'recap' ? 1 : 0));
export const STEPS = DAYS.map((_, i) => i);

/** How long a recap takes to build itself, start to finish. */
export const REVEAL_MS = 1900;

/** 0 → 1 across [from, to] of the reveal, clamped. */
export function seg(r: number, from: number, to: number) {
  'worklet';
  return Math.min(1, Math.max(0, (r - from) / (to - from)));
}
export function outCubic(t: number) {
  'worklet';
  return 1 - Math.pow(1 - t, 3);
}
/** Overshoots a little, then settles. */
export function outBack(t: number) {
  'worklet';
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}
