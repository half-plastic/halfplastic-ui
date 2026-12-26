const MONTH_NAMES = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const APPS = ['tiktok', 'x', 'instagram'];

/** Minutes a day before it counts as over, and a week before the rest of it does. */
const DAILY_LIMIT = 195;
const WEEKLY_LIMIT = 17.5 * 60;
/** Dollars charged per wasted minute, up to a cap per day. */
const RATE = 0.0762;
const DAY_CAP = 22;
const SHARE_PRICE = 656.4;
/** The demo's "today": nothing from here on has happened yet. */
const TODAY = { month: 10, date: 25 };
const MONTH_FACTOR = [1, 0.8, 1.05];

export type Purchase = { amount: number; shares: string; from: { label: string; amount: number } };

export type Day = {
  /** Position in DAYS. */
  index: number;
  month: number;
  date: number;
  /** "tuesday, november 24" and "november 24". */
  label: string;
  short: string;
  /** Where it sits on its month's page: Monday is column 0. */
  row: number;
  col: number;
  future: boolean;
  /** Minutes wasted; null when nothing was tracked. */
  minutes: number | null;
  apps: { name: string; minutes: number }[];
  /** Minutes over the daily limit, or the whole day once the week is blown. */
  over: number;
  overWeek: boolean;
  charge: number;
  purchases: Purchase[];
  invested: number;
};

export type Month = {
  index: number;
  title: string;
  days: Day[];
  /** Day index for each cell of the grid (row * 7 + col), or -1. */
  cells: number[];
  minutes: number;
  over: number;
  charged: number;
  invested: number;
};

function rnd(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** A few days pinned to what the reference shows (tiktok, x, instagram, the rest); the others are generated. */
const PINNED: Record<string, number[]> = {
  '10-24': [25, 39, 5, 1],
  '10-23': [237, 62, 12, 2],
  '10-22': [236, 69, 18, 5],
  '8-10': [262, 121, 40, 4],
  '8-5': [201, 96, 41, 3],
  '8-12': [188, 104, 27, 3],
  '8-13': [240, 99, 41, 3],
};

function build() {
  const days: Day[] = [];
  const months: Month[] = [];

  [8, 9, 10].forEach((month, mi) => {
    const count = new Date(2026, month + 1, 0).getDate();
    const first = (new Date(2026, month, 1).getDay() + 6) % 7;
    const monthDays: Day[] = [];
    for (let date = 1; date <= count; date++) {
      const index = days.length;
      const cell = first + date - 1;
      const weekday = new Date(2026, month, date).getDay();
      const future = month > TODAY.month || (month === TODAY.month && date >= TODAY.date);
      const pinned = PINNED[`${month}-${date}`];
      let minutes: number | null = null;
      let apps: Day['apps'] = [];
      if (!future) {
        if (pinned) {
          apps = [
            { name: 'tiktok', minutes: pinned[0] },
            { name: 'x', minutes: pinned[1] },
            { name: 'instagram', minutes: pinned[2] },
          ].sort((a, b) => b.minutes - a.minutes);
          minutes = pinned[0] + pinned[1] + pinned[2] + pinned[3];
        } else if (rnd(index, 1) > 0.17) {
          // Around four hours on a typical day; October was the good month.
          const total = Math.round((105 + 330 * rnd(index, 2)) * MONTH_FACTOR[mi]);
          const a = 0.45 + 0.3 * rnd(index, 3);
          const b = (1 - a) * (0.55 + 0.3 * rnd(index, 4));
          const parts = [Math.round(total * a), Math.round(total * b)];
          parts.push(Math.max(1, total - parts[0] - parts[1] - 2));
          apps = parts
            .map((m, k) => ({ name: APPS[(k + index) % 3], minutes: m }))
            .sort((x, y) => y.minutes - x.minutes);
          minutes = total;
        }
      }
      const name = MONTH_NAMES[month];
      const day: Day = {
        index,
        month: mi,
        date,
        label: `${WEEKDAYS[weekday]}, ${name} ${date}`,
        short: `${name} ${date}`,
        row: Math.floor(cell / 7),
        col: cell % 7,
        future,
        minutes,
        apps,
        over: 0,
        overWeek: false,
        charge: 0,
        purchases: [],
        invested: 0,
      };
      days.push(day);
      monthDays.push(day);
    }
    months.push({
      index: mi,
      title: `${MONTH_NAMES[month]} 2026`,
      days: monthDays,
      cells: [],
      minutes: 0,
      over: 0,
      charged: 0,
      invested: 0,
    });
  });

  // Limits: a day is over past the daily limit; once a week (Monday to Sunday)
  // passes its own limit, everything after counts in full and costs nothing more.
  let week = 0;
  days.forEach((day) => {
    if (day.col === 0) week = 0;
    if (day.minutes === null) return;
    const before = week;
    week += day.minutes;
    if (before >= WEEKLY_LIMIT) {
      day.overWeek = true;
      day.over = day.minutes;
    } else {
      day.over = Math.max(0, day.minutes - DAILY_LIMIT);
      day.charge = day.over > 0 ? DAY_CAP : Math.min(DAY_CAP, Math.round(day.minutes * RATE * 100) / 100);
    }
  });

  // What gets charged is invested on a later weekday, sometimes a few days' worth at once.
  let waiting: { label: string; amount: number }[] = [];
  days.forEach((day) => {
    if (day.future) return;
    const weekend = day.col >= 5;
    if (!weekend && waiting.length > 0 && rnd(day.index, 9) > 0.42) {
      day.purchases = waiting.map((w, k) => ({
        amount: w.amount,
        shares: (w.amount / (SHARE_PRICE + 40 * rnd(day.index + k, 10))).toFixed(9),
        from: w,
      }));
      day.invested = waiting.reduce((sum, w) => sum + w.amount, 0);
      waiting = [];
    }
    if (day.charge >= 8) waiting.push({ label: day.short, amount: Math.round(day.charge) });
  });

  months.forEach((m) => {
    m.cells = Array.from({ length: 42 }, () => -1);
    m.days.forEach((d) => {
      m.cells[d.row * 7 + d.col] = d.index;
      m.minutes += d.minutes ?? 0;
      m.over += d.over;
      m.charged += d.charge;
      m.invested += d.invested;
    });
  });

  return { days, months };
}

export const { days: DAYS, months: MONTHS } = build();
/** The newest day there is anything to say about. */
export const LAST_DAY = DAYS.filter((d) => !d.future).length - 1;
export const MAX_INVESTED = Math.max(...DAYS.map((d) => d.invested));

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function dollars(n: number) {
  return `$${n.toFixed(2)}`;
}
