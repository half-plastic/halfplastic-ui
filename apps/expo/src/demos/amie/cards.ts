/**
 * The to-dos and where each one hangs when the screen opens: the middle of the
 * card, which way it is turned (in degrees), and how it drifts and turns per
 * second. Read off one frame of the recording on a 402 by 751 field (the screen
 * down to the button), from the bottom card to the top one.
 */
export type Todo = {
  title: string;
  time: string;
  x: number;
  y: number;
  turn: number;
  vx: number;
  vy: number;
  spin: number;
};

export const FIELD = { width: 402, height: 751 };

const todo = (title: string, time: string, x: number, y: number, turn: number, vx: number, vy: number, spin: number): Todo => ({
  title,
  time,
  x,
  y,
  turn,
  vx,
  vy,
  spin,
});

export const TODOS: Todo[] = [
  todo('Brunch with Jonas', '20:00', 62, 112, -62, 2, -2, 3),
  todo('Brunch with Jonas', '19:00', 100, 130, -85, 1, 2, -2),
  todo('Hang with friends', '19:00', 170, 50, -12, -7, 2, 20),
  todo('Build something fun', '14:00', 150, 180, 42, 1, -1, -5),
  todo('Build something fun', '10:00', 112, 113, -5, -1, 1, 2),
  todo('Build something fun', '08:00', 140, 160, -60, 0, 2, -4),
  todo('Bake a cake', '16:00', 88, 226, 27, 0, -1, 4),
  todo('Buy a new car', '12:00', 93, 194, 227, 1, 1, -4),
  todo('Build something fun', '11:00', 179, 93, -83, -7, 3, -16),
  todo('Meet with Mila', '14:00', 320, 233, 200, -2, 1, 4),
  todo('Write plan for diversity', '20:00', 273, 135, 88, -3, -1, 13),
  todo('Sign up for Amie', '19:00', 204, 380, 253, 0, 0, 0),
  todo('Mountain hike', '11:00', 279, 343, 55, -11, 13, 4),
  todo('Sign up for Amie', '08:00', 173, 347, 248, 13, 23, 24),
  todo('Mountain hike', '16:00', 305, 550, -4, 0, 1, 0),
  todo('Buy a new car', '20:00', 100, 552, -17, 0, 1, 4),
  todo('Meet with Mila', '17:00', 140, 532, 200, 1, 0, 1),
  todo('Sign up for Amie', '08:00', 51, 492, -42, 14, 22, 11),
  todo('Sign up for Amie', '14:00', 262, 702, 22, -1, 0, 1),
  todo('Meet with Mila', '08:00', 350, 672, 52, -3, 1, 1),
];

/** What pops out of a ticked box. The app uses the system's own emoji for these. */
export const TREATS = ['🦄', '🧠', '🎒', '🧐', '🍓', '💜', '🚀', '🎈', '🪩', '🍒'];
