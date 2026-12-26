/**
 * The falling emoji: equal discs that turn, bounce, rub against each other and
 * roll off the ends of one ledge (the bar, or the goals card while it is open).
 * Speeds are in points per second, fitted to the recording frame by frame.
 */

/** Half the gap two resting emoji keep between their middles. */
export const RADIUS = 16.6;
/** How far a resting emoji's middle sits above the ledge. */
export const REST = 17.4;
export const GRAVITY = 1870;
/** The most there can be at once; the oldest makes room. */
export const MOST = 64;

/** One tick of the simulation, in seconds. */
const TICK = 1 / 120;
const ROUNDS = 8;
/** What a fast landing keeps of its speed. A slow one keeps nothing. */
const BOUNCE = 0.355;
/** Two emoji meeting keep less than one hitting the ledge, or every landing would clear the bar. */
const SOFTER = 0.25;
const DEAD_BELOW = 420;
const LIVELY_FROM = 900;
const GRIP = 0.55;
/** What rolling along the ledge costs, in points per second per second. Round things roll further. */
const ROLL_DRAG = 45;
const LUMPY_DRAG = 75;
/** Speeds that count as lying still, and for how long before the clock stops. */
const STILL = 5;
const STILL_FOR = 0.35;
/** Further than the ledge could ever glide between two frames: it is somewhere else now. */
const JUMP = 90;

export type Body = {
  id: number;
  /** Which emoji, by its place in the sprite sheet. */
  kind: number;
  round: boolean;
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  /** Where it was a tick ago, to draw between ticks. */
  lastX: number;
  lastY: number;
  lastAngle: number;
  /** Below the ledge when the ledge jumped over it: falls past everything. */
  ghost: boolean;
  /** Has touched something hard since it was dropped. */
  landed: boolean;
};

export type World = {
  bodies: Body[];
  width: number;
  height: number;
  /** Sideways gravity: what tilting the phone does. */
  tilt: number;
  /** The ledge: its height and its two ends. */
  ledge: number;
  left: number;
  right: number;
  /** Time not simulated yet. */
  owed: number;
  still: number;
  nextId: number;
  /** The emoji under the finger, and where the finger wants it. */
  held: number;
  holdX: number;
  holdY: number;
};

type Contact = {
  a: Body;
  /** Null for the ledge. */
  b: Body | null;
  /** From b towards a. */
  nx: number;
  ny: number;
  /** The speed the two should part at. */
  part: number;
  push: number;
  rub: number;
};

export function makeWorld(width: number, height: number): World {
  'worklet';
  return {
    bodies: [],
    width,
    height,
    tilt: 0,
    ledge: height,
    left: 0,
    right: width,
    owed: 0,
    still: 0,
    nextId: 1,
    held: -1,
    holdX: 0,
    holdY: 0,
  };
}

export function drop(w: World, kind: number, round: boolean, x: number, drift: number, spin: number, angle: number) {
  'worklet';
  if (w.bodies.length >= MOST) w.bodies.shift();
  w.bodies.push({
    id: w.nextId++,
    kind,
    round,
    x,
    y: -30,
    angle,
    vx: drift,
    vy: 0,
    spin,
    lastX: x,
    lastY: -30,
    lastAngle: angle,
    ghost: false,
    landed: false,
  });
  w.still = 0;
}

/** Puts the ledge somewhere else at once. Whatever it jumped over loses its footing. */
function jumpLedge(w: World, y: number) {
  'worklet';
  w.ledge = y;
  for (const b of w.bodies) b.ghost = b.y > y - REST * 0.3;
  w.still = 0;
}

/** The emoji nearest to a point, or -1 if none is within reach. */
export function bodyAt(w: World, x: number, y: number, reach: number) {
  'worklet';
  let best = reach;
  let id = -1;
  for (const b of w.bodies) {
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < best) {
      best = d;
      id = b.id;
    }
  }
  return id;
}

function bounce(speed: number) {
  'worklet';
  const k = Math.min(1, Math.max(0, (speed - DEAD_BELOW) / (LIVELY_FROM - DEAD_BELOW)));
  return speed * BOUNCE * k;
}

function touch(list: Contact[], a: Body, b: Body | null, nx: number, ny: number) {
  'worklet';
  const closing = b ? (b.vx - a.vx) * nx + (b.vy - a.vy) * ny : -(a.vx * nx + a.vy * ny);
  list.push({ a, b, nx, ny, part: closing > 0 ? bounce(closing) * (b ? SOFTER : 1) : 0, push: 0, rub: 0 });
  return closing;
}

/** One tick. Returns the speed of the hardest first landing in it. */
function tick(w: World) {
  'worklet';
  const { bodies, left, right, ledge } = w;
  const R2 = RADIUS * 2;
  let hardest = 0;

  for (const b of bodies) {
    b.lastX = b.x;
    b.lastY = b.y;
    b.lastAngle = b.angle;
    if (b.id === w.held) {
      // Follows the finger with the speed it needs, so letting go throws it.
      const k = 0.3 / TICK;
      b.vx = Math.max(-2600, Math.min(2600, (w.holdX - b.x) * k));
      b.vy = Math.max(-2600, Math.min(2600, (w.holdY - b.y) * k));
      b.spin *= 0.97;
    } else {
      b.vx += w.tilt * TICK;
      b.vy += GRAVITY * TICK;
    }
    b.x += b.vx * TICK;
    b.y += b.vy * TICK;
    b.angle += b.spin * TICK;
  }

  // Sorted by x they only have to be checked against their near neighbours.
  const n = bodies.length;
  const order = bodies.slice().sort((p, q) => p.x - q.x);
  const contacts: Contact[] = [];

  for (let i = 0; i < n; i++) {
    const a = order[i];
    if (a.ghost) continue;

    if (a.x >= left && a.x <= right) {
      if (a.lastY < ledge - REST * 0.3 && a.y > ledge - REST) {
        a.y = ledge - REST;
        const hit = touch(contacts, a, null, 0, -1);
        if (!a.landed) {
          a.landed = true;
          hardest = Math.max(hardest, hit);
        }
      }
    } else {
      // Past an end it pivots about the corner and tips off.
      const cx = a.x < left ? left : right;
      const dx = a.x - cx;
      const dy = a.y - ledge;
      const d = Math.hypot(dx, dy);
      if (d < REST && d > 0.01) {
        const nx = dx / d;
        const ny = dy / d;
        a.x = cx + nx * REST;
        a.y = ledge + ny * REST;
        touch(contacts, a, null, nx, ny);
      }
    }

    for (let j = i + 1; j < n; j++) {
      const b = order[j];
      if (b.x - a.x >= R2) break;
      if (b.ghost) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= R2 * R2) continue;
      const d = Math.sqrt(d2);
      const nx = d > 0.01 ? dx / d : 0;
      const ny = d > 0.01 ? dy / d : -1;
      touch(contacts, a, b, nx, ny);
      if (!a.landed || !b.landed) {
        a.landed = true;
        b.landed = true;
      }
    }
  }

  // Equal masses of 1; a disc's turning inertia is half its radius squared.
  for (let round = 0; round < ROUNDS; round++) {
    for (const c of contacts) {
      const { a, b, nx, ny } = c;
      const bvx = b ? b.vx : 0;
      const bvy = b ? b.vy : 0;
      const share = b ? 0.5 : 1;
      const parting = (a.vx - bvx) * nx + (a.vy - bvy) * ny;
      const push = Math.max(0, c.push + (c.part - parting) * share);
      const dp = push - c.push;
      c.push = push;
      a.vx += nx * dp;
      a.vy += ny * dp;
      if (b) {
        b.vx -= nx * dp;
        b.vy -= ny * dp;
      }

      const tx = -ny;
      const ty = nx;
      const slip =
        (a.vx - (b ? b.vx : 0)) * tx + (a.vy - (b ? b.vy : 0)) * ty - RADIUS * (a.spin + (b ? b.spin : 0));
      const most = GRIP * c.push;
      const rub = Math.max(-most, Math.min(most, c.rub - slip / (b ? 6 : 3)));
      const dr = rub - c.rub;
      c.rub = rub;
      a.vx += tx * dr;
      a.vy += ty * dr;
      a.spin -= (2 * dr) / RADIUS;
      if (b) {
        b.vx -= tx * dr;
        b.vy -= ty * dr;
        b.spin -= (2 * dr) / RADIUS;
      }
    }
  }

  for (const { a, b } of contacts) {
    if (b) continue;
    const cost = (a.round ? ROLL_DRAG : LUMPY_DRAG) * TICK;
    const speed = Math.abs(a.vx);
    if (speed > 0) {
      const kept = Math.max(0, speed - cost) / speed;
      a.vx *= kept;
      a.spin *= kept;
    }
  }

  // Ease apart what still overlaps.
  for (let round = 0; round < 3; round++) {
    for (const { a, b } of contacts) {
      if (!b) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.max(0.01, Math.hypot(dx, dy));
      const deep = R2 - 0.25 - d;
      if (deep <= 0) continue;
      const k = (deep * 0.25) / d;
      a.x += dx * k;
      a.y += dy * k;
      b.x -= dx * k;
      b.y -= dy * k;
    }
    for (const { a, b } of contacts) {
      if (!b && a.x >= left && a.x <= right && a.y > ledge - REST) a.y = ledge - REST;
    }
  }
  return hardest;
}

/**
 * Moves the world on by `dt` seconds in fixed ticks. `ledge` is where the
 * ledge has got to: it carries what lies on it, unless it has jumped. Returns whether anything still
 * moves, and the speed of the hardest first landing.
 */
export function advance(w: World, dt: number, ledge: number) {
  'worklet';
  if (Math.abs(ledge - w.ledge) > JUMP) jumpLedge(w, ledge);
  else if (ledge !== w.ledge) {
    for (const b of w.bodies) {
      // Riding up or down with it.
      const riding = !b.ghost && b.x >= w.left && b.x <= w.right && Math.abs(b.y - (w.ledge - REST)) < 3;
      if (riding || (!b.ghost && b.y < w.ledge && b.y > ledge - REST)) {
        b.y = Math.min(b.y + ledge - w.ledge, ledge - REST);
        b.lastY = b.y;
      }
    }
    w.ledge = ledge;
    w.still = 0;
  }

  w.owed += dt;
  let hardest = 0;
  while (w.owed >= TICK) {
    w.owed -= TICK;
    hardest = Math.max(hardest, tick(w));
  }

  w.bodies = w.bodies.filter((b) => b.y < w.height + 40 && b.x > -40 && b.x < w.width + 40);
  if (w.held >= 0 && !w.bodies.some((b) => b.id === w.held)) w.held = -1;

  let moving = w.held >= 0;
  for (const b of w.bodies) {
    if (moving) break;
    moving = Math.abs(b.x - b.lastX) + Math.abs(b.y - b.lastY) > STILL * TICK || Math.abs(b.spin) * RADIUS > STILL * 2;
  }
  w.still = moving ? 0 : w.still + dt;
  const awake = w.bodies.length > 0 && w.still < STILL_FOR;
  if (!awake) {
    w.owed = 0;
    for (const b of w.bodies) {
      b.vx = 0;
      b.vy = 0;
      b.spin = 0;
      b.lastX = b.x;
      b.lastY = b.y;
      b.lastAngle = b.angle;
    }
  }
  return { awake, hardest };
}
