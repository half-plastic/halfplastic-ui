import { tp } from './theme';

export type CalendarEvent = {
  id: string;
  title: string;
  color: string;
  /** Minutes from midnight. An event without them is all day. */
  start?: number;
  end?: number;
  place?: string;
  /** A reminder: a hollow square in the list instead of a coloured bar. */
  todo?: boolean;
};

export type Day = {
  index: number;
  key: string;
  weekday: string;
  short: string;
  date: number;
  /** "2025 MARCH": the label that runs up the rail. */
  month: string;
  monthName: string;
  events: CalendarEvent[];
};

/** Days either side of today. */
export const REACH = 120;
export const TODAY = REACH;

const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const MONTHS = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
];

type Seed = Omit<CalendarEvent, 'id'>;

/** Month-day → the days everyone has off (or wishes they had). */
const HOLIDAYS: Record<string, Seed[]> = {
  '1-1': [{ title: 'New Year’s Day', color: tp.blue }],
  '2-14': [{ title: 'Valentine’s Day', color: tp.blue }],
  '3-17': [{ title: 'St. Patrick’s Day', color: tp.green }],
  '4-1': [{ title: 'April Fools’ Day', color: tp.blue }],
  '4-22': [{ title: 'Earth Day', color: tp.green }],
  '5-1': [{ title: 'May Day', color: tp.blue }],
  '6-21': [{ title: 'Summer Solstice', color: tp.amber }],
  '7-4': [{ title: 'Independence Day', color: tp.blue }],
  '9-22': [{ title: 'Autumn Equinox', color: tp.amber }],
  '10-31': [{ title: 'Halloween', color: tp.amber }],
  '12-24': [{ title: 'Christmas Eve', color: tp.blue }],
  '12-25': [{ title: 'Christmas Day', color: tp.blue }],
  '12-31': [{ title: 'New Year’s Eve', color: tp.blue }],
};

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** The week around today, counted in days from it. */
const NEAR: Record<number, Seed[]> = {
  [-9]: [{ title: 'Dentist (ask about the crown)', color: tp.orange, start: h(8, 30), end: h(9, 15) }],
  [-7]: [
    { title: 'Sprint planning', color: tp.orange, start: h(14, 30), end: h(15, 15) },
    { title: 'Nadia’s housewarming', color: tp.purple, start: h(17), end: h(21), place: 'Bring the big speaker' },
  ],
  [-3]: [
    { title: 'Pottery class', color: tp.orange, start: h(16, 20), end: h(17, 50), place: 'Kiln & Co, 14 Wharf Lane' },
    { title: 'Outdoor cinema: The Long Way Down', color: tp.orange, start: h(20, 30), end: h(22, 30) },
  ],
  [-2]: [{ title: 'Early shift', color: tp.orange, start: h(9), end: h(10) }],
  [-1]: [{ title: 'Rent due', color: tp.orange }],
  0: [{ title: 'Water the lemon tree', color: tp.raised, todo: true }],
  1: [{ title: 'Trail run with Theo', color: tp.green, start: h(8), end: h(9, 30), place: 'North gate car park' }],
  2: [{ title: 'Mum in town', color: tp.blue }],
  3: [
    { title: 'Mum in town', color: tp.blue },
    { title: 'Lunch at Pepe’s', color: tp.orange, start: h(12, 30), end: h(13, 45), place: 'Table for three' },
  ],
  4: [{ title: 'Pottery class', color: tp.orange, start: h(16, 20), end: h(17, 50), place: 'Kiln & Co, 14 Wharf Lane' }],
  6: [
    { title: 'Ines and Marco’s 30th!!!!', color: tp.purple, start: h(19), end: h(23), place: 'Address once you RSVP' },
    { title: 'Last train home', color: tp.amber, start: h(23, 10), end: h(23, 50), place: 'Platform 4' },
  ],
};

/** The rest of the year repeats itself, more or less, by weekday. */
const WEEKLY: Seed[][] = [
  [],
  [{ title: 'Stand-up', color: tp.orange, start: h(9, 30), end: h(9, 45) }],
  [{ title: 'Call Dad', color: tp.orange, start: h(19), end: h(19, 30) }],
  [{ title: 'Pottery class', color: tp.orange, start: h(16, 20), end: h(17, 50), place: 'Kiln & Co, 14 Wharf Lane' }],
  [],
  [
    { title: 'Demo hour', color: tp.orange, start: h(15), end: h(16) },
    { title: 'Five-a-side', color: tp.green, start: h(18, 30), end: h(19, 30), place: 'Pitch 2' },
  ],
  [{ title: 'Farmers’ market', color: tp.amber, start: h(10), end: h(11) }],
];

export function buildDays(): Day[] {
  const now = new Date();
  return Array.from({ length: REACH * 2 + 1 }, (_, index) => {
    const offset = index - TODAY;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const holiday = HOLIDAYS[`${d.getMonth() + 1}-${d.getDate()}`] ?? [];
    const near = Math.abs(offset) <= 9;
    // Every fifth day is left clear so the weeks don't look stamped out.
    const rest = near ? (NEAR[offset] ?? []) : index % 5 === 0 ? [] : WEEKLY[d.getDay()];
    const weekday = WEEKDAYS[d.getDay()];
    return {
      index,
      key: String(index),
      weekday,
      short: weekday.slice(0, 3),
      date: d.getDate(),
      month: `${d.getFullYear()} ${MONTHS[d.getMonth()]}`,
      monthName: MONTHS[d.getMonth()],
      // Two is what a row has room for.
      events: [...holiday, ...rest].slice(0, 2).map((e, i) => ({ ...e, id: `${index}-${i}` })),
    };
  });
}

export function clock(minutes: number) {
  const hours = Math.floor(minutes / 60) % 24;
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

export function when(e: CalendarEvent) {
  return e.start === undefined ? 'ALL DAY' : `${clock(e.start)} → ${clock(e.end ?? e.start + 60)}`;
}

export type Month = { label: string; first: number; last: number };

/** First and last row of each month, for the label on the rail. */
export function monthsOf(days: Day[]): Month[] {
  const out: Month[] = [];
  for (const d of days) {
    const current = out[out.length - 1];
    if (current?.label === d.month) current.last = d.index;
    else out.push({ label: d.month, first: d.index, last: d.index });
  }
  return out;
}
