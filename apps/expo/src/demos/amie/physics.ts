/**
 * Cards in a weightless room. Nothing pulls them down and they pass over each
 * other: they drift, turn, lose a little speed, and only the walls push back.
 * A wall gives a little, takes most of the speed that ran into it, and its grip
 * turns a slide into a tumble. Points and seconds throughout.
 */

/** One tick of the simulation, in seconds. */
export const TICK = 1 / 120;
/** The share of its speed a drifting card loses per second. */
const DRAG = 0.11;
const BOUNCE = 0.3;
/** Slower than this a wall simply stops a card. */
const DEAD_BELOW = 40;
const GRIP = 0.45;
/** How much of what sticks out through a wall is taken back each tick: fast cards sink in a little. */
const GIVE = 0.14;
/** The room is a little larger than the screen, so corners slip over its edge. Its floor is the button. */
const ROOM = { side: 9, top: 9 };
/** How closely a held card follows the finger, and the fastest it may go. */
const PULL = 0.22;
const FASTEST = 3200;
/** A held card stops swinging around the finger, by this much each tick. */
const SETTLE = 0.982;
/** Speeds that count as hanging still, in points and radians per second. */
const STILL = 0.6;
const STILL_TURN = 0.008;
/** How quickly the cards sail into place when the screen opens. */
const ARRIVE = 0.3;

export type Body = {
  x: number;
  y: number;
  turn: number;
  vx: number;
  vy: number;
  spin: number;
  /** Where it was a tick ago, to draw between ticks. */
  lastX: number;
  lastY: number;
  lastTurn: number;
  halfWidth: number;
  halfHeight: number;
  /** While the screen opens: seconds until it sets off, and how far it still has to come. */
  wait: number;
  below: number;
  twist: number;
};

export type World = {
  bodies: Body[];
  width: number;
  floor: number;
  radius: number;
  /** Time not simulated yet. */
  owed: number;
  /** The held card, the spot on it that was grabbed, and where the finger is. */
  held: number;
  gripX: number;
  gripY: number;
  holdX: number;
  holdY: number;
};

/** One wall: a card may go no further than `at` along (nx, ny), which points out of the room. */
function wall(w: World, b: Body, nx: number, ny: number, at: number) {
  'worklet';
  const cos = Math.cos(b.turn);
  const sin = Math.sin(b.turn);
  const hx = b.halfWidth - w.radius;
  const hy = b.halfHeight - w.radius;
  const inertia = (b.halfWidth * b.halfWidth + b.halfHeight * b.halfHeight) / 3;
  let deepest = 0;
  let hit = 0;
  for (let i = 0; i < 4; i++) {
    const cx = i < 2 ? hx : -hx;
    const cy = i % 2 ? hy : -hy;
    // The corner is round: it touches at the point furthest out.
    const rx = cx * cos - cy * sin + nx * w.radius;
    const ry = cx * sin + cy * cos + ny * w.radius;
    const deep = (b.x + rx) * nx + (b.y + ry) * ny - at;
    if (deep <= 0) continue;
    deepest = Math.max(deepest, deep);

    const out = (b.vx - b.spin * ry) * nx + (b.vy + b.spin * rx) * ny;
    if (out <= 0) continue;
    hit = Math.max(hit, out);
    const armN = rx * ny - ry * nx;
    const push = (out * (1 + (out > DEAD_BELOW ? BOUNCE : 0))) / (1 + (armN * armN) / inertia);
    b.vx -= nx * push;
    b.vy -= ny * push;
    b.spin -= (armN * push) / inertia;

    const tx = -ny;
    const ty = nx;
    const slip = (b.vx - b.spin * ry) * tx + (b.vy + b.spin * rx) * ty;
    const armT = rx * ty - ry * tx;
    const most = GRIP * push;
    const rub = Math.max(-most, Math.min(most, slip / (1 + (armT * armT) / inertia)));
    b.vx -= tx * rub;
    b.vy -= ty * rub;
    b.spin -= (armT * rub) / inertia;
  }
  b.x -= nx * deepest * GIVE;
  b.y -= ny * deepest * GIVE;
  return hit;
}

/** Pulls the grabbed spot towards the finger. The rest of the card swings after it. */
function follow(w: World, b: Body) {
  'worklet';
  const cos = Math.cos(b.turn);
  const sin = Math.sin(b.turn);
  const rx = w.gripX * cos - w.gripY * sin;
  const ry = w.gripX * sin + w.gripY * cos;
  const inertia = (b.halfWidth * b.halfWidth + b.halfHeight * b.halfHeight) / 3;
  let wantX = ((w.holdX - b.x - rx) * PULL) / TICK;
  let wantY = ((w.holdY - b.y - ry) * PULL) / TICK;
  const speed = Math.hypot(wantX, wantY);
  if (speed > FASTEST) {
    wantX *= FASTEST / speed;
    wantY *= FASTEST / speed;
  }
  // The push that gives the grabbed spot exactly the wanted speed: a 2 by 2 system.
  const gapX = wantX - (b.vx - b.spin * ry);
  const gapY = wantY - (b.vy + b.spin * rx);
  const a = 1 + (ry * ry) / inertia;
  const d = 1 + (rx * rx) / inertia;
  const c = -(rx * ry) / inertia;
  const det = a * d - c * c;
  const px = (gapX * d - gapY * c) / det;
  const py = (gapY * a - gapX * c) / det;
  b.vx += px;
  b.vy += py;
  b.spin = (b.spin + (rx * py - ry * px) / inertia) * SETTLE;
}

/** One tick. Returns how hard the hardest knock against a wall was. */
function tick(w: World) {
  'worklet';
  let hardest = 0;
  const keep = 1 - DRAG * TICK;
  const arrive = 1 - TICK / ARRIVE;
  for (let i = 0; i < w.bodies.length; i++) {
    const b = w.bodies[i];
    b.lastX = b.x;
    b.lastY = b.y + b.below;
    b.lastTurn = b.turn + b.twist;
    if (i === w.held) follow(w, b);
    else {
      b.vx *= keep;
      b.vy *= keep;
      b.spin *= keep;
    }
    b.x += b.vx * TICK;
    b.y += b.vy * TICK;
    b.turn += b.spin * TICK;
    hardest = Math.max(
      hardest,
      wall(w, b, -1, 0, ROOM.side),
      wall(w, b, 1, 0, w.width + ROOM.side),
      wall(w, b, 0, -1, ROOM.top),
      wall(w, b, 0, 1, w.floor),
    );
    if (b.wait > 0) b.wait -= TICK;
    else if (b.below !== 0) {
      b.below = Math.abs(b.below) < 0.05 ? 0 : b.below * arrive;
      b.twist = b.below === 0 ? 0 : b.twist * arrive;
    }
  }
  return hardest;
}

/** Moves the room on by `dt` seconds in fixed ticks. Returns whether anything still moves, and the hardest knock. */
export function advance(w: World, dt: number) {
  'worklet';
  w.owed += dt;
  let hardest = 0;
  while (w.owed >= TICK) {
    w.owed -= TICK;
    hardest = Math.max(hardest, tick(w));
  }
  let awake = w.held >= 0;
  for (const b of w.bodies) {
    if (awake) break;
    awake = b.below !== 0 || Math.hypot(b.vx, b.vy) > STILL || Math.abs(b.spin) > STILL_TURN;
  }
  if (!awake) w.owed = 0;
  return { awake, hardest };
}
