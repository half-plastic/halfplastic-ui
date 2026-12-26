import type { ImageSource } from 'expo-image';

export const SONG = {
  title: 'Dust on My Shoes',
  artist: 'Benno Quill',
  album: 'S.T.O.O.P.',
  seconds: 164,
  cover: require('@/assets/spotify/cover.webp') as ImageSource,
};

/** Each line and the second it is sung. */
export const LYRICS: [number, string][] = [
  [0, 'Four flights down and the radio on'],
  [22, 'Half the block says it plays too long'],
  [44, 'Bread in a bag and a ball on the wall'],
  [66, 'Nobody here got a train to call'],
  [88, 'Dust on my shoes, I like it that way'],
  [112, 'Bench is still warm when I walk away'],
  [138, 'Dust on my shoes, I like it that way'],
];

export type Playlist = {
  id: string;
  name: string;
  /** Left out for your own. */
  by?: string;
  songs: number;
  episodes?: number;
  /** Your own downloaded lists count tracks, the others songs, as in the app. */
  downloaded?: boolean;
  cover: ImageSource;
};

export const LIKED = 'liked';

/** In the order you last used them. */
export const playlists: Playlist[] = [
  { id: 'mic', name: '🎤', songs: 372, downloaded: true, cover: require('@/assets/spotify/list-mic.webp') },
  { id: 'plug', name: '🔌', songs: 206, downloaded: true, cover: require('@/assets/spotify/list-plug.webp') },
  { id: 'corner', name: 'Corner table', songs: 78, cover: require('@/assets/spotify/list-corner.webp') },
  { id: 'kitchen', name: 'Kitchen Floor', by: 'Odalys Brandt', songs: 71, cover: require('@/assets/spotify/list-kitchen.webp') },
  { id: 'lisbon', name: 'Lisbon Wedding', songs: 18, cover: require('@/assets/spotify/list-lisbon.webp') },
  { id: 'teo', name: 'Teo has a day off', by: 'runevask', songs: 63, cover: require('@/assets/spotify/list-teo.webp') },
  { id: 'barn', name: 'Barn Dance', by: 'Marlon Ekdahl Ruiz', songs: 128, cover: require('@/assets/spotify/list-barn.webp') },
  { id: 'legends', name: 'Losers to Legends', by: 'Odalys Brandt', songs: 47, cover: require('@/assets/spotify/list-legends.webp') },
  { id: 'nadia', name: 'Nadia Sorrel Fan Club', by: 'runevask', songs: 52, cover: require('@/assets/spotify/list-nadia.webp') },
  { id: 'moon', name: '🌙', songs: 41, cover: require('@/assets/spotify/list-moon.webp') },
  { id: 'portugal', name: '🇵🇹', songs: 27, cover: require('@/assets/spotify/list-portugal.webp') },
  { id: 'pepper', name: '🌶️', songs: 318, episodes: 6, cover: require('@/assets/spotify/list-pepper.webp') },
  { id: 'disco', name: '🪩', songs: 224, cover: require('@/assets/spotify/list-disco.webp') },
];

/** "by runevask • 63 songs", counting this song if it is in there. */
export function describe(p: Playlist, has: boolean) {
  const n = p.songs + (has ? 1 : 0);
  const count = `${n} ${p.downloaded ? 'track' : 'song'}${n === 1 ? '' : 's'}`;
  return `${p.by ? `by ${p.by} • ` : ''}${count}${p.episodes ? `, ${p.episodes} episodes` : ''}`;
}
