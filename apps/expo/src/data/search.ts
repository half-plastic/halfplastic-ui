import { creditFor } from './credits';
import { demos, type Demo } from './demos';
import { filterKinds, type FilterId } from './filters';

/** Other words people type, and what they mean here: groups, tags or single animations. */
type Synonym = { words: string[]; groups?: (FilterId | `effect:${string}`)[]; tags?: string[]; slugs?: string[] };

const synonyms: Synonym[] = [
  // Parts of an interface
  { words: ['modal', 'bottom sheet', 'half sheet', 'action sheet', 'tray', 'drawer', 'overlay', 'detents'], groups: ['sheets'] },
  { words: ['dialog', 'alert', 'popup', 'popover'], groups: ['sheets'], tags: ['dialog'] },
  { words: ['side menu', 'sidebar', 'hamburger menu', 'navigation drawer'], slugs: ['x-drawer'] },
  { words: ['carousel', 'tabs', 'swipe', 'swiper', 'swipeable', 'pager', 'paging', 'slideshow', 'view pager'], groups: ['pages'] },
  { words: ['tab bar', 'navigation bar', 'navbar', 'bottom bar', 'toolbar'], slugs: ['shop', 'cosmos', 'luma'] },
  { words: ['fab', 'menu', 'floating action button', 'action button', 'plus button', 'dropdown', 'context menu', 'cta'], groups: ['buttons'] },
  { words: ['card stack', 'deck', 'swipe cards', 'tinder'], tags: ['cards'], slugs: ['psst', 'binders-decks'] },
  { words: ['flip card', 'card flip'], slugs: ['places', 'binders-decks-gallery'] },
  { words: ['sticky header', 'collapsing header', 'header', 'large title'], slugs: ['corner-profile', 'ssense', 'luma', 'archiv', 'cosmos'] },
  { words: ['grid', 'masonry', 'image grid', 'gallery', 'photo grid'], tags: ['grid', 'masonry', 'photos'] },
  { words: ['infinite scroll', 'endless', 'feed'], slugs: ['archiv', 'shop-surprise', 'pinterest', 'cosmos'] },
  { words: ['input', 'text field', 'textfield', 'composer'], slugs: ['chatgpt', 'granola-frosty', 'polymarket', 'mrmr', 'pass', 'tenten'] },
  { words: ['form', 'validation'], tags: ['form', 'otp'] },
  { words: ['typing'], groups: ['effect:keyboard'] },
  { words: ['checkbox', 'checklist', 'check'], slugs: ['amie', 'pass', 'spotify', 'kaeruchi', 'crouton-steps'] },
  { words: ['slider', 'range', 'gauge', 'stepper', 'knob'], tags: ['slider'] },
  { words: ['wheel', 'dial', 'picker', 'ruler', 'scrub'], tags: ['scrubber'], slugs: ['alyx-onboarding'] },
  { words: ['color picker'], slugs: ['structured'] },
  { words: ['toast', 'snackbar', 'banner', 'notification'], slugs: ['spotify', 'psst', 'pinterest'] },
  { words: ['tooltip', 'coach mark', 'walkthrough', 'tutorial', 'tour'], tags: ['tooltips'], groups: ['onboarding'] },
  { words: ['filter', 'sort', 'sorting', 'search bar'], groups: ['search'] },

  // How it moves or is made
  { words: ['shared element', 'shared transition', 'hero', 'zoom', 'expand', 'container transform', 'page transition', 'navigation'], groups: ['transitions'], tags: ['shared element', 'zoom'] },
  { words: ['morph', 'shape shift'], groups: ['effect:morph'], tags: ['morph'] },
  { words: ['parallax'], slugs: ['corner-search', 'cosmos'] },
  { words: ['3d', 'perspective', 'tilt', 'depth', 'rotate', 'flip', 'gyroscope'], groups: ['effect:3d', 'effect:tilt'] },
  { words: ['liquid glass', 'glassmorphism', 'translucent'], groups: ['effect:glass'] },
  { words: ['frosted', 'frosted glass', 'blurred', 'backdrop'], groups: ['effect:blur'] },
  { words: ['shader', 'skia', 'glsl', 'sksl', 'canvas', 'gpu', 'webgl'], groups: ['effect:shaders'], tags: ['shader', 'skia'] },
  { words: ['haptic', 'vibration', 'taptic'], groups: ['effect:haptics'] },
  { words: ['physics', 'gravity', 'collision', 'throw', 'fling'], groups: ['effect:physics'] },
  { words: ['bounce', 'bouncy', 'elastic', 'jelly', 'rubber band'], groups: ['effect:physics'], tags: ['spring'] },
  { words: ['drag', 'swipe to dismiss', 'pull to dismiss', 'pull down', 'pan'], tags: ['gestures'] },
  { words: ['typography', 'kinetic type', 'typewriter', 'letters', 'text animation'], groups: ['effect:text'] },
  { words: ['ticker', 'marquee'], groups: ['effect:numbers'], tags: ['marquee'] },
  { words: ['counter', 'number flow', 'odometer', 'digits'], groups: ['effect:numbers'] },
  { words: ['stagger', 'sequence', 'choreography', 'reveal', 'cascade'], groups: ['effect:stagger'] },
  { words: ['pinch to zoom', 'pinch zoom'], groups: ['effect:pinch'] },
  { words: ['loader', 'loading', 'spinner', 'skeleton', 'progress'], tags: ['loading'], slugs: ['treeo'] },
  { words: ['launch', 'splash', 'startup', 'intro'], tags: ['launch'], slugs: ['amie', 'eimi', 'kissaten'] },
  { words: ['emoji', 'confetti', 'particles', 'stickers'], tags: ['emoji'], slugs: ['amie', 'amy', 'shop-surprise'] },
  { words: ['mascot', 'character', 'pet', 'game', 'gamification'], tags: ['mascot', 'retro'], slugs: ['treeo', 'amy'] },
  { words: ['page curl', 'page turn', 'paper'], tags: ['page curl'] },
  { words: ['dark mode', 'light mode', 'theme', 'appearance'], tags: ['theme'], slugs: ['rex'] },
  { words: ['timer', 'countdown', 'stopwatch'], tags: ['timer'], slugs: ['psst'] },

  // What the app is about
  { words: ['ecommerce', 'store', 'product', 'checkout', 'cart', 'marketplace', 'retail'], groups: ['shopping'] },
  { words: ['fashion', 'clothes', 'sneakers', 'shoes'], slugs: ['goat', 'ssense'] },
  { words: ['grocery', 'delivery'], slugs: ['blinkit'] },
  { words: ['movie', 'cinema', 'tickets', 'booking'], slugs: ['district', 'luma', 'airbnb'] },
  { words: ['twitter', 'tweet'], slugs: ['x-drawer'] },
  { words: ['openai', 'gpt', 'llm'], slugs: ['chatgpt', 'chatgpt-voice'] },
  { words: ['assistant', 'chatbot', 'message', 'messaging', 'dm', 'conversation'], groups: ['chat'] },
  { words: ['crypto', 'web3', 'blockchain', 'bitcoin'], slugs: ['family-tray', 'family-nfts', 'polymarket'] },
  { words: ['wallet', 'nft'], slugs: ['family-tray', 'family-nfts'] },
  { words: ['finance', 'fintech', 'money', 'investing', 'stocks', 'trading', 'bank', 'betting'], slugs: ['polymarket', 'lckdn', 'lckdn-wire', 'family-tray', 'yapa'] },
  { words: ['food', 'recipe', 'cooking', 'nutrition', 'meal'], slugs: ['crouton-scaling', 'crouton-steps', 'amy', 'alma', 'blinkit'] },
  { words: ['restaurant'], slugs: ['corner-search', 'corner-profile', 'places'] },
  { words: ['coffee', 'caffeine', 'drink'], slugs: ['kissaten', 'alyx', 'alyx-onboarding'] },
  { words: ['health', 'fitness', 'wellness', 'habit', 'tracker', 'tracking'], slugs: ['amy', 'alyx', 'alma', 'kaeruchi', 'psst'] },
  { words: ['music', 'song', 'audio', 'player', 'podcast', 'playlist'], slugs: ['spotify'] },
  { words: ['voice', 'speech', 'microphone', 'orb'], slugs: ['chatgpt-voice', 'alma', 'tenten'] },
  { words: ['travel', 'trip', 'vacation'], slugs: ['airbnb', 'places', 'corner-search', 'corner-profile', 'everyplace'] },
  { words: ['hotel', 'stays', 'homes'], slugs: ['airbnb'] },
  { words: ['location', 'map', 'pins'], tags: ['map'], groups: ['places'] },
  { words: ['calendar', 'date picker', 'schedule', 'planner', 'agenda', 'event'], groups: ['calendars'] },
  { words: ['todo', 'todo list', 'task', 'task list', 'reminders', 'productivity'], slugs: ['amie', 'structured', 'kaeruchi'] },
  { words: ['notes', 'meeting', 'transcript'], slugs: ['granola-frosty', 'granola-crunched'] },
  { words: ['wrapped', 'recap', 'year in review', 'stories'], slugs: ['granola-crunched', 'ivy'] },
  { words: ['graph', 'chart', 'data', 'stats', 'dashboard', 'analytics', 'price'], groups: ['charts'] },
  { words: ['welcome', 'sign up', 'sign in', 'login', 'register', 'auth'], groups: ['onboarding'] },
  { words: ['password', 'passcode', 'pin code', 'otp', 'verification', 'security'], tags: ['otp', 'form'] },
  { words: ['profile', 'avatar', 'account'], tags: ['profile'], slugs: ['tenten', 'x-drawer'] },
  { words: ['social', 'community', 'friends'], slugs: ['mrmr', 'corner-profile', 'x-drawer', 'pinterest', 'tenten', 'treeo'] },
  { words: ['education', 'learning', 'flashcards', 'study'], slugs: ['eimi', 'psst'] },
  { words: ['trading cards', 'collectibles', 'pokemon', 'tcg'], slugs: ['yapa', 'binders-decks', 'binders-decks-gallery'] },
  { words: ['terminal', 'developer', 'code', 'ssh'], slugs: ['rex'] },
];

/** Words that say nothing here, where everything is an animation in an app. */
const FILLER = new Set(
  (
    'a an the and or of for to in on with from by like how do does make i my some is it that this ' +
    'app animation animated animate effect screen ui ux component interaction design demo example react native expo ios mobile ' +
    'interactive custom simple smooth cool nice best'
  ).split(' '),
);
const FILLER_WORDS = [...FILLER];
/** "anim" too, on its way there. */
const isFiller = (word: string) => FILLER.has(word) || word.startsWith('anim');

/** How much a match counts, by where it is. A whole word beats the start of one. */
const SCORE = { app: 100, title: 70, group: 50, synonym: 46, tag: 42, credit: 30, description: 10 };
const START = 0.85;
const TYPO = 0.6;
/** Words this short are only looked up in names, or half the descriptions would match. */
const SHORT = 2;

/** Lower case, no accents or punctuation, American "color". */
function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/colour/g, 'color')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const wordsOf = (text: string) => normalise(text).split(' ').filter(Boolean);
const joined = (words: string[]) => words.join('');

/** "sheets" as "sheet"; "glass" and "ios" stay. */
const singular = (word: string) => (word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word);

/** What "swiping", "scrolled" or "flipping" may come from: swipe, scroll, flip. */
function rootsOf(word: string): string[] {
  const root = word.replace(/(ing|ed)$/, '');
  if (root === word || root.length < 3) return [];
  return [root, `${root}e`, root.replace(/(.)\1$/, '$1')];
}

/** One letter wrong, missing, extra, or two swapped. */
function oneTypo(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/**
 * A typo in a word, whole or all but typed. The first letter has to be right,
 * and a short word has to be whole, or "plane" would find places.
 */
function nearly(typed: string, word: string): boolean {
  if (typed.length < 5 || word.length < 5 || typed[0] !== word[0]) return false;
  const left = typed.length > 5 ? [2, 1, 0] : [0];
  return left.some((n) => oneTypo(typed, word.slice(0, word.length - n)));
}

type Field = { score: number; words: string[]; phrases: string[] };
type Entry = { demo: Demo; app: string; fields: Field[]; description: Field };

function field(score: number, texts: string[]): Field {
  const lists = texts.map(wordsOf);
  return { score, words: [...new Set(lists.flat())], phrases: lists.map(joined) };
}

/** What it is for and what it does. The app groups are only names, which are looked up as such. */
const ideas = filterKinds.filter((k) => k.id !== 'app').flatMap((k) => k.groups);

const index: Entry[] = demos.map((demo) => {
  const groups = ideas.filter((g) => g.slugs.includes(demo.slug));
  const credit = creditFor(demo.app);
  const handles = credit?.links.filter((l) => l.kind === 'x').map((l) => l.label) ?? [];
  const meant = synonyms.filter(
    (s) =>
      s.slugs?.includes(demo.slug) ||
      s.tags?.some((t) => demo.tags.includes(t)) ||
      s.groups?.some((id) => groups.some((g) => g.id === id)),
  );
  const names = meant.flatMap((s) => s.words);
  return {
    demo,
    app: joined(wordsOf(shortName(demo.app))),
    fields: [
      field(SCORE.app, [demo.app]),
      field(SCORE.title, [demo.title]),
      field(SCORE.group, groups.map((g) => g.label)),
      // "bottom sheet" is one idea: "bottom" alone may find it, "sheet" is found by its own tag.
      { score: SCORE.synonym, words: names.map((n) => joined(wordsOf(n))), phrases: names.map((n) => joined(wordsOf(n))) },
      field(SCORE.tag, demo.tags),
      field(SCORE.credit, [credit?.by ?? '', ...handles].filter(Boolean)),
    ],
    description: field(SCORE.description, [demo.description, credit?.about ?? '']),
  };
});

type Fit = 'whole' | 'start' | 'typo';

/** How well one word matches one field, from 0 to 1. */
function fit(typed: string, words: string[], how: Fit): number {
  let best = 0;
  for (const word of words) {
    if (how === 'typo') {
      if (nearly(typed, word)) return TYPO;
    } else if (word === typed || singular(word) === typed) {
      return 1;
    } else if (how === 'start' && word.startsWith(typed)) {
      best = START;
    }
  }
  return best;
}

/** The best place a word is found, plus a little for every other one. */
function weigh(fits: { score: number; fit: number }[]): number {
  const found = fits.map((f) => f.score * f.fit).sort((a, b) => b - a);
  return (found[0] ?? 0) + found.slice(1).reduce((sum, s) => sum + s * 0.1, 0);
}

const both = (a: number[], b: number[]) => a.map((s, i) => (s && b[i] ? s + b[i] : 0));
const either = (a: number[], b: number[]) => a.map((s, i) => Math.max(s, b[i]));
const weakest = (a: number[], b: number[]) => a.map((s, i) => Math.min(s, b[i]));
const found = (scores: number[]) => scores.some((s) => s > 0);

/** Scores for one word, by place in the index. */
function lookUpWord(word: string): number[] {
  const run = (typed: string, how: Fit) =>
    index.map(({ fields, description }) =>
      weigh([
        ...fields.map((f) => ({ score: f.score, fit: fit(typed, f.words, how) })),
        // A slip of the finger is only forgiven in names, tags and the like: prose has too many words.
        { score: description.score, fit: how !== 'typo' && typed.length > SHORT ? fit(typed, description.words, how) : 0 },
      ]),
    );
  const direct = [word, ...rootsOf(word)].map((w, i) => run(singular(w), i ? 'whole' : 'start')).reduce(either);
  return found(direct) ? direct : run(singular(word), 'typo');
}

/** Scores for words that belong together: "bottom sheet", "ten ten", "air bnb", "e-commerce". */
function lookUpPhrase(words: string[], unfinished: boolean): number[] {
  const typed = joined(words);
  return index.map(({ fields }) =>
    weigh(
      fields.map((f) => ({
        score: f.score,
        fit: f.phrases.some((p) => p === typed || singular(p) === singular(typed))
          ? 1
          : unfinished && typed.length > SHORT && f.phrases.some((p) => p.startsWith(typed))
            ? START
            : 0,
      })),
    ),
  );
}

/** Every word has to be found; words that make a known phrase may be found as one. */
function lookUp(words: string[], unfinished: boolean): number[] {
  let all = index.map(() => 1);
  let i = 0;
  while (i < words.length) {
    const most = Math.min(4, words.length - i);
    let length = 1;
    let scores: number[] | null = null;
    for (let n = most; n > 0 && !scores; n--) {
      const part = words.slice(i, i + n);
      const meaning = part.filter((w) => !isFiller(w));
      // "to do" is a phrase, but "in a" isn't the start of one.
      const phrase = lookUpPhrase(part, unfinished && i + n === words.length && meaning.length > 0);
      const isPhrase = found(phrase);
      if (n > 1 && !isPhrase) continue;
      length = n;
      const apart = meaning.length ? meaning.map(lookUpWord).reduce(weakest) : phrase;
      // One word that is only filler says nothing.
      if (n > 1 || meaning.length) scores = either(phrase, apart).map((s) => s * n);
    }
    if (scores) all = both(all, scores);
    i += length;
  }
  return all;
}

/**
 * The animations that match everything typed, best first, then in gallery
 * order. Nothing for an empty query. Quick enough to call on every key.
 */
export function searchDemos(query: string): Demo[] {
  const words = wordsOf(query.replace(/^\s*how to (do|make|build|create)\b/i, ''));
  if (!words.length) return [];
  const unfinished = !/\s$/.test(query);
  const last = words[words.length - 1];

  let scores: number[];
  if (words.every(isFiller)) {
    // "to do" is a phrase; "a" is on its way to "airbnb".
    scores = lookUpPhrase(words, false);
    if (!found(scores)) scores = words.map(lookUpWord).reduce(both);
  } else {
    scores = lookUp(words, unfinished);
    // The start of a word that says nothing yet ("cards wi…") shouldn't empty the screen.
    const partial = words.length > 1 && unfinished && (last.length <= SHORT || FILLER_WORDS.some((w) => w.startsWith(last)));
    if (partial && !found(scores)) scores = lookUp(words.slice(0, -1), false);
  }

  // Somebody who types "corner" wants Corner, not every round corner in the descriptions.
  const named = index.some((e) => e.app === joined(words));
  return index
    .map((entry, i) => ({ demo: entry.demo, score: scores[i], at: i }))
    .filter((r) => r.score > (named ? SCORE.description * 1.5 * words.length : 0))
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .map((r) => r.demo);
}

/** "mrmr: local communities" is mrmr. */
function shortName(app: string): string {
  return app.split(':')[0];
}
