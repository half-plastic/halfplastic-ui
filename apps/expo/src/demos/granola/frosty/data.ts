import type { ImageSource } from 'expo-image';

import { colors } from './theme';

/** Whose app this is. Everybody and everything here is made up. */
export const ME = { first: 'Nico', name: 'Nico Castellane', photo: require('@/assets/granola-frosty/me.webp') as ImageSource };

export type Meeting = {
  id: string;
  date: string;
  title: string;
  time: string;
  people: number;
  /** A photo, or a letter on a coloured tile. */
  tile: { photo: ImageSource } | { letter: string; color: string };
};

const half = (other: string) => `30 min meeting between ${ME.name} and ${other}`;

export const MEETINGS: Meeting[] = [
  { id: 'mara', date: 'Thu 27 Aug', title: 'Mara / Nico 1:1', time: '2:30 PM', people: 2, tile: { photo: require('@/assets/granola-frosty/face-mara.webp') } },
  { id: 'sunniva', date: 'Mon 24 Aug', title: half('Sunniva Dahl'), time: '9:00 AM', people: 2, tile: { letter: 'S', color: colors.lavender } },
  { id: 'kwame', date: 'Tue 18 Aug', title: 'Nico / Kwame sync', time: '11:00 AM', people: 2, tile: { photo: require('@/assets/granola-frosty/face-kwame.webp') } },
  { id: 'priya', date: 'Mon 17 Aug', title: half('Priya Venn'), time: '4:30 PM', people: 2, tile: { letter: 'P', color: colors.sky } },
  { id: 'ned', date: 'Wed 12 Aug', title: half('Ned Fairlow'), time: '10:30 AM', people: 2, tile: { photo: require('@/assets/granola-frosty/face-ned.webp') } },
  { id: 'alan', date: 'Tue 11 Aug', title: half('Alan Brisk'), time: '12:00 PM', people: 2, tile: { photo: require('@/assets/granola-frosty/face-alan.webp') } },
  { id: 'anouk', date: 'Thu 6 Aug', title: 'Nico <> Anouk', time: '10:00 AM', people: 2, tile: { letter: 'A', color: colors.sky } },
  { id: 'luis', date: 'Wed 5 Aug', title: 'Luis / Nico onboarding', time: '3:00 PM', people: 2, tile: { photo: require('@/assets/granola-frosty/face-luis.webp') } },
  { id: 'crit', date: 'Mon 3 Aug', title: 'Design crit', time: '11:30 AM', people: 6, tile: { letter: 'D', color: colors.clay } },
  { id: 'emil', date: 'Thu 30 Jul', title: half('Emil Sorby'), time: '1:00 PM', people: 2, tile: { photo: require('@/assets/granola-frosty/face-emil.webp') } },
  { id: 'weekly', date: 'Tue 28 Jul', title: 'Weekly planning', time: '9:30 AM', people: 8, tile: { letter: 'W', color: colors.lavender } },
];

export const SUGGESTIONS = [
  'Who have I promised to follow up with?',
  'What needs my attention first?',
  'Catch me up on what’s important',
  'What are the top customer issues?',
];

export type Turn = { from: 'me' | 'granola'; text: string; /** From an earlier chat: it is simply there. */ old?: boolean };
export type Chat = { id: string; title: string; last: string; when: string; older?: boolean; turns: Turn[] };

const FOLLOW_UPS =
  'Most explicit follow-ups: send Kwame the pricing notes by Friday, introduce Sunniva to the research team, and get Priya a date for the pilot. Alan is also waiting on the signed quote.';
const SCAN = 'I’ll scan your recent meeting notes for follow-ups. Three are still open: Kwame, Sunniva and Priya. Alan’s was closed on Tuesday.';
const SEARCH = 'Kwame wanted advanced search to feel like asking a colleague: names first, then dates, then the words themselves. You agreed to share a sketch.';

export const CHATS: Chat[] = [
  { id: 'a', title: 'Untitled thread', last: FOLLOW_UPS, when: '4m', turns: [{ from: 'me', text: SUGGESTIONS[0] }, { from: 'granola', text: FOLLOW_UPS }] },
  { id: 'b', title: 'New chat', last: SCAN, when: '5m', turns: [{ from: 'me', text: 'Any follow-ups I missed?' }, { from: 'granola', text: SCAN }] },
  { id: 'c', title: 'New chat', last: SCAN, when: '5m', turns: [{ from: 'me', text: 'Check for loose ends' }, { from: 'granola', text: SCAN }] },
  { id: 'd', title: 'Kwame advanced search requirements', last: SEARCH, when: 'Aug 18', older: true, turns: [{ from: 'me', text: 'What did Kwame want from search?' }, { from: 'granola', text: SEARCH }] },
];

/** One short made-up answer for whatever was asked. */
export function answerTo(question: string) {
  const q = question.toLowerCase();
  if (q.includes('follow') || q.includes('promis')) return FOLLOW_UPS;
  if (q.includes('attention') || q.includes('first')) return 'Priya’s pilot date. She has asked twice since 17 August and her team can’t book the room without it. After that, the quote Alan is waiting to sign.';
  if (q.includes('customer') || q.includes('issue')) return 'Three came up more than once: exports that drop attachments, slow search on long notes, and invites landing in spam. Ned mentioned all three.';
  if (q.includes('important') || q.includes('catch')) return 'The pilot with Priya is agreed in principle and only needs a date. Ned’s renewal is on track. Design crit moved the new onboarding to September.';
  if (q.includes('meet') || q.includes('who')) return 'You met Sunniva on Monday, Kwame on 18 August and Priya the day before that. Ned and Alan were the week earlier.';
  return 'I couldn’t find that in your notes. The closest is Tuesday’s sync with Kwame, where you talked about search and the pricing page.';
}
