export type Turn = { id: string; ask: string; reply?: string };

export const conversation: Turn[] = [
  {
    id: '1',
    ask: 'Springs or timing curves?',
    reply:
      'Springs, for anything a finger can touch. A curve has to know how long it will take before it starts, and a finger never tells you. Curves still earn their keep for fades, where nobody is holding on to the thing.',
  },
  {
    id: '2',
    ask: 'HARD DISAGREE',
    reply:
      'That’s fair. Curves give you the same result every time, which matters when several things have to land together. If you’re choreographing an intro rather than answering a gesture, a curve might be the safer bet.',
  },
  {
    id: '3',
    ask: 'What are you',
    reply:
      'I’m a language model, so I don’t have a favourite. I can tell you what tends to hold up: if it can be interrupted, use a spring and hand it the speed it already had.',
  },
  {
    id: '4',
    ask: 'You know what I meant',
    reply:
      'I do. You’re leaning towards curves because you can write the number down and point at it in a review. Fair enough. You can write a spring down too: how long it feels, and how much it bounces.',
  },
  {
    id: '5',
    ask: 'So how was this blob made',
    reply:
      'One circle and one shader. The clouds are noise looked up through more noise, drifting slowly. The stretch is the distance between your finger and a point that is always a little late getting to it. There is no picture anywhere, so it stays sharp at both sizes.',
  },
  {
    id: '6',
    ask: 'Ok',
    reply: 'If you’d like to take anything else apart, whether it’s the springs, the shader or the keyboard, just ask!',
  },
];

const REPLIES = [
  'Good question. Give the orb a tug while you think about it, it doesn’t mind.',
  'I’d try the simplest version first and see whether anybody notices.',
  'Yes, with one catch: it has to feel right under a thumb, not just look right in a recording.',
];

export function replyTo(n: number) {
  return REPLIES[n % REPLIES.length];
}
