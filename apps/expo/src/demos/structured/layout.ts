import { brief, RISE, type Task } from './data';
import { row, st } from './theme';

/** Whether a stretch of time is behind us (1), ahead (0), or how much of it is. */
export function spent(day: number, now: number, start: number, end: number) {
  if (day !== 0) return day < 0 ? 1 : 0;
  if (now >= end) return 1;
  if (now <= start) return 0;
  return (now - start) / (end - start);
}

/** A task's height on the day's line: a circle for a moment, longer the longer it takes. */
export const tall = (length: number) => (length < 12 ? row.circle : Math.max(row.circle, 40 + (length * 4) / 3));

export type Placed = { task: Task; top: number; height: number; past: number; /** The time now is written where one of its own would go. */ hide?: 'start' | 'end' };
export type Gap = {
  id: string;
  top: number;
  height: number;
  past: number;
  from: string;
  to: string;
  /** Nothing to say about two tasks back to back. */
  text?: string;
  /** Time still ahead in it, which is where a task could go. */
  free?: string;
  /** When a task added here would start. */
  open: number;
  /** An hour on the way, and how far down. */
  mark?: { minutes: number; y: number };
};

/** The hour nearest to a point of the gap, unless "now" is written there. */
function landmark(start: number, end: number, height: number, past: number) {
  if (end - start < 180) return undefined;
  const nowY = past > 0 && past < 1 ? past * height : -100;
  for (const share of [0.4, 0.6]) {
    const minutes = Math.round((start + (end - start) * share) / 60) * 60;
    const y = ((minutes - start) / (end - start)) * height;
    if (Math.abs(y - nowY) > 19) return { minutes, y };
  }
  return undefined;
}

/** The day from top to bottom. Heights are from the top edge of the sheet. */
export function layoutDay(day: number, tasks: Task[], now: number) {
  const items: Placed[] = [];
  const gaps: Gap[] = [];
  let y: number = row.first;
  tasks.forEach((task, i) => {
    const before = tasks[i - 1];
    if (before) {
      const start = before.start + before.length;
      const minutes = task.start - start;
      const past = spent(day, now, start, task.start);
      const left = day === 0 ? task.start - Math.max(now, start) : minutes;
      const free = past < 1 && left >= 15;
      const height = minutes < 5 ? 10 : free ? row.freeGap : row.gap;
      gaps.push({
        id: before.id,
        top: y,
        height,
        past,
        from: before.color,
        to: task.color,
        text: minutes < 5 ? undefined : free ? 'free; tasks on the horizon.' : past < 1 ? 'Almost time.' : minutes >= 240 ? 'Downtime—recharge complete.' : 'Time well utilized!',
        free: free ? brief(left) : undefined,
        open: Math.ceil((past > 0 && past < 1 ? now : start) / 15) * 15,
        mark: landmark(start, task.start, height, past),
      });
      y += height;
    }
    const height = tall(task.length);
    items.push({ task, top: y, height, past: spent(day, now, task.start, task.start + task.length) });
    y += height;
  });
  for (const gap of gaps) {
    if (gap.past <= 0 || gap.past >= 1) continue;
    const here = gap.top + gap.past * gap.height;
    for (const item of items) {
      if (Math.abs(item.top - here) < 14) item.hide = 'start';
      else if (Math.abs(item.top + item.height - here) < 14) item.hide = 'end';
    }
  }
  return { items, gaps, height: y };
}

/* The week: all seven days share one scale of hours, 20 points each, with room at 4 AM for the alarm. */

const HOUR = 20;
const DAWN = 52.7;
export const DISC = 40;

/** A time's height below the top of the 4 AM circles. `scale` brings the hours closer together. */
export function hourY(minutes: number, scale = 1) {
  if (minutes <= RISE) return ((minutes - RISE) / 60) * HOUR * scale;
  if (minutes <= RISE + 60) return ((minutes - RISE) / 60) * DAWN * scale;
  return (DAWN + ((minutes - RISE - 60) / 60) * HOUR) * scale;
}

/** One day's line in the week: nothing overlaps, later tasks move down if they must. */
export function layoutColumn(day: number, tasks: Task[], now: number, scale = 1) {
  let floor = -Infinity;
  const discs = tasks.map((task) => {
    const top = Math.max(hourY(task.start, scale) - (task.start > RISE + 60 && !task.length ? 1.2 : 0), floor);
    const height = Math.max(DISC, (task.length / 60) * HOUR * scale);
    floor = top + height + 3;
    return { task, top, height, past: spent(day, now, task.start, task.start + task.length) };
  });
  return discs;
}

/** Hours closer together than this can't be read any more; from there on the week scrolls. */
const TIGHTEST = 0.7;

/**
 * How close together the hours have to be for a week to fit in `room`. On most
 * phones they are where the app has them; on a shorter one the last circles
 * would otherwise be under the card, and scrolling to them cuts the first off.
 */
export function fitWeek(week: { day: number; tasks: Task[] }[], now: number, room: number) {
  let scale = 1;
  // Circles don't shrink with the hours, so it takes a second look or two.
  for (let i = 0; i < 4; i++) {
    const columns = week.map(({ day, tasks }) => layoutColumn(day, tasks, now, scale));
    const top = Math.min(0, ...columns.map((c) => c[0].top));
    const end = Math.max(...columns.map((c) => c[c.length - 1].top + c[c.length - 1].height));
    const over = end - top - room;
    if (over <= 0.5 || scale === TIGHTEST) break;
    scale = Math.max(TIGHTEST, scale * (1 - over / Math.max(1, end - top - DISC)));
  }
  return scale;
}

/** What the card shows: the next thing today, the first on any other day. */
export function nextUp(day: number, tasks: Task[], now: number, done: ReadonlySet<string>) {
  if (day !== 0) return tasks[0];
  return tasks.find((t) => t.start + t.length > now && !done.has(t.id)) ?? tasks[tasks.length - 1];
}

/** The colour of a disc's face and of the icon on it. */
export const face = (color: string, past: number) => (past > 0 ? { back: color, ink: '#FFFFFF' } : { back: st.idle, ink: color });
