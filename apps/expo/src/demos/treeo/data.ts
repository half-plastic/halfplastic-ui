import type { ImageSource } from 'expo-image';

export type Playlist = {
  id: string;
  title: string;
  note: string;
  photo: ImageSource;
  /** What the photo runs into behind the words. */
  shade: string;
  daily?: boolean;
  done: number;
};

const photo = {
  daily: require('@/assets/treeo/daily.webp'),
  food: require('@/assets/treeo/food.webp'),
  panda: require('@/assets/treeo/panda.webp'),
  home: require('@/assets/treeo/home.webp'),
  cinema: require('@/assets/treeo/cinema.webp'),
  hills: require('@/assets/treeo/hills.webp'),
  tv: require('@/assets/treeo/tv.webp'),
  snow: require('@/assets/treeo/snow.webp'),
};

export const playlists: Playlist[] = [
  { id: 'daily', title: 'Daily Playlist', note: 'EXPIRES IN 90 MINUTES', photo: photo.daily, shade: '34,48,56', daily: true, done: 0 },
  { id: 'food', title: 'Comfort Food\nRun', note: '#FOOD TREEOS FOR YOU', photo: photo.food, shade: '92,44,8', done: 0 },
  { id: 'animals', title: 'Too Cute To\nIgnore', note: '#ANIMALS TREEOS FOR YOU', photo: photo.panda, shade: '66,48,40', done: 0 },
  { id: 'home', title: 'Pick Your Style', note: '#HOME TREEOS FOR YOU', photo: photo.home, shade: '88,64,34', done: 0 },
  { id: 'movies', title: 'Blockbuster\nEnergy', note: '#MOVIES TREEOS FOR YOU', photo: photo.cinema, shade: '74,20,14', done: 0 },
  { id: 'travel', title: 'Places Worth\nSeeing', note: '#TRAVEL TREEOS FOR YOU', photo: photo.hills, shade: '20,38,48', done: 0 },
  { id: 'tv', title: 'Peak\nTelevision', note: '#TV TREEOS FOR YOU', photo: photo.tv, shade: '44,48,62', done: 0 },
];

const vacation: Playlist = { id: 'vacation', title: 'Vacation Mode', note: '#TRAVEL TREEOS FOR YOU', photo: photo.snow, shade: '26,34,62', done: 10 };
const finished = (id: string): Playlist => ({ ...playlists.find((p) => p.id === id)!, done: 10 });

export type Player = {
  name: string;
  handle: string;
  bio: string;
  face: ImageSource;
  streak: number;
  points: number;
  votes: number;
  treeos: number;
  /** How well your votes agree, 0 (enemy) to 1 (friend). */
  match: number;
  shared: number;
  completed: Playlist[];
};

/** Everybody here is made up. */
export const me: Player = {
  name: 'Ansel Ruiter',
  handle: 'anselr',
  bio: 'New here, voting on everything',
  face: require('@/assets/treeo/face-me.webp'),
  streak: 0,
  points: 12,
  votes: 3,
  treeos: 0,
  match: 0.94,
  shared: 3,
  completed: [vacation],
};

export const players: Player[] = [
  { name: 'marlowe', handle: 'marlowe', bio: 'Votes before coffee, regrets later', face: require('@/assets/treeo/face-marlowe.webp'), streak: 41, points: 2904, votes: 812, treeos: 37, match: 0.94, shared: 52, completed: [finished('food'), vacation] },
  { name: 'Mr. Pelican', handle: 'mrpelican', bio: 'Fish, mostly. Strong opinions on piers', face: require('@/assets/treeo/face-pelican.webp'), streak: 28, points: 2110, votes: 640, treeos: 12, match: 0.243, shared: 31, completed: [finished('travel'), finished('food')] },
  { name: 'KT', handle: 'katetrow', bio: 'Film nights, long walks, short replies', face: require('@/assets/treeo/face-kt.webp'), streak: 19, points: 1733, votes: 498, treeos: 21, match: 0.5, shared: 18, completed: [finished('movies'), finished('tv')] },
  { name: 'River Goose', handle: 'rivergoose', bio: 'Will chase you for a crumb', face: require('@/assets/treeo/face-river.webp'), streak: 11, points: 690, votes: 204, treeos: 3, match: 0.06, shared: 9, completed: [finished('animals'), vacation] },
  { name: 'Tove Lindqvist', handle: 'tovelind', bio: 'Boat builder, baker, terrible at cards', face: require('@/assets/treeo/face-tove.webp'), streak: 6, points: 378, votes: 61, treeos: 0, match: 0.757, shared: 4, completed: [vacation, finished('home')] },
  { name: 'Hill Goose', handle: 'hillgoose', bio: 'Not related to River Goose', face: require('@/assets/treeo/face-hill.webp'), streak: 6, points: 352, votes: 58, treeos: 2, match: 0.243, shared: 6, completed: [finished('travel')] },
  { name: 'City Kitten', handle: 'citykitten', bio: 'Sleeps through most of the polls', face: require('@/assets/treeo/face-kitten.webp'), streak: 5, points: 317, votes: 49, treeos: 1, match: 0.94, shared: 7, completed: [finished('animals'), finished('home')] },
  { name: 'Breezy Boy', handle: 'breezyboy', bio: 'Skates, sneakers, sandwiches', face: require('@/assets/treeo/face-breezy.webp'), streak: 4, points: 280, votes: 44, treeos: 5, match: 0.757, shared: 5, completed: [finished('food')] },
  { name: 'Petra', handle: 'petra.w', bio: 'Here for the playlists about houses', face: require('@/assets/treeo/face-petra.webp'), streak: 4, points: 251, votes: 40, treeos: 0, match: 0.5, shared: 2, completed: [finished('home'), vacation] },
];

export const PAGE = 3;

/** One vote sticker: which corner of the panel it lands in, and which way it leans. */
export type Sticker = { word: Word; by: string; corner: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' };
export type Word = 'YES' | 'NO' | 'FACTS' | 'haha';

/** They land in this order, the second over the first. */
export const reactions: [Sticker, Sticker][] = [
  [
    { word: 'YES', by: 'Nils', corner: 'topLeft' },
    { word: 'haha', by: 'Nils', corner: 'bottomRight' },
  ],
  [
    { word: 'NO', by: 'Mr. Pelican', corner: 'bottomLeft' },
    { word: 'haha', by: 'Mr. Pelican', corner: 'topRight' },
  ],
  [
    { word: 'FACTS', by: 'Nils', corner: 'topLeft' },
    { word: 'haha', by: 'Nils', corner: 'bottomRight' },
  ],
];

/** The letters don't stand on one line: how far each is moved down and how far it leans, in points and degrees. */
export const letters: Record<Word, { char: string; dy: number; lean: number; size: number }[]> = {
  YES: [
    { char: 'Y', dy: 2, lean: -12, size: 27 },
    { char: 'E', dy: -1.5, lean: 2, size: 25 },
    { char: 'S', dy: 1, lean: 6, size: 28 },
  ],
  NO: [
    { char: 'N', dy: 1.5, lean: -7, size: 27 },
    { char: 'O', dy: -1, lean: 5, size: 27 },
  ],
  FACTS: [
    { char: 'F', dy: 1.5, lean: -8, size: 25 },
    { char: 'A', dy: 1.5, lean: -3, size: 25 },
    { char: 'C', dy: -1, lean: 2, size: 25 },
    { char: 'T', dy: -1, lean: 4, size: 25 },
    { char: 'S', dy: 1, lean: 8, size: 25 },
  ],
  haha: [
    { char: 'h', dy: -3, lean: -2, size: 25 },
    { char: 'a', dy: -3, lean: 2, size: 25 },
    { char: 'h', dy: 2.5, lean: -2, size: 25 },
    { char: 'a', dy: 2.5, lean: 2, size: 25 },
  ],
};
