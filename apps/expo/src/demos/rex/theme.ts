import { createContext, use } from 'react';
import { Platform } from 'react-native';

export type Scheme = 'dark' | 'light';

/** Colours a program can print in. */
export type Ink = 'fg' | 'dim' | 'num' | 'green' | 'blue' | 'path' | 'pink' | 'red' | 'amber' | 'violet' | 'rule';

export type Palette = {
  scheme: Scheme;
  /** The list of machines. */
  home: string;
  card: string;
  cardPressed: string;
  line: string;
  text: string;
  soft: string;
  /** A tab's folder, after its name. */
  path: string;
  faint: string;
  warn: string;
  /** The terminal's own background, and what it prints with. */
  term: string;
  ink: Record<Ink, string>;
  bar: string;
  barInk: string;
  accent: string;
  /** The minimap: its frame, its edge and a pane you are not on. */
  map: string;
  mapEdge: string;
  mapPane: string;
  /** The current pane's place in the strip of chips. */
  chip: string;
  /** Flat stand-in for glass where there is none. */
  glass: string;
};

/** Both read off the recordings. */
export const palettes: Record<Scheme, Palette> = {
  dark: {
    scheme: 'dark',
    home: '#090909',
    card: '#181818',
    cardPressed: '#2B2B2B',
    line: '#303030',
    text: '#EDEDED',
    soft: '#767676',
    path: '#767676',
    faint: '#5C5C5C',
    warn: '#F0B13C',
    term: '#0C0C0C',
    ink: {
      fg: '#EAEAEA',
      dim: '#7C7C7C',
      num: '#6A6A6A',
      green: '#8CCB7A',
      blue: '#6FA3EC',
      path: '#4BB4F2',
      pink: '#FF5CB8',
      red: '#FF4B4B',
      amber: '#E3B341',
      violet: '#B79BF2',
      rule: '#4A4A4A',
    },
    bar: '#4A4F56',
    barInk: '#EAEAEA',
    accent: '#FF0000',
    map: 'rgba(36,36,36,0.94)',
    mapEdge: '#3A3A3A',
    mapPane: '#4A4F56',
    chip: '#3C3C3C',
    glass: '#252525',
  },
  light: {
    scheme: 'light',
    home: '#E6E8EC',
    card: '#F7F7FA',
    cardPressed: '#D3D5DA',
    line: '#E3E4E8',
    text: '#1D2024',
    soft: '#6C6E73',
    path: '#94969B',
    faint: '#9A9CA1',
    warn: '#D98A00',
    term: '#FFFFFF',
    ink: {
      fg: '#1D2024',
      dim: '#77797E',
      num: '#55575C',
      green: '#005C0F',
      blue: '#0057E0',
      path: '#37789F',
      pink: '#F04FAE',
      red: '#D3001E',
      amber: '#8A5A00',
      violet: '#6B4FB3',
      rule: '#A6A8AD',
    },
    bar: '#5D6673',
    barInk: '#FFFFFF',
    accent: '#0055FF',
    map: 'rgba(250,250,250,0.94)',
    mapEdge: '#DEDFE3',
    mapPane: '#BFC0C3',
    chip: '#D9DADD',
    glass: '#FBFBFC',
  },
};

type Look = { palette: Palette; setScheme: (scheme: Scheme) => void };
export const LookContext = createContext<Look>({ palette: palettes.dark, setScheme: () => {} });
export const useLook = () => use(LookContext);
export const usePalette = () => use(LookContext).palette;

/** One terminal cell. Menlo at 13 is 7.83 wide; the app rounds that down to 23 pixels. */
export const CELL = { w: 23 / 3, h: 15 } as const;
export const mono = {
  fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  fontSize: 13,
  lineHeight: CELL.h,
  letterSpacing: Platform.select({ ios: -0.16, default: -0.14 }),
} as const;

export const metrics = {
  /** Header buttons, and how far the first line of text sits below the status bar. */
  round: 44,
  textTop: 67,
  /** From the bottom of the screen to the last line of text, and to the middle of the pane chips. */
  textBottom: 68,
  chips: 50,
  chipH: 23.4,
  /** The key bar over the keyboard: its height, and its middle's and the chips' distance from the keys. */
  keysH: 43,
  keysUp: 34,
  chipsUp: 80,
  /** The overview: outer margin, gap between thumbnails, and the strip under each for its title. */
  margin: 24,
  gap: 16,
  caption: 68.6,
  /** Thumbnail height and corner over its width. */
  ratio: 4 / 3,
  corner: 0.15,
} as const;

/** The zoom in and out of the overview, a swipe between panes or pages, and a page pushed over the list. */
export const ZOOM = { mass: 1, stiffness: 260, damping: 32.2 } as const;
export const SLIDE = { mass: 1, stiffness: 300, damping: 33 } as const;
export const PUSH = { mass: 1, stiffness: 330, damping: 36.3 } as const;
