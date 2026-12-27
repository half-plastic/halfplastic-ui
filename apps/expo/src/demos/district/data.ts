import type { ImageSource } from 'expo-image';

import { tmdb } from './movies.generated';

export type CastMember = { name: string; role: string; photo: ImageSource };

export type Movie = {
  id: string;
  title: string;
  overview: string;
  tagline: string | null;
  /** null until it is known. */
  runtime: string | null;
  year: number;
  /** null while there is none. */
  rating: number | null;
  votes: number;
  genres: readonly string[];
  director: string;
  language: string;
  /** Other languages it plays in. */
  dubs: string[];
  certificate: 'U' | 'UA' | 'A';
  /** "537k+" style count of people hyped for it. */
  hype: number;
  /** null = in cinemas now; otherwise the (re-)release date label. */
  releasing: string | null;
  youtube: string;
  poster: ImageSource;
  backdrop: ImageSource;
  trailer: number;
  cast: CastMember[];
  /** Spotlight chips. */
  tags: string[];
};

/** What the scrape can't tell us: hype, dubs, certificates, re-releases. */
const extra: Record<string, Pick<Movie, 'dubs' | 'certificate' | 'hype' | 'releasing' | 'tags'>> = {
  'dune-3': { dubs: ['Hindi', 'Tamil', 'Telugu'], certificate: 'UA', hype: 537, releasing: null, tags: ['Filmed for IMAX', 'Sci-fi Epic'] },
  oppenheimer: { dubs: ['Hindi'], certificate: 'UA', hype: 482, releasing: null, tags: ['Shot on IMAX film', 'Biopic'] },
  'beyond-the-spider-verse': { dubs: ['Hindi', 'Tamil', 'Telugu', 'Bengali', 'Malayalam'], certificate: 'U', hype: 391, releasing: null, tags: ['Animated', 'Multiverse'] },
  interstellar: { dubs: ['Hindi'], certificate: 'UA', hype: 612, releasing: '5th Dec 2026', tags: ['IMAX re-release', 'Space Odyssey'] },
  jawan: { dubs: ['Tamil', 'Telugu'], certificate: 'UA', hype: 510, releasing: null, tags: ['Mass Entertainer', 'Action'] },
  'top-gun': { dubs: ['Hindi', 'Tamil'], certificate: 'UA', hype: 268, releasing: null, tags: ['IMAX', 'Aerial Action'] },
  'the-batman': { dubs: ['Hindi'], certificate: 'UA', hype: 344, releasing: null, tags: ['Noir', 'Detective'] },
  'stree-2': { dubs: [], certificate: 'UA', hype: 455, releasing: null, tags: ['Horror Comedy', 'Blockbuster'] },
  barbie: { dubs: ['Hindi'], certificate: 'UA', hype: 233, releasing: null, tags: ['Comedy', 'Fantasy'] },
  'avatar-2': { dubs: ['Hindi', 'Tamil', 'Telugu'], certificate: 'UA', hype: 401, releasing: '19th Dec 2026', tags: ['3D re-release', 'Underwater Epic'] },
  dangal: { dubs: ['Tamil', 'Telugu'], certificate: 'U', hype: 298, releasing: null, tags: ['Sports Drama', 'True Story'] },
};

export const movies: Movie[] = tmdb.map((m) => ({
  ...m,
  genres: m.genres,
  cast: [...m.cast],
  ...extra[m.id],
}));

export const spotlight = ['dune-3', 'interstellar', 'beyond-the-spider-verse', 'oppenheimer', 'jawan'].map(
  (id) => movies.find((m) => m.id === id)!,
);

export const hypeLabel = (k: number) => `${k}k+`;

/** "UA | English +3 more" */
export function langLine(m: Movie, max = 1) {
  const extraCount = m.dubs.length;
  return extraCount > 0 && max > 0 ? `${m.language} +${extraCount} more` : m.language;
}

/** Small emoji badge per genre for the chips under the synopsis. */
export const genreEmoji: Record<string, string> = {
  Action: '💥',
  Adventure: '🧭',
  Animation: '🎨',
  Comedy: '😂',
  Crime: '🕵️',
  Drama: '🎭',
  Family: '👨‍👩‍👧',
  Fantasy: '🦄',
  History: '📜',
  Horror: '👻',
  Mystery: '🔎',
  'Science Fiction': '🚀',
  Thriller: '🔪',
  War: '🎖️',
};

// ---------------------------------------------------------------- theatres

export type Show = { time: string; price: number; format: string; filling: 'fast' | 'ok' };

export type Theatre = {
  id: string;
  name: string;
  area: string;
  km: number;
  rating: number;
  cancellable: boolean;
  /** Logo plate: short wordmark + colours (made-up chains). */
  logo: { text: string; bg: string; fg: string };
  shows: Show[];
};

const FORMATS = ['LASER 2D', 'DOLBY ATMOS', 'IMAX 2D', 'RECLINER 2D', '4DX 3D'];
const TIMES = ['09:20 AM', '10:15 AM', '12:45 PM', '01:40 PM', '03:30 PM', '05:05 PM', '06:50 PM', '08:30 PM', '10:10 PM', '11:55 PM'];

/** Small deterministic PRNG so every movie/date gets stable seat maps. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

export function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const BASE: Omit<Theatre, 'shows'>[] = [
  { id: 'lumen-one', name: 'Lumen One', area: 'Chamchampuri, Mithaigarh', km: 3.4, rating: 4.5, cancellable: true, logo: { text: 'LUMEN', bg: '#141414', fg: '#E8C25A' } },
  { id: 'orbit-tandem', name: 'Orbit Tandem City Centre', area: 'Rabrigarh', km: 16.5, rating: 4.2, cancellable: false, logo: { text: 'orbit', bg: '#FFFFFF', fg: '#1F3B8C' } },
  { id: 'lumen-lantern', name: 'Lumen Lantern', area: 'Imarti Nagar, Mithaigarh', km: 8.2, rating: 4.5, cancellable: true, logo: { text: 'LUMEN', bg: '#141414', fg: '#E8C25A' } },
  { id: 'reelhouse-kite', name: 'Reelhouse Kite Arcade', area: 'Peda Bagh, Mithaigarh', km: 10.7, rating: 4.4, cancellable: true, logo: { text: 'reel', bg: '#D7263D', fg: '#FFFFFF' } },
  { id: 'orbit-marble', name: 'Orbit Marble Hall High Street', area: 'Malpua Vihar', km: 13.9, rating: 4.1, cancellable: false, logo: { text: 'orbit', bg: '#FFFFFF', fg: '#1F3B8C' } },
  { id: 'starlite-parasol', name: 'Starlite Parasol', area: 'Barfi Kunj, Mithaigarh', km: 5.8, rating: 4.3, cancellable: true, logo: { text: '★', bg: '#2A1F5C', fg: '#FFD34D' } },
];

export function theatresFor(movie: Movie, day: number): Theatre[] {
  const r = rng(hash(`${movie.id}:${day}`));
  return BASE.map((t) => {
    const n = 2 + Math.floor(r() * 5);
    const start = Math.floor(r() * (TIMES.length - n));
    const format = FORMATS[Math.floor(r() * FORMATS.length)];
    const price = 380 + Math.floor(r() * 8) * 30;
    return {
      ...t,
      shows: TIMES.slice(start, start + n).map((time, i) => ({
        time,
        price: price + (i > 1 ? 30 : 0),
        format,
        filling: (r() < 0.3 ? 'fast' : 'ok') as Show['filling'],
      })),
    };
  }).sort((a, b) => a.km - b.km);
}

export function days(count = 7) {
  const out: { day: number; date: string; weekday: string; month: string }[] = [];
  const start = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    out.push({
      day: i,
      date: String(d.getDate()),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return out;
}

// ---------------------------------------------------------------- seats

export type SeatState = 'available' | 'occupied' | 'gap';
export type SeatRow = { label: string; seats: { n: number; state: SeatState }[] };
export type Section = { name: string; price: number; rows: SeatRow[] };

/** Left block, aisle, right block — numbered straight across. */
export const COLS_LEFT = 11;
export const COLS_RIGHT = 14;

export function seatMap(key: string, basePrice: number): Section[] {
  const r = rng(hash(key));
  const row = (label: string, density: number): SeatRow => {
    const seats: SeatRow['seats'] = [];
    // Bookings come in little clumps, so occupy runs rather than single seats.
    let run = 0;
    for (let n = 1; n <= COLS_LEFT + COLS_RIGHT; n++) {
      if (run <= 0 && r() < density) run = 1 + Math.floor(r() * 5);
      seats.push({ n, state: run-- > 0 ? 'occupied' : 'available' });
    }
    return { label, seats };
  };
  return [
    { name: 'PRIME', price: basePrice + 130, rows: ['O', 'N', 'M', 'L', 'K', 'J'].map((l) => row(l, 0.42)) },
    { name: 'CLASSIC', price: basePrice, rows: ['H', 'G', 'F', 'E', 'D', 'C', 'B', 'A'].map((l, i) => row(l, 0.2 + i * 0.06)) },
  ];
}
