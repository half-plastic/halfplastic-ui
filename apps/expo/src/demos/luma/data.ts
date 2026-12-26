import type { ImageSource } from 'expo-image';

/**
 * Everything here is made up: the events, the hosts and the people going.
 * Only the neighbourhoods are real, so that the maps have something to show.
 * The posters were drawn for the demo and live in `assets/luma/posters`;
 * `tints` holds the same art at 36px, which is what gets blurred into the
 * colours behind an event page.
 */

export type Person = { name: string; note?: string; org?: boolean };

/** Latitude and longitude. */
export type Spot = [number, number];

export type LumaEvent = {
  id: string;
  title: string;
  /** The line above the title in a list row. */
  by: string;
  hosts: Person[];
  poster: ImageSource;
  tint: ImageSource;
  day: number;
  time: string;
  until: string;
  /** Short place for the list. */
  place: string;
  /** The neighbourhood shown until you register. */
  area: string;
  /** Where that is. Online events have none, and no map. */
  spot?: Spot;
  temp: string;
  going: number;
  guests: string[];
  status?: 'Going' | 'Invited';
  badge?: string;
  tagline: string;
  about: string[];
};

export type Day = { label: string; weekday: string; short: string; long: string };

export const days: Day[] = [
  { label: 'Tomorrow', weekday: 'Wednesday', short: 'Wed, Dec 16', long: 'Wednesday' },
  { label: 'December 17', weekday: 'Thursday', short: 'Thu, Dec 17', long: 'Thursday' },
  { label: 'December 18', weekday: 'Friday', short: 'Fri, Dec 18', long: 'Friday' },
  { label: 'December 19', weekday: 'Saturday', short: 'Sat, Dec 19', long: 'Saturday' },
  { label: 'December 20', weekday: 'Sunday', short: 'Sun, Dec 20', long: 'Sunday' },
];

const GUESTS = [
  'Ira Bose',
  'Kabir Anand',
  'Meher Gill',
  'Tara Pillai',
  'Dev Raina',
  'Noor Sethi',
  'Arjun Vaid',
  'Zoya Khanna',
  'Rohan Mistry',
  'Leela Dutt',
];

/** Which of the avatar colours each guest has, so that no two alike end up side by side. */
export const tones: Record<string, number> = {
  'Ira Bose': 0,
  'Tara Pillai': 1,
  'Arjun Vaid': 2,
  'Leela Dutt': 3,
  'Meher Gill': 4,
  'Noor Sethi': 5,
  'Rohan Mistry': 6,
  'Kabir Anand': 3,
  'Dev Raina': 4,
  'Zoya Khanna': 5,
};

function guests(from: number) {
  return [0, 1, 2, 3].map((i) => GUESTS[(from + i * 3) % GUESTS.length]);
}

type Seed = Omit<LumaEvent, 'guests' | 'about' | 'tagline'> & { tagline: string; pitch: string; forWhom: string };

function event(seed: Seed, index: number): LumaEvent {
  const { pitch, forWhom, ...rest } = seed;
  return {
    ...rest,
    guests: guests(index),
    about: [
      pitch,
      `Hosted by ${seed.hosts[0].name}. Doors open fifteen minutes early, and we start on time.`,
      `Who should join? ${forWhom}`,
      'Spots are limited so the room stays small enough for everyone to actually talk. Register to see the exact address.',
    ],
  };
}

const poster = {
  'build-night': require('@/assets/luma/posters/build-night.png'),
  motion: require('@/assets/luma/posters/motion.png'),
  run: require('@/assets/luma/posters/run.png'),
  coffee: require('@/assets/luma/posters/coffee.png'),
  dinner: require('@/assets/luma/posters/dinner.png'),
  creators: require('@/assets/luma/posters/creators.png'),
  voice: require('@/assets/luma/posters/voice.png'),
  retreat: require('@/assets/luma/posters/retreat.png'),
  growth: require('@/assets/luma/posters/growth.png'),
  hike: require('@/assets/luma/posters/hike.png'),
  eleven: require('@/assets/luma/posters/eleven.png'),
  mile: require('@/assets/luma/posters/mile.png'),
  brunch: require('@/assets/luma/posters/brunch.png'),
  aiall: require('@/assets/luma/posters/aiall.png'),
  founders: require('@/assets/luma/posters/founders.png'),
  hack: require('@/assets/luma/posters/hack.png'),
  sketch: require('@/assets/luma/posters/sketch.png'),
  vinyl: require('@/assets/luma/posters/vinyl.png'),
} as const;

const tint = {
  'build-night': require('@/assets/luma/tints/build-night.png'),
  motion: require('@/assets/luma/tints/motion.png'),
  run: require('@/assets/luma/tints/run.png'),
  coffee: require('@/assets/luma/tints/coffee.png'),
  dinner: require('@/assets/luma/tints/dinner.png'),
  creators: require('@/assets/luma/tints/creators.png'),
  voice: require('@/assets/luma/tints/voice.png'),
  retreat: require('@/assets/luma/tints/retreat.png'),
  growth: require('@/assets/luma/tints/growth.png'),
  hike: require('@/assets/luma/tints/hike.png'),
  eleven: require('@/assets/luma/tints/eleven.png'),
  mile: require('@/assets/luma/tints/mile.png'),
  brunch: require('@/assets/luma/tints/brunch.png'),
  aiall: require('@/assets/luma/tints/aiall.png'),
  founders: require('@/assets/luma/tints/founders.png'),
  hack: require('@/assets/luma/tints/hack.png'),
  sketch: require('@/assets/luma/tints/sketch.png'),
  vinyl: require('@/assets/luma/tints/vinyl.png'),
} as const;

const seeds: Seed[] = [
  {
    id: 'build-night',
    title: 'Build Night LIVE: Agents in Production',
    by: 'Build Night Community',
    hosts: [{ name: 'Build Night Community', note: 'Monthly meetups for people who ship', org: true }, { name: 'Ira Bose' }],
    poster: poster['build-night'],
    tint: tint['build-night'],
    day: 3,
    time: '2:00 PM',
    until: '5:00 PM',
    place: 'Aerocity Commons',
    area: 'Aerocity, New Delhi',
    spot: [28.5494, 77.1213],
    temp: '19°C',
    going: 84,
    status: 'Going',
    tagline: 'Three talks, no slides longer than ten minutes.',
    pitch:
      'Teams who run agents for real customers show what broke, what it cost, and what they would do differently. Bring a laptop: the last hour is open tables.',
    forWhom: 'Engineers, founders and anyone on call for something with a model in it.',
  },
  {
    id: 'motion',
    title: 'Springs, Not Timings: A Motion Workshop',
    by: 'Half Past Design',
    hosts: [{ name: 'Half Past Design', note: 'Workshops on interface craft', org: true }, { name: 'Tara Pillai' }],
    poster: poster.motion,
    tint: tint.motion,
    day: 3,
    time: '2:00 PM',
    until: '4:30 PM',
    place: 'Bandra West',
    area: 'Bandra West, Mumbai',
    spot: [19.0596, 72.8335],
    temp: '27°C',
    going: 41,
    status: 'Invited',
    tagline: 'Why the best apps feel like they have weight.',
    pitch:
      'An afternoon of taking apart interactions frame by frame: springs, interruptible gestures and shared elements. You leave with three you have rebuilt yourself.',
    forWhom: 'Designers who code, engineers who care, and the people who review their pull requests.',
  },
  {
    id: 'run',
    title: 'Clocks Before Coffee',
    by: 'Dawn Patrol Run Club',
    hosts: [{ name: 'Dawn Patrol Run Club', note: 'Because running alone isn’t it', org: true }],
    poster: poster.run,
    tint: tint.run,
    day: 0,
    time: '6:00 AM',
    until: '7:30 AM',
    place: 'Nehru Park, Gate 1 Parking',
    area: 'Chanakyapuri, New Delhi',
    spot: [28.5871, 77.196],
    temp: '11°C',
    going: 126,
    tagline: 'Ten kilometres, then the first coffee of the day.',
    pitch:
      'A social 10K around the park at an easy pace, with a faster group for anyone chasing a time. Coffee is on the club at the finish.',
    forWhom: 'Anyone who can run five kilometres without stopping. The rest takes care of itself.',
  },
  {
    id: 'coffee',
    title: '☕ Coffee & Talk',
    by: 'Mira Sood',
    hosts: [{ name: 'Mira Sood' }],
    poster: poster.coffee,
    tint: tint.coffee,
    day: 0,
    time: '6:30 PM',
    until: '8:30 PM',
    place: 'Hauz Khas Village',
    area: 'Hauz Khas, New Delhi',
    spot: [28.5535, 77.1945],
    temp: '16°C',
    going: 24,
    badge: 'Near Capacity',
    tagline: 'One long table, one question each.',
    pitch:
      'Everyone brings one question they have been stuck on, work or otherwise, and the table takes turns. No pitches, no panels.',
    forWhom: 'People who would rather have one good conversation than collect ten cards.',
  },
  {
    id: 'dinner',
    title: 'Tinker Labs Power User Dinner | Delhi NCR',
    by: 'Tinker Labs Events',
    hosts: [{ name: 'Tinker Labs Events', note: 'Dinners for people who live in the tool', org: true }, { name: 'Kabir Anand' }],
    poster: poster.dinner,
    tint: tint.dinner,
    day: 0,
    time: '7:00 PM',
    until: '10:00 PM',
    place: 'Khan Market',
    area: 'Khan Market, New Delhi',
    spot: [28.6003, 77.227],
    temp: '15°C',
    going: 18,
    tagline: 'A small dinner for people who use it every day.',
    pitch:
      'Twenty seats, one table. The team wants to hear what you have built, what gets in your way, and what you wish existed.',
    forWhom: 'People who use the product every day and have opinions about it.',
  },
  {
    id: 'creators',
    title: 'Creators Circle: Small Models, Big Ideas (Online)',
    by: 'Creators Circle',
    hosts: [{ name: 'Creators Circle', note: 'A reading group that builds', org: true }, { name: 'Dev Raina' }],
    poster: poster.creators,
    tint: tint.creators,
    day: 1,
    time: '6:00 PM',
    until: '7:30 PM',
    place: 'Online',
    area: 'Online, link after you register',
    temp: '14°C',
    going: 210,
    tagline: 'What fits on a laptop, and what you can do with it.',
    pitch:
      'Four ten-minute demos of things built with models small enough to run on your own machine, followed by an open floor.',
    forWhom: 'Tinkerers, students and anyone curious about running models locally.',
  },
  {
    id: 'voice',
    title: 'Voice AI Meetup Gurugram: Agents That Listen',
    by: 'Noor Sethi and Echo Labs',
    hosts: [{ name: 'Echo Labs', note: 'Voice interfaces, done properly', org: true }, { name: 'Noor Sethi' }],
    poster: poster.voice,
    tint: tint.voice,
    day: 1,
    time: '6:00 PM',
    until: '8:30 PM',
    place: 'Cyber Hub',
    area: 'Cyber City, Gurugram',
    spot: [28.495, 77.089],
    temp: '14°C',
    going: 67,
    tagline: 'Latency, interruptions, and other things users notice.',
    pitch:
      'Two teams running voice agents in customer-facing work share what it took to make them feel like a conversation.',
    forWhom: 'Builders working on voice, support leaders, and the generally curious.',
  },
  {
    id: 'retreat',
    title: 'The Makers’ Retreat 2026',
    by: 'Maker House',
    hosts: [{ name: 'Maker House', note: 'A home for independent builders', org: true }],
    poster: poster.retreat,
    tint: tint.retreat,
    day: 2,
    time: '11:00 AM',
    until: '6:00 PM',
    place: 'The Orchard, Mehrauli',
    area: 'Mehrauli, New Delhi',
    spot: [28.5254, 77.1877],
    temp: '18°C',
    going: 52,
    tagline: 'A day away from the roadmap.',
    pitch:
      'A full day with no laptops before lunch: walks, small group sessions and a long shared meal, then demos in the afternoon.',
    forWhom: 'Independent makers and small teams who need a day to think.',
  },
  {
    id: 'growth',
    title: 'Growth Folks Gurgaon: Unlocking Intelligent Growth',
    by: 'Growth Folks',
    hosts: [{ name: 'Growth Folks', note: 'Operators comparing notes', org: true }, { name: 'Arjun Vaid' }],
    poster: poster.growth,
    tint: tint.growth,
    day: 2,
    time: '5:30 PM',
    until: '8:00 PM',
    place: 'Sector 29',
    area: 'Sector 29, Gurugram',
    spot: [28.47, 77.0665],
    temp: '17°C',
    going: 93,
    tagline: 'Three operators, three experiments that worked.',
    pitch:
      'Short, specific talks on growth experiments with real numbers attached, then an hour to compare notes over snacks.',
    forWhom: 'Growth, marketing and product people at companies of any size.',
  },
  {
    id: 'hike',
    title: 'Weekend Outdoors: Ridge Hike + Brunch',
    by: 'Zoya Khanna and Rohan Mistry',
    hosts: [{ name: 'Weekend Outdoors Club', note: 'Get out of the city, briefly', org: true }, { name: 'Zoya Khanna' }, { name: 'Rohan Mistry' }],
    poster: poster.hike,
    tint: tint.hike,
    day: 3,
    time: '8:30 AM',
    until: '12:00 PM',
    place: 'Sanjay Van',
    area: 'Sanjay Van, New Delhi',
    spot: [28.529, 77.1784],
    temp: '12°C',
    going: 38,
    tagline: 'Six easy kilometres, then eggs.',
    pitch:
      'A gentle loop through the forest with a naturalist who knows every bird on the route, followed by brunch at a café nearby.',
    forWhom: 'Everyone. The pace is set by the slowest walker, on purpose.',
  },
  {
    id: 'eleven',
    title: 'Eleven Creative 3.0 @ New Delhi',
    by: 'Leela Dutt, Eleven Creative, and others',
    hosts: [{ name: 'Eleven Creative', note: 'A studio and a community', org: true }, { name: 'Leela Dutt' }],
    poster: poster.eleven,
    tint: tint.eleven,
    day: 3,
    time: '9:00 AM',
    until: '1:00 PM',
    place: 'Lodhi Colony',
    area: 'Lodhi Colony, New Delhi',
    spot: [28.5894, 77.223],
    temp: '13°C',
    going: 150,
    tagline: 'From prompt to production, in one morning.',
    pitch:
      'A morning of live builds: designers and filmmakers take one idea each from a blank page to something finished, on stage.',
    forWhom: 'Creatives of every kind, and people who hire them.',
  },
  {
    id: 'mile',
    title: 'The Espresso Mile',
    by: 'Plaza Run Series',
    hosts: [{ name: 'Plaza Run Series', note: 'Short runs with good coffee', org: true }],
    poster: poster.mile,
    tint: tint.mile,
    day: 3,
    time: '9:15 AM',
    until: '11:00 AM',
    place: 'Midtown Plaza',
    area: 'Moti Nagar, New Delhi',
    spot: [28.6616, 77.145],
    temp: '12°C',
    going: 71,
    tagline: 'A community run with a café at every kilometre.',
    pitch:
      'A morning that brings together running, café culture and a little friendly competition: a relaxed run between four cafés, with team challenges at each stop.',
    forWhom: 'Runners, walkers, and people who are mainly here for the coffee.',
  },
  {
    id: 'brunch',
    title: 'Gurugram: The Builders’ Brunch ☕',
    by: 'Builders’ Brunch and Meher Gill',
    hosts: [{ name: 'Builders’ Brunch', note: 'A morning table for product people', org: true }, { name: 'Meher Gill' }],
    poster: poster.brunch,
    tint: tint.brunch,
    day: 3,
    time: '9:30 AM',
    until: '11:30 AM',
    place: 'Golf Course Road',
    area: 'Golf Course Road, Gurugram',
    spot: [28.455, 77.097],
    temp: '13°C',
    going: 30,
    tagline: 'Good conversations. Fresh perspectives. Meaningful connections.',
    pitch:
      'A relaxed morning of conversations and community over brunch. We’re bringing together product leaders, founders and builders to step away from the everyday hustle, exchange ideas and meet the people building next door.',
    forWhom: 'Product leaders, founders, and anyone building something they want to talk about.',
  },
  {
    id: 'aiall',
    title: 'AI For All 2.0',
    by: 'Open Table Collective',
    hosts: [{ name: 'Open Table Collective', note: 'Free workshops, open to everyone', org: true }, { name: 'Dev Raina' }],
    poster: poster.aiall,
    tint: tint.aiall,
    day: 3,
    time: '10:00 AM',
    until: '2:00 PM',
    place: 'Connaught Place',
    area: 'Connaught Place, New Delhi',
    spot: [28.6354, 77.2167],
    temp: '14°C',
    going: 240,
    tagline: 'A hands-on Saturday, no experience needed.',
    pitch:
      'Bring a laptop and an idea. Volunteers help you get from zero to something that works before lunch.',
    forWhom: 'Complete beginners, career switchers and students.',
  },
  {
    id: 'founders',
    title: 'Founders & Friends Connect',
    by: 'Spark House',
    hosts: [{ name: 'Spark House', note: 'Where early teams find each other', org: true }],
    poster: poster.founders,
    tint: tint.founders,
    day: 3,
    time: '10:00 AM',
    until: '12:30 PM',
    place: 'Saket',
    area: 'Saket, New Delhi',
    spot: [28.5245, 77.2066],
    temp: '14°C',
    going: 58,
    tagline: 'Bring a co-founder, or find one.',
    pitch:
      'A structured morning of introductions: everyone gets two minutes, then the room breaks into tables by what you are looking for.',
    forWhom: 'Founders, first hires, and people thinking about making the jump.',
  },
  {
    id: 'hack',
    title: 'Build for India Weekend Hackathon | Gurugram',
    by: 'Kabir Anand',
    hosts: [{ name: 'Hack Room', note: 'Weekend builds, real judges', org: true }, { name: 'Kabir Anand' }],
    poster: poster.hack,
    tint: tint.hack,
    day: 3,
    time: '10:00 AM',
    until: '9:00 PM',
    place: 'Udyog Vihar',
    area: 'Udyog Vihar, Gurugram',
    spot: [28.503, 77.083],
    temp: '13°C',
    going: 164,
    tagline: 'Forty-eight hours, one working thing.',
    pitch:
      'Teams of up to four build something useful for people around them. Mentors on the floor all weekend, demos on Sunday night.',
    forWhom: 'Developers, designers and anyone who can carry a team through a late night.',
  },
  {
    id: 'sketch',
    title: 'Sunday Sketch Walk',
    by: 'Tara Pillai',
    hosts: [{ name: 'Tara Pillai' }],
    poster: poster.sketch,
    tint: tint.sketch,
    day: 4,
    time: '8:00 AM',
    until: '10:30 AM',
    place: 'Sunder Nursery',
    area: 'Nizamuddin, New Delhi',
    spot: [28.5965, 77.245],
    temp: '12°C',
    going: 19,
    tagline: 'Slow walking, fast drawing.',
    pitch:
      'A quiet walk with five stops and ten minutes of drawing at each. Paper and pencils provided; talent not required.',
    forWhom: 'Anyone who has not drawn since school and misses it.',
  },
  {
    id: 'vinyl',
    title: 'Vinyl & Chai: A Listening Session',
    by: 'Side B Society',
    hosts: [{ name: 'Side B Society', note: 'Whole albums, start to finish', org: true }, { name: 'Rohan Mistry' }],
    poster: poster.vinyl,
    tint: tint.vinyl,
    day: 4,
    time: '5:00 PM',
    until: '7:30 PM',
    place: 'Shahpur Jat',
    area: 'Shahpur Jat, New Delhi',
    spot: [28.549, 77.213],
    temp: '17°C',
    going: 33,
    badge: 'Near Capacity',
    tagline: 'One record, both sides, phones away.',
    pitch:
      'We play one album from start to finish on a proper system, then talk about it over chai. This month’s record is a surprise.',
    forWhom: 'People who still listen to albums in order.',
  },
];

export const events: LumaEvent[] = seeds.map(event);

export const yourEvents = events.filter((e) => e.status);
export const picked = events.filter((e) => !e.status);

/** Events grouped under their date header, in order. */
export const sections = days
  .map((day, index) => ({ day, index, events: picked.filter((e) => e.day === index) }))
  .filter((s) => s.events.length > 0);

/** “Sat, Dec 19, 9:30 AM - 11:30 AM”. */
export function when(e: LumaEvent) {
  return `${days[e.day].short}, ${e.time} - ${e.until}`;
}

/** The demo's signed-in person. */
export const me = { name: 'Sam Verma', email: 'sam@example.com' };
