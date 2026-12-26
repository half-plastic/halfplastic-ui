import type { ImageSource } from 'expo-image';

export interface Brewer {
  id: string;
  name: string;
  recipes: number;
  picture: ImageSource;
}

/** Real brewers; where each picture comes from is in `assets/kissaten/SOURCES.md`. The recipe counts are made up. */
export const BREWERS: Brewer[] = [
  { id: 'aeropress', name: 'AeroPress', recipes: 10, picture: require('@/assets/kissaten/aeropress.webp') },
  { id: 'april', name: 'April Brewer', recipes: 8, picture: require('@/assets/kissaten/april.webp') },
  { id: 'beandy', name: 'BEANDY Silk Dripper', recipes: 2, picture: require('@/assets/kissaten/beandy.webp') },
  { id: 'cafec-deep-27', name: 'CAFEC DEEP 27', recipes: 4, picture: require('@/assets/kissaten/cafec-deep-27.webp') },
  { id: 'cafec-flower', name: 'CAFEC Flower', recipes: 6, picture: require('@/assets/kissaten/cafec-flower.webp') },
  { id: 'chemex', name: 'Chemex', recipes: 12, picture: require('@/assets/kissaten/chemex.webp') },
  { id: 'clever', name: 'Clever Dripper', recipes: 7, picture: require('@/assets/kissaten/clever.webp') },
  { id: 'ct62', name: 'CT62', recipes: 3, picture: require('@/assets/kissaten/ct62.webp') },
  { id: 'fellow-aiden', name: 'Fellow Aiden', recipes: 9, picture: require('@/assets/kissaten/fellow-aiden.webp') },
  { id: 'fellow-stagg', name: 'Fellow Stagg', recipes: 5, picture: require('@/assets/kissaten/fellow-stagg.webp') },
  { id: 'fellow-stagg-xf', name: 'Fellow Stagg XF', recipes: 4, picture: require('@/assets/kissaten/fellow-stagg-xf.webp') },
  { id: 'flo', name: 'FLO Dripper', recipes: 3, picture: require('@/assets/kissaten/flo.webp') },
  { id: 'graycano', name: 'Graycano', recipes: 5, picture: require('@/assets/kissaten/graycano.webp') },
  { id: 'hario-mugen', name: 'Hario Mugen', recipes: 4, picture: require('@/assets/kissaten/hario-mugen.webp') },
  { id: 'hario-v60', name: 'Hario V60', recipes: 38, picture: require('@/assets/kissaten/hario-v60.webp') },
  { id: 'kalita-wave', name: 'Kalita Wave', recipes: 21, picture: require('@/assets/kissaten/kalita-wave.webp') },
  { id: 'kono', name: 'KONO Meimon', recipes: 6, picture: require('@/assets/kissaten/kono.webp') },
  { id: 'origami', name: 'ORIGAMI Dripper', recipes: 17, picture: require('@/assets/kissaten/origami.webp') },
];

/** The app opens on a letter from its maker. This one is ours, not theirs. */
export const LETTER = [
  'kissaten began with a cup we could never make twice. We wanted a quiet place for the beans, the brewers, and the notes we were always losing.',
  'Now there’s a seat for you, too.',
  'Scan a bag and the recipe is ready. Take each pour slowly, and write down the cups worth coming back to.',
  'We hope tomorrow’s cup tastes a little better than today’s.',
  'Enjoy',
].map((paragraph) => paragraph.split(' '));

/** The app's own default face, and a few more behind it. System emoji, as in the app. */
export const FACES = ['😋', '😌', '🤓', '🥸', '😴', '🤩'];
