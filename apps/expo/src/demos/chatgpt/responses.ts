/**
 * Canned hipster-ipsum replies. Nothing goes over the network; the demo
 * streams one of these back word by word as if it came from a model.
 */

export type Block =
  | { kind: 'paragraph'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'bullet'; text: string };

export type Reply = Block[];

const GREETINGS: Reply[] = [
  [{ kind: 'paragraph', text: 'Hey! 👋😊 How’s it going?' }],
  [{ kind: 'paragraph', text: 'Hi there! ☕️ Freshly pour-overed and ready. What’s on your mind?' }],
  [{ kind: 'paragraph', text: 'Hello! 🌿 Artisanal, small-batch help, coming right up. What can I do for you?' }],
];

const LONG: Reply[] = [
  [
    { kind: 'paragraph', text: 'Great question. Here’s the short version, hand-crafted and ethically sourced:' },
    { kind: 'heading', text: 'The gist' },
    {
      kind: 'paragraph',
      text: 'Fixie tote bag ethical, single-origin coffee kale chips mumblecore. Schlitz post-ironic tilde, chambray echo park semiotics before they sold out. Vinyl sriracha raw denim, try-hard hammock gastropub.',
    },
    { kind: 'heading', text: 'What to do next' },
    { kind: 'bullet', text: 'Start small: a cold-pressed MVP, iterated over a flat white.' },
    { kind: 'bullet', text: 'Lean into the craft beer energy — polaroid, kombucha, banjo.' },
    { kind: 'bullet', text: 'Ship it before it’s mainstream, then retro it on a typewriter.' },
    {
      kind: 'paragraph',
      text: 'Want me to turn this into a step-by-step plan, or keep it as loose as a thrifted flannel?',
    },
  ],
  [
    {
      kind: 'paragraph',
      text: 'Honestly? Lumbersexual meditation bitters, chillwave yr cronut keffiyeh. Succulents pickled gentrify, cold-pressed narwhal portland austin.',
    },
    {
      kind: 'paragraph',
      text: 'A few things worth keeping in mind, though. Edison bulb man braid air plant, put a bird on it sustainable messenger bag. Taxidermy shoreditch blue bottle, migas williamsburg leggings authentic.',
    },
    { kind: 'bullet', text: 'Pour-over first, opinions second.' },
    { kind: 'bullet', text: 'Locally foraged, never over-engineered.' },
    { kind: 'bullet', text: 'Keep the vinyl warm and the scope small.' },
    { kind: 'paragraph', text: 'If you share a bit more context, I can get way more specific. 🎧' },
  ],
  [
    { kind: 'paragraph', text: 'Here’s how I’d think about it:' },
    { kind: 'heading', text: '1. Set the mood' },
    {
      kind: 'paragraph',
      text: 'Bicycle rights flexitarian forage, VHS listicle franzen godard. Jean shorts shabby chic hexagon, tacos poke umami asymmetrical.',
    },
    { kind: 'heading', text: '2. Pick your tools' },
    {
      kind: 'paragraph',
      text: 'Copper mug slow-carb heirloom, hot chicken typewriter craft beer selvage. Mixtape enamel pin lomo, offal readymade microdosing helvetica.',
    },
    { kind: 'heading', text: '3. Make it yours' },
    {
      kind: 'paragraph',
      text: 'Distillery ugh coloring book, normcore palo santo vexillologist. Unicorn subway tile tattooed, la croix fanny pack waistcoat.',
    },
    { kind: 'paragraph', text: 'That’s the whole recipe. Small batch, big flavour. ✨' },
  ],
];

const GREETING = /^(hi|hey|hello|yo|sup|hiya|howdy|gm|good (morning|afternoon|evening))\b[\s!.?]*$/i;

let longIndex = 0;

export function pickReply(prompt: string): Reply {
  const p = prompt.trim();
  if (GREETING.test(p) || p.length <= 3) {
    return GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
  }
  const reply = LONG[longIndex % LONG.length];
  longIndex += 1;
  return reply;
}

/** A reply's words, in order, tagged with the block they belong to. */
export type Token = { block: number; word: string };

export function tokenize(reply: Reply): Token[] {
  const tokens: Token[] = [];
  reply.forEach((b, block) => {
    const words = b.text.split(/(?<=\s)/); // keep trailing spaces on each word
    for (const word of words) tokens.push({ block, word });
  });
  return tokens;
}

export function plainText(reply: Reply): string {
  return reply
    .map((b) => (b.kind === 'bullet' ? `• ${b.text}` : b.text))
    .join('\n\n');
}
