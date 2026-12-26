import type { IconProps } from '@/components/icon';
import { st } from './theme';

export type Glyph = Pick<IconProps, 'sf' | 'ion'>;

export const glyphs = {
  alarm: { sf: 'alarm.fill', ion: 'alarm' },
  moon: { sf: 'moon.fill', ion: 'moon' },
  list: { sf: 'checklist', ion: 'list' },
  at: { sf: 'at', ion: 'at' },
  book: { sf: 'book.fill', ion: 'book' },
  film: { sf: 'film.fill', ion: 'film' },
  paw: { sf: 'pawprint.fill', ion: 'paw' },
  run: { sf: 'figure.run', ion: 'walk' },
  cook: { sf: 'fork.knife', ion: 'restaurant' },
  dog: { sf: 'dog.fill', ion: 'paw' },
  brush: { sf: 'paintbrush.pointed.fill', ion: 'brush' },
  shower: { sf: 'shower.fill', ion: 'water' },
  bath: { sf: 'bathtub.fill', ion: 'water-outline' },
  toilet: { sf: 'toilet.fill', ion: 'cube' },
  comb: { sf: 'comb.fill', ion: 'cut' },
  drop: { sf: 'drop.fill', ion: 'water' },
  shirt: { sf: 'tshirt.fill', ion: 'shirt' },
  shoe: { sf: 'shoe.fill', ion: 'footsteps' },
  bag: { sf: 'handbag.fill', ion: 'bag-handle' },
  glasses: { sf: 'eyeglasses', ion: 'glasses' },
  house: { sf: 'house.fill', ion: 'home' },
  bed: { sf: 'bed.double.fill', ion: 'bed' },
  sofa: { sf: 'sofa.fill', ion: 'home-outline' },
  lamp: { sf: 'lamp.desk.fill', ion: 'bulb' },
  washer: { sf: 'washer.fill', ion: 'disc' },
  cap: { sf: 'graduationcap.fill', ion: 'school' },
  pencil: { sf: 'pencil', ion: 'pencil' },
  backpack: { sf: 'backpack.fill', ion: 'briefcase' },
  ruler: { sf: 'ruler.fill', ion: 'resize' },
  screen: { sf: 'desktopcomputer', ion: 'desktop' },
  phone: { sf: 'phone.fill', ion: 'call' },
  mail: { sf: 'envelope.fill', ion: 'mail' },
  briefcase: { sf: 'briefcase.fill', ion: 'briefcase' },
  bike: { sf: 'bicycle', ion: 'bicycle' },
  swim: { sf: 'figure.pool.swim', ion: 'water' },
  dumbbell: { sf: 'dumbbell.fill', ion: 'barbell' },
  ball: { sf: 'soccerball', ion: 'football' },
} as const satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof glyphs;

/** The icon panel's shelves. */
export const SHELVES: { name: string; glyph: GlyphName; icons: { name: GlyphName; words: string }[] }[] = [
  {
    name: 'Bathroom',
    glyph: 'shower',
    icons: [
      { name: 'shower', words: 'shower wash' },
      { name: 'bath', words: 'bath tub' },
      { name: 'toilet', words: 'toilet' },
      { name: 'comb', words: 'comb hair' },
      { name: 'drop', words: 'water drop' },
    ],
  },
  {
    name: 'Clothing',
    glyph: 'shirt',
    icons: [
      { name: 'shirt', words: 'shirt clothes laundry' },
      { name: 'shoe', words: 'shoe walk' },
      { name: 'bag', words: 'bag shopping' },
      { name: 'glasses', words: 'glasses read' },
    ],
  },
  {
    name: 'Home',
    glyph: 'house',
    icons: [
      { name: 'house', words: 'house home' },
      { name: 'bed', words: 'bed sleep nap' },
      { name: 'sofa', words: 'sofa rest' },
      { name: 'lamp', words: 'lamp desk light' },
      { name: 'washer', words: 'washer laundry' },
    ],
  },
  {
    name: 'School',
    glyph: 'cap',
    icons: [
      { name: 'cap', words: 'school study class' },
      { name: 'book', words: 'book read' },
      { name: 'pencil', words: 'pencil write' },
      { name: 'backpack', words: 'backpack' },
      { name: 'ruler', words: 'ruler' },
    ],
  },
  {
    name: 'Work',
    glyph: 'screen',
    icons: [
      { name: 'screen', words: 'computer screen' },
      { name: 'phone', words: 'phone call' },
      { name: 'mail', words: 'mail letter' },
      { name: 'briefcase', words: 'briefcase work' },
    ],
  },
  {
    name: 'Sports',
    glyph: 'bike',
    icons: [
      { name: 'bike', words: 'bike cycling' },
      { name: 'run', words: 'run' },
      { name: 'swim', words: 'swim pool' },
      { name: 'dumbbell', words: 'gym weights' },
      { name: 'ball', words: 'ball football soccer' },
    ],
  },
];

export const RECENT: GlyphName[] = ['dog', 'paw', 'brush'];

export type Task = {
  id: string;
  title: string;
  /** Minutes from midnight. */
  start: number;
  /** Minutes; 0 for the two that only mark a time. */
  length: number;
  color: string;
  glyph: GlyphName;
  /** Comes back every day. */
  daily?: boolean;
};

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** The two ends of every day. */
export const RISE = h(4);
export const REST = h(23, 50);

export function dayEnds(day: number): [Task, Task] {
  return [
    { id: `rise:${day}`, title: 'Rise and Shine', start: RISE, length: 0, color: st.accent, glyph: 'alarm', daily: true },
    { id: `rest:${day}`, title: 'Wind Down', start: REST, length: 0, color: st.blue, glyph: 'moon', daily: true },
  ];
}

export type Suggestion = Omit<Task, 'id' | 'daily'>;

export const SUGGESTIONS: Suggestion[] = [
  { title: 'Answer Emails', start: h(10), length: 15, color: st.accent, glyph: 'at' },
  { title: 'Read a Book', start: h(17), length: 60, color: st.accent, glyph: 'book' },
  { title: 'Movie Night', start: h(19, 30), length: 150, color: st.blue, glyph: 'film' },
  { title: 'Walk the Dog', start: h(15), length: 45, color: '#FF9369', glyph: 'paw' },
  { title: 'Go for a Run!', start: h(6, 45), length: 45, color: st.accent, glyph: 'run' },
  { title: 'Cook Dinner', start: h(18, 15), length: 90, color: '#1F7959', glyph: 'cook' },
];

export const LENGTHS = [
  { minutes: 1, label: '1', on: '1m' },
  { minutes: 15, label: '15', on: '15m' },
  { minutes: 30, label: '30', on: '30m' },
  { minutes: 45, label: '45', on: '45m' },
  { minutes: 60, label: '1h', on: '1h' },
  { minutes: 90, label: '1.5h', on: '1.5h' },
];

/* Dates. A day is a number: 0 is today, 1 tomorrow. A week likewise: 0 is this one, and starts on Sunday. */

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

let opened = new Date();
/** Today's place in its week. */
let column = opened.getDay();

/** Called as the demo opens: the app may have been running since yesterday. */
export function startToday() {
  opened = new Date();
  column = opened.getDay();
  return 0;
}

export function dateOf(day: number) {
  const date = new Date(opened.getFullYear(), opened.getMonth(), opened.getDate() + day);
  const month = MONTHS[date.getMonth()];
  return { date: date.getDate(), month, short: month.slice(0, 3), year: String(date.getFullYear()), weekday: WEEKDAYS[date.getDay()] };
}

export const weekOf = (day: number) => Math.floor((day + column) / 7);
export const daysOf = (week: number) => WEEKDAYS.map((_, i) => week * 7 - column + i);

export function minutesNow() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function distance(day: number) {
  if (day === 0) return 'Today';
  if (day === 1) return 'Tomorrow';
  if (day === -1) return 'Yesterday';
  return day < 0 ? `${-day} days ago` : `In ${day} days`;
}

/* Writing times the way the app does: thin spaces round the dash, a narrow one before AM. */

const pad = (n: number) => String(n).padStart(2, '0');
const wrap = (m: number) => ((m % 1440) + 1440) % 1440;
const half = (m: number) => (wrap(m) < 720 ? 'AM' : 'PM');

export function hour(minutes: number) {
  const m = wrap(minutes);
  return `${Math.floor(m / 60) % 12 || 12}:${pad(m % 60)}`;
}
export const clock = (m: number) => `${hour(m)}\u202F${half(m)}`;

export function span(start: number, length: number) {
  if (length === 0) return clock(start);
  const end = start + length;
  return `${half(start) === half(end) ? hour(start) : clock(start)}\u2009–\u2009${clock(end)}`;
}

/** "1 hr, 30 min" */
export function lasting(minutes: number) {
  const hr = Math.floor(minutes / 60);
  const min = minutes % 60;
  return [hr && `${hr} hr`, min && `${min} min`].filter(Boolean).join(', ');
}
/** "2h 15m" */
export function brief(minutes: number) {
  const hr = Math.floor(minutes / 60);
  const min = minutes % 60;
  return [hr && `${hr}h`, (min || !hr) && `${min}m`].filter(Boolean).join(' ');
}
export const spanAndLength = (start: number, length: number) => (length ? `${span(start, length)} (${lasting(length)})` : clock(start));
