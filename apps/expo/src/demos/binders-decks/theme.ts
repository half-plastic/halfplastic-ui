import type { Ink, Rarity } from './data';

/** Mooligan palette: near-black, lit by the card on screen. */
export const bd = {
  bg: '#0D0C0F',
  text: '#FFFFFF',
  textDim: 'rgba(255,255,255,0.6)',
  textFaint: 'rgba(255,255,255,0.4)',
  hairline: 'rgba(255,255,255,0.085)',
  legal: '#2FA65A',
  // the gallery's flat surfaces
  page: '#101011',
  panel: '#1C1C1E',
  label: '#8E8E93',
} as const;

/** The little diamond next to each rarity. */
export const RARITY_DOT: Record<Rarity, string> = {
  Common: '#F2F2F4',
  Uncommon: '#7F9BB0',
  Rare: '#B08D4C',
  'Super Rare': '#C9D2DE',
  Legendary: '#F0B429',
  Enchanted: '#F5761A',
};

export const INK_COLOR: Record<Ink, string> = {
  Amber: '#F2B01E',
  Amethyst: '#8C4C9E',
  Emerald: '#2E9B4B',
  Ruby: '#D9243C',
  Sapphire: '#1E93CF',
  Steel: '#9AA5B1',
};

type RarityLook = {
  /** The set chip's tinted glass: its bright rim, then its deep centre. */
  chip: [string, string];
  chipText: string;
  /** How much foil the card gets: glitter everywhere vs only in the shadows. */
  foil: number;
  /** Rainbow sheen on top of the glitter (Enchanted cards). */
  rainbow: number;
};

export const RARITY: Record<Rarity, RarityLook> = {
  Common: { chip: ['#8D9099', '#3A3B41'], chipText: '#F2F2F4', foil: 0.3, rainbow: 0 },
  Uncommon: { chip: ['#E6EAF0', '#8C93A1'], chipText: '#17181B', foil: 0.42, rainbow: 0 },
  Rare: { chip: ['#F2B27C', '#A2552A'], chipText: '#FFFFFF', foil: 0.55, rainbow: 0.12 },
  'Super Rare': { chip: ['#D6E2F2', '#6C82A6'], chipText: '#0F1420', foil: 0.7, rainbow: 0.25 },
  Legendary: { chip: ['#FFE18C', '#C88310'], chipText: '#2A1A00', foil: 0.85, rainbow: 0.4 },
  Enchanted: { chip: ['#FFB56E', '#DE4F1D'], chipText: '#FFFFFF', foil: 1, rainbow: 1 },
};

/** '#RRGGBB' with an alpha, as an rgba() string. */
export function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Card art is 1024×1428. */
export const CARD_ASPECT = 1428 / 1024;
/** Corner radius of a real card, as a fraction of its width. */
export const CARD_RADIUS = 0.046;
