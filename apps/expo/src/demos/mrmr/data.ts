import type { ImageSource } from 'expo-image';

import type { ColourId, ReactionKey } from './theme';

/**
 * Placeholder content until the real data lands. Everything the screens show
 * comes from here, so swapping it out is just replacing these arrays.
 */

export type Profile = {
  id: string;
  firstName: string;
  lastName?: string;
  /** No avatar: a tinted initial in their colour. */
  avatar?: ImageSource;
  colour?: ColourId;
  bio?: string;
};

export type Reaction = { key: ReactionKey; count: number; mine?: boolean };

export type Message = {
  id: string;
  author: string;
  text?: string;
  image?: ImageSource;
  /** ms since epoch */
  at: number;
  /** "Riya joined the community" style line. */
  system?: boolean;
  replyTo?: string;
  reactions?: Reaction[];
  deleted?: boolean;
};

export type Room = { id: string; name: string; unread?: number; messages: Message[] };

export type Role = 'ADMIN' | 'MODERATOR' | 'MEMBER';

export type Community = {
  id: string;
  name: string;
  image: ImageSource;
  about: string;
  location?: { locality?: string; city?: string };
  tags: string[];
  visibility: 'PUBLIC' | 'PRIVATE';
  role: Role;
  joinedAt: number;
  memberCount: number;
  members: { id: string; role: Role }[];
  rooms: Room[];
};

export type Dm = { id: string; with: string; unread?: number; messages: Message[] };

export const ME = 'me';

const MIN = 60_000;
const now = Date.now();
const ago = (minutes: number) => now - minutes * MIN;

export const people: Record<string, Profile> = Object.fromEntries(
  (
    [
      { id: ME, firstName: 'Noor', colour: 'hot pink', bio: 'building chat things' },
      { id: 'riya', firstName: 'Riya', lastName: 'Kapoor', colour: 'mint', bio: 'product @ a fintech, runs on cold brew' },
      { id: 'kabir', firstName: 'Kabir', lastName: 'Shah', colour: 'royal blue', bio: 'iOS dev, mechanical keyboards' },
      { id: 'ananya', firstName: 'Ananya', lastName: 'Rao', colour: 'yellow', bio: 'designer. type nerd.' },
      { id: 'arjun', firstName: 'Arjun', lastName: 'Mehta', colour: 'orange', bio: 'founder, ex-Flipkart' },
      { id: 'meera', firstName: 'Meera', lastName: 'Iyer', colour: 'violet', bio: 'reads too much, sleeps too little' },
      { id: 'dev', firstName: 'Dev', lastName: 'Malhotra', colour: 'brat green', bio: 'backend, rust, chai' },
      { id: 'sara', firstName: 'Sara', lastName: 'Khan', colour: 'baby blue', bio: 'community lead' },
      { id: 'ishaan', firstName: 'Ishaan', lastName: 'Gupta', colour: 'sage', bio: 'climbs rocks, writes go' },
      { id: 'tara', firstName: 'Tara', lastName: 'Bose', colour: 'pink', bio: 'illustrator' },
      { id: 'nikhil', firstName: 'Nikhil', lastName: 'Verma', colour: 'coffee', bio: 'angel investor, morning walker' },
      { id: 'zoya', firstName: 'Zoya', lastName: 'Ali', colour: 'cherry red', bio: 'ML research' },
    ] satisfies Profile[]
  ).map((p) => [p.id, p]),
);

let seq = 0;
type Line = [author: string, text: string, minutesAgo: number, extra?: Partial<Message>];
/** Messages oldest → newest. */
const thread = (lines: Line[]): Message[] =>
  lines.map(([author, text, m, extra]) => ({ id: `m${++seq}`, author, text, at: ago(m), ...extra }));

const img = {
  shipyard: require('@/assets/mrmr/shipyard.jpg'),
  bookclub: require('@/assets/mrmr/books.webp'),
  studios: require('@/assets/mrmr/studio-desk.webp'),
  stroll: require('@/assets/mrmr/morning-path.webp'),
  base: require('@/assets/mrmr/base-india.jpg'),
  devs: require('@/assets/mrmr/only-devsd.jpg'),
  manotsava: require('@/assets/mrmr/manotsava.jpg'),
  freelancers: require('@/assets/mrmr/freelanceers.jpg'),
  networking: require('@/assets/mrmr/startup-networking.jpg'),
  bitgo: require('@/assets/mrmr/bitgo-developers.jpg'),
};

const shipyardGeneral = thread([
  ['sara', 'Riya joined the community', 2900, { system: true, author: 'riya' }],
  ['arjun', 'morning folks. who is coming to the demo night on friday?', 1500],
  ['kabir', 'me! bringing the widget thing I showed last week', 1490],
  ['ananya', 'same, will finally have the new onboarding to show', 1480, { reactions: [{ key: 'party', count: 3 }] }],
  ['riya', 'can someone share the venue link again', 1460],
  ['sara', 'pinned it in #events, it’s the rooftop at Hauz Khas again', 1455, { reactions: [{ key: 'thumbsup', count: 4, mine: true }] }],
  ['dev', 'anyone else’s CI completely on fire today', 400],
  ['ishaan', 'github actions has been flaky all morning', 395],
  ['dev', 'ok good it’s not just me', 394, { reactions: [{ key: 'laughing', count: 2 }] }],
  [ME, 'shipped the new chat tab btw, swiping between rooms should feel a lot better now', 120],
  ['kabir', 'oh nice, it’s buttery', 110, { reactions: [{ key: 'heart', count: 2 }] }],
  ['ananya', 'the underline follows your finger now 😍', 106],
  ['arjun', 'this is the one thing people kept mentioning in feedback', 64],
  ['meera', 'what did you change?', 30],
  [ME, 'moved all of it to the UI thread. the old one updated the tabs from JS mid-swipe', 24, { replyTo: '__meera' }],
  ['meera', 'makes sense. feels native now', 12, { reactions: [{ key: 'thumbsup', count: 1 }] }],
]);
// Point the reply at Meera's question.
{
  const q = shipyardGeneral.find((m) => m.text === 'what did you change?');
  const a = shipyardGeneral.find((m) => m.replyTo === '__meera');
  if (q && a) a.replyTo = q.id;
}

export const communities: Community[] = [
  {
    id: 'shipyard',
    name: 'Shipyard',
    image: img.shipyard,
    about:
      'A small group of people building things in Delhi. Weekly demo nights, co-working Saturdays, and a lot of opinions about developer tools.',
    location: { locality: 'Hauz Khas', city: 'New Delhi' },
    tags: ['builders', 'startups', 'demo night', 'design', 'engineering'],
    visibility: 'PRIVATE',
    role: 'ADMIN',
    joinedAt: ago(60 * 24 * 210),
    memberCount: 148,
    members: [
      { id: ME, role: 'ADMIN' },
      { id: 'sara', role: 'MODERATOR' },
      { id: 'arjun', role: 'MEMBER' },
      { id: 'kabir', role: 'MEMBER' },
      { id: 'ananya', role: 'MEMBER' },
      { id: 'riya', role: 'MEMBER' },
      { id: 'dev', role: 'MEMBER' },
      { id: 'ishaan', role: 'MEMBER' },
      { id: 'meera', role: 'MEMBER' },
    ],
    rooms: [
      { id: 'sy-general', name: 'general', messages: shipyardGeneral },
      {
        id: 'sy-intros',
        name: 'introductions',
        unread: 2,
        messages: thread([
          ['riya', 'hi all! Riya, PM at a payments startup. here for the demo nights mostly', 2880],
          ['sara', 'welcome Riya 👋', 2870, { reactions: [{ key: 'heart', count: 5 }] }],
          ['zoya', 'Zoya here, ML research at IIT. looking for people to jam on side projects', 600],
          ['ishaan', 'hey Zoya, what kind of side projects?', 590],
          ['zoya', 'mostly small on-device models. would love an iOS person', 585],
          ['kabir', 'that’s me, DM’d you', 20],
          ['tara', 'Tara! I draw things. very happy to be here', 8, { reactions: [{ key: 'party', count: 2 }] }],
        ]),
      },
      {
        id: 'sy-show',
        name: 'show-and-tell',
        unread: 5,
        messages: thread([
          ['kabir', 'the widget I mentioned', 1300, { image: img.devs }],
          ['ananya', 'the spacing on that is so good', 1290],
          ['arjun', 'ship it', 1288, { reactions: [{ key: 'thumbsup', count: 3 }] }],
          ['tara', 'poster for friday, thoughts?', 240, { image: img.manotsava }],
          ['sara', 'love the colours', 230],
          ['meera', 'the type is perfect', 225, { reactions: [{ key: 'heart', count: 2 }] }],
          ['dev', 'small rust cli that tidies your downloads folder by date', 50],
          ['ishaan', 'link?', 45],
          ['dev', 'will push it tonight', 40],
        ]),
      },
      {
        id: 'sy-jobs',
        name: 'jobs',
        messages: thread([
          ['arjun', 'we’re hiring a founding designer. remote ok, Delhi preferred', 4000],
          ['ananya', 'sent you a note', 3900],
          ['nikhil', 'a portfolio company of mine needs a senior backend engineer, go + postgres', 900],
          ['dev', 'interested, will DM', 880],
        ]),
      },
      {
        id: 'sy-events',
        name: 'events',
        messages: thread([
          ['sara', 'Demo night this Friday, 7pm, rooftop at Hauz Khas. 5 min demos, no slides.', 3000, { reactions: [{ key: 'party', count: 9, mine: true }] }],
          ['sara', 'Co-working Saturday moved to the new space in Saket', 1440],
          ['riya', 'is there parking near Saket?', 1400],
          ['sara', 'yes, the mall basement', 1390],
        ]),
      },
      {
        id: 'sy-random',
        name: 'random',
        messages: thread([
          ['ishaan', 'best momos in south delhi, go', 5000],
          ['meera', 'Dolma Aunty, not even close', 4990, { reactions: [{ key: 'heart', count: 4 }] }],
          ['dev', 'controversial but QD’s', 4980, { reactions: [{ key: 'laughing', count: 3 }] }],
          ['kabir', 'dev please', 4970],
        ]),
      },
    ],
  },
  {
    id: 'bookclub',
    name: 'Dogeared Bookclub',
    image: img.bookclub,
    about: 'A monthly book club that mostly talks about everything but the book. One novel a month, one long dinner.',
    location: { locality: 'Khan Market', city: 'New Delhi' },
    tags: ['books', 'fiction', 'dinner'],
    visibility: 'PUBLIC',
    role: 'MEMBER',
    joinedAt: ago(60 * 24 * 90),
    memberCount: 37,
    members: [
      { id: 'meera', role: 'ADMIN' },
      { id: ME, role: 'MEMBER' },
      { id: 'tara', role: 'MEMBER' },
      { id: 'zoya', role: 'MEMBER' },
      { id: 'riya', role: 'MEMBER' },
    ],
    rooms: [
      {
        id: 'bc-general',
        name: 'general',
        unread: 3,
        messages: thread([
          ['meera', 'November pick is in: Piranesi', 6000, { reactions: [{ key: 'party', count: 6 }] }],
          ['tara', 'finally', 5990],
          ['zoya', 'halfway through, the house is so strange', 300],
          ['meera', 'no spoilers before dinner!', 290, { reactions: [{ key: 'laughing', count: 3 }] }],
          ['riya', 'what time is dinner on the 28th?', 35],
        ]),
      },
      {
        id: 'bc-current',
        name: 'current-read',
        messages: thread([
          ['meera', 'Piranesi discussion thread. Spoilers allowed in here.', 5900],
          ['tara', 'the statues!!', 2000],
          [ME, 'the journal entries count as one of the best devices I’ve read', 1800, { reactions: [{ key: 'heart', count: 2 }] }],
        ]),
      },
      {
        id: 'bc-recs',
        name: 'recommendations',
        messages: thread([
          ['zoya', 'if you liked Piranesi: The Library at Mount Char', 9000],
          ['tara', 'Klara and the Sun for something gentler', 8000],
        ]),
      },
    ],
  },
  {
    id: 'studios',
    name: 'Back Room Studios',
    image: img.studios,
    about: 'A studio of independent developers and designers sharing a space in Saket.',
    location: { locality: 'Saket', city: 'New Delhi' },
    tags: ['studio', 'indie', 'coworking'],
    visibility: 'PUBLIC',
    role: 'MODERATOR',
    joinedAt: ago(60 * 24 * 400),
    memberCount: 62,
    members: [
      { id: 'kabir', role: 'ADMIN' },
      { id: ME, role: 'MODERATOR' },
      { id: 'dev', role: 'MEMBER' },
      { id: 'ananya', role: 'MEMBER' },
    ],
    rooms: [
      {
        id: 'st-general',
        name: 'general',
        messages: thread([
          ['kabir', 'AC in the back room is fixed', 700, { reactions: [{ key: 'party', count: 8 }] }],
          ['ananya', 'the hero we needed', 690],
          ['dev', 'who left the oat milk out', 180],
        ]),
      },
      {
        id: 'st-design',
        name: 'design',
        messages: thread([
          ['ananya', 'crit at 4 if anyone wants eyes on something', 1000],
          [ME, 'I’ll bring the chat redesign', 990],
        ]),
      },
      {
        id: 'st-hiring',
        name: 'hiring',
        messages: thread([['kabir', 'two desks open from December', 3000]]),
      },
      {
        id: 'st-random',
        name: 'random',
        messages: thread([['dev', 'chai run in 10', 20, { reactions: [{ key: 'thumbsup', count: 4 }] }]]),
      },
    ],
  },
  {
    id: 'stroll',
    name: 'Slow Money Stroll',
    image: img.stroll,
    about: 'A 7am walk in Lodhi Garden for people in fintech. Slow pace, fast opinions.',
    location: { locality: 'Lodhi Garden', city: 'New Delhi' },
    tags: ['fintech', 'walks', 'mornings'],
    visibility: 'PUBLIC',
    role: 'MEMBER',
    joinedAt: ago(60 * 24 * 30),
    memberCount: 91,
    members: [
      { id: 'nikhil', role: 'ADMIN' },
      { id: 'riya', role: 'MEMBER' },
      { id: ME, role: 'MEMBER' },
    ],
    rooms: [
      {
        id: 'fs-general',
        name: 'general',
        messages: thread([
          ['nikhil', 'Sunday 7am, gate 1 as usual', 4400],
          ['riya', 'see you there', 4300],
          ['nikhil', 'great turnout today, 30+ people', 2500, { image: img.networking }],
        ]),
      },
      { id: 'fs-routes', name: 'routes', messages: thread([['nikhil', 'trying the long loop this week', 6000]]) },
      { id: 'fs-coffee', name: 'coffee', messages: thread([['riya', 'Perch after?', 2600, { reactions: [{ key: 'thumbsup', count: 6 }] }]]) },
    ],
  },
  {
    id: 'base',
    name: 'Base India',
    image: img.base,
    about: 'Builders on Base in India. Meetups, hack nights, and grants.',
    location: { city: 'Bengaluru' },
    tags: ['web3', 'hackathons'],
    visibility: 'PUBLIC',
    role: 'MEMBER',
    joinedAt: ago(60 * 24 * 300),
    memberCount: 1240,
    members: [
      { id: 'zoya', role: 'ADMIN' },
      { id: ME, role: 'MEMBER' },
    ],
    rooms: [
      { id: 'bi-general', name: 'general', messages: thread([['zoya', 'hack night recordings are up', 9000]]) },
      { id: 'bi-builders', name: 'builders', messages: thread([['dev', 'anyone tried the new SDK?', 8000]]) },
      { id: 'bi-events', name: 'events', messages: thread([['zoya', 'Bengaluru meetup on the 30th', 7000]]) },
    ],
  },
];

export const dms: Dm[] = [
  {
    id: 'dm-riya',
    with: 'riya',
    unread: 2,
    messages: thread([
      ['riya', 'hey! are you coming friday?', 300],
      [ME, 'yes, will be a bit late though', 290],
      [ME, 'like 7:30', 289],
      ['riya', 'no worries, I’ll save you a seat', 280],
      ['riya', 'also can I see the new chat thing before then', 15],
      ['riya', 'kabir won’t stop talking about it', 14],
    ]),
  },
  {
    id: 'dm-kabir',
    with: 'kabir',
    messages: thread([
      ['kabir', 'the pager is so smooth now', 140],
      [ME, 'right? all UI thread', 135],
      ['kabir', 'can you open source the tab strip', 130],
      [ME, 'maybe after launch 👀', 128],
    ]),
  },
  {
    id: 'dm-ananya',
    with: 'ananya',
    messages: thread([
      ['ananya', 'sent you the new icons', 2000],
      [ME, 'these are great', 1990],
      ['ananya', 'v2 tomorrow', 1985],
    ]),
  },
  {
    id: 'dm-nikhil',
    with: 'nikhil',
    messages: thread([
      ['nikhil', 'good walking with you today', 4500],
      [ME, 'likewise! let’s do coffee next week', 4400],
    ]),
  },
  {
    id: 'dm-meera',
    with: 'meera',
    messages: thread([
      ['meera', 'did you finish Piranesi?', 9000],
      [ME, 'two chapters left', 8900],
    ]),
  },
];

let localSeq = 0;
/** Something you just sent. */
export const newMessage = (text: string, replyTo?: string): Message => ({
  id: `local-${Date.now()}-${++localSeq}`,
  author: ME,
  text,
  at: Date.now(),
  replyTo,
});
