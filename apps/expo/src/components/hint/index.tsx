import { Canvas, Group, Path, rect, Skia, Text, useFont } from '@shopify/react-native-skia';
import { createContext, use, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { HOME_BLUE } from '@/components/home-button/constants';

/**
 * Hints are only shown inside the gallery's demo route. Anywhere else, such as
 * a temporary route for recording a preview, there are none.
 */
export const HintsOn = createContext(false);

/** Called by every hint as it mounts, so the route knows that this demo has any. */
export const HintsHere = createContext<(() => void) | null>(null);

/** The home button's blue, deeper on light pages and paler on dark ones, with an outline like a sticker's. */
const INK = {
  light: { ink: '#0A97EE', edge: '#FFFFFF' },
  dark: { ink: '#63CCFF', edge: '#0B1116' },
} as const;

const SIZE = 25;
const LINE = 25;
const EDGE = 6;
const STROKE = 3.2;
/** Room round the drawing for its outline. */
const PAD = 12;
/** What the arrow keeps from the words, and from what it points at. */
const FROM_WORDS = 7;
const FROM_TARGET = 5;
const HEAD = 11;

const OUT = Easing.bezier(0.23, 1, 0.32, 1);
const SWAY = Easing.inOut(Easing.sin);

type Point = { x: number; y: number };

type Common = {
  /** Turn it off as soon as they have done it, or anything that shows they don't need it. */
  show: boolean;
  /** Two or three words in lower case. `\n` starts a second line. */
  text: string;
  /** What the page is like behind it. For a photo, whichever reads better. */
  on?: keyof typeof INK;
  /** How long after `show` it starts writing, in ms: the page gets to be seen first. */
  after?: number;
};

type HintProps = Common & {
  /** The tip of the arrow, in the coordinates of the view this is put in. */
  at: Point;
  /** From there to the middle of the words. */
  words: Point;
  /** How far the arrow bows to one side: 0 is straight, 0.3 plenty, negative the other way. */
  bend?: number;
};

/** A few handwritten words with an arrow to the thing they are about. */
export function Hint({ show, after = 900, ...rest }: HintProps) {
  const up = useShown(show, after);
  return up ? <Drawing {...rest} /> : null;
}

type SwipeHintProps = Common & {
  /** The middle of the arrow. The words sit above it, or beside it when it is upright. */
  at: Point;
  way: 'left' | 'right' | 'up' | 'down';
  length?: number;
};

const WAYS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] } as const;

/** The same, for a drag: the arrow is the way to go. */
export function SwipeHint({ show, after = 900, at, way, length = 84, ...rest }: SwipeHintProps) {
  const up = useShown(show, after);
  if (!up) return null;
  const [x, y] = WAYS[way];
  return <Drawing {...rest} at={{ x: at.x + (x * length) / 2, y: at.y + (y * length) / 2 }} words={{ x: 0, y: 0 }} run={{ x: x * length, y: y * length }} bend={0.1} />;
}

/** For tilting: a phone that rocks from side to side. `at` is the middle of it. */
export function TiltHint({ show, after = 900, at, text, on = 'light' }: Common & { at: Point }) {
  const up = useShown(show, after);
  const still = useReducedMotion();
  const lean = useSharedValue(0);
  useEffect(() => {
    if (!up || still) return;
    lean.set(withDelay(300, withRepeat(withSequence(withTiming(1, { duration: 520, easing: SWAY }), withTiming(-1, { duration: 1040, easing: SWAY }), withTiming(0, { duration: 520, easing: SWAY })), -1)));
    return () => lean.set(0);
  }, [up, still, lean]);
  const rock = useAnimatedStyle(() => ({ transform: [{ rotate: `${lean.get() * 24}deg` }] }));
  if (!up) return null;
  return (
    <>
      <Animated.View {...quiet} entering={FadeIn.duration(220)} exiting={FadeOut.duration(160)} style={[styles.badge, { left: at.x - BADGE / 2, top: at.y - BADGE / 2 }]}>
        <Animated.View style={rock}>
          <Icon sf="iphone.gen3" ion="phone-portrait" size={30} color="#FFFFFF" weight="medium" />
        </Animated.View>
      </Animated.View>
      <Drawing text={text} on={on} at={at} words={{ x: 0, y: BADGE / 2 + 24 }} bare />
    </>
  );
}

const BADGE = 58;
const quiet = { pointerEvents: 'none', accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

function useShown(show: boolean, after: number) {
  const on = use(HintsOn);
  const here = use(HintsHere);
  useEffect(() => here?.(), [here]);
  const [due, setDue] = useState(false);
  const wanted = on && show;
  useEffect(() => {
    if (!wanted) return;
    const id = setTimeout(() => setDue(true), after);
    return () => {
      clearTimeout(id);
      setDue(false);
    };
  }, [wanted, after]);
  return wanted && due;
}

type DrawingProps = {
  text: string;
  on?: keyof typeof INK;
  at: Point;
  words: Point;
  bend?: number;
  /** A swipe's arrow: this long, ending at `at`, with the words beside it. */
  run?: Point;
  /** Only the words. */
  bare?: boolean;
};

function Drawing({ text, on = 'light', at, words, bend = 0.22, run, bare = false }: DrawingProps) {
  const font = useFont(require('@/assets/hint/GochiHand.ttf'), SIZE);
  const still = useReducedMotion();
  const wrote = useSharedValue(still ? 1 : 0);
  const drew = useSharedValue(still ? 1 : 0);
  const nudge = useSharedValue(0);
  const ready = font !== null;

  useEffect(() => {
    if (!ready || still) return;
    wrote.set(withTiming(1, { duration: 60 + text.length * 26, easing: Easing.linear }));
    drew.set(withDelay(60 + text.length * 26, withTiming(1, { duration: 380, easing: OUT })));
    // Then it leans towards what it means, now and again.
    nudge.set(withDelay(1500, withRepeat(withSequence(withTiming(1, { duration: 260, easing: OUT }), withTiming(0, { duration: 520, easing: SWAY }), withDelay(1100, withTiming(0, { duration: 1 }))), -1)));
  }, [ready, still, text, wrote, drew, nudge]);

  const lines = text.split('\n');
  const widths = lines.map((line) => font?.measureText(line).width ?? 0);
  const shape = plan(Math.max(1, ...widths), lines.length * LINE, words, bend, run);
  const { box } = shape;

  const written = useDerivedValue(() => rect(0, 0, box.width * wrote.get(), box.height));
  const line = useDerivedValue(() => Math.min(1, drew.get() * 1.35));
  const head = useDerivedValue(() => Math.max(0, drew.get() * 3.9 - 2.9));
  const headShown = useDerivedValue(() => (head.get() > 0 ? 1 : 0));
  const lineShown = useDerivedValue(() => (line.get() > 0 ? 1 : 0));
  const lean = useAnimatedStyle(() => ({ transform: [{ translateX: nudge.get() * shape.toward.x * 5 }, { translateY: nudge.get() * shape.toward.y * 5 }] }));
  if (!font) return null;

  const { ink, edge } = INK[on];
  const pen = { style: 'stroke', strokeCap: 'round', strokeJoin: 'round' } as const;
  const letters = (outline: boolean) =>
    lines.map((said, i) => (
      <Text
        key={i}
        font={font}
        text={said}
        x={shape.text.x - widths[i] / 2}
        y={shape.text.y - ((lines.length - 1) * LINE) / 2 + i * LINE + SIZE * 0.27}
        color={outline ? edge : ink}
        {...(outline ? { ...pen, strokeWidth: EDGE } : null)}
      />
    ));

  return (
    <Animated.View {...quiet} exiting={FadeOut.duration(160)} style={[styles.box, { left: at.x + box.x, top: at.y + box.y, width: box.width, height: box.height }]}>
      <Animated.View style={[StyleSheet.absoluteFill, bare ? null : lean]}>
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          {[true, false].map((outline) => (
            <Group key={String(outline)}>
              {bare ? null : (
                <>
                  <Path path={shape.line} end={line} opacity={lineShown} color={outline ? edge : ink} {...pen} strokeWidth={outline ? STROKE + EDGE : STROKE} />
                  <Path path={shape.head} end={head} opacity={headShown} color={outline ? edge : ink} {...pen} strokeWidth={outline ? STROKE + EDGE : STROKE} />
                </>
              )}
              <Group clip={written}>{letters(outline)}</Group>
            </Group>
          ))}
        </Canvas>
      </Animated.View>
    </Animated.View>
  );
}

/** Lays the words and the arrow out round the target, which is at 0, 0, and measures the box they need. */
function plan(width: number, height: number, words: Point, bend: number, run?: Point) {
  const half = { x: width / 2, y: height / 2 };
  let from: Point;
  let to: Point;
  let text = words;
  if (run) {
    from = { x: -run.x, y: -run.y };
    to = { x: 0, y: 0 };
    text = run.x !== 0 ? { x: -run.x / 2, y: -half.y - 12 } : { x: half.x + 18, y: -run.y / 2 };
  } else {
    const far = Math.max(1, Math.hypot(words.x, words.y));
    const u = { x: words.x / far, y: words.y / far };
    // Out of the words' box on the side that faces the target.
    const reach = Math.min(u.x === 0 ? Infinity : (half.x + FROM_WORDS) / Math.abs(u.x), u.y === 0 ? Infinity : (half.y + FROM_WORDS) / Math.abs(u.y));
    from = { x: words.x - u.x * reach, y: words.y - u.y * reach };
    to = { x: u.x * FROM_TARGET, y: u.y * FROM_TARGET };
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const long = Math.max(1, Math.hypot(dx, dy));
  const via = { x: (from.x + to.x) / 2 - dy * bend, y: (from.y + to.y) / 2 + dx * bend };
  const angle = Math.atan2(to.y - via.y, to.x - via.x);
  // One barb a little longer than the other, as a hand would.
  const barb = (turn: number, size: number) => ({ x: to.x - Math.cos(angle + turn) * size, y: to.y - Math.sin(angle + turn) * size });
  const left = barb(0.62, HEAD);
  const right = barb(-0.56, HEAD * 0.9);

  const xs = [text.x - half.x, text.x + half.x, from.x, to.x, via.x, left.x, right.x];
  const ys = [text.y - half.y, text.y + half.y, from.y, to.y, via.y, left.y, right.y];
  const x = Math.min(...xs) - PAD;
  const y = Math.min(...ys) - PAD;
  const box = { x, y, width: Math.max(...xs) + PAD - x, height: Math.max(...ys) + PAD - y };
  const put = (p: Point): [number, number] => [p.x - x, p.y - y];

  const line = Skia.PathBuilder.Make()
    .moveTo(...put(from))
    .quadTo(...put(via), ...put(to))
    .build();
  const head = Skia.PathBuilder.Make()
    .moveTo(...put(left))
    .lineTo(...put(to))
    .lineTo(...put(right))
    .build();
  return { box, line, head, text: { x: text.x - x, y: text.y - y }, toward: { x: dx / long, y: dy / long } };
}

const styles = StyleSheet.create({
  box: { position: 'absolute', zIndex: 900 },
  badge: {
    position: 'absolute',
    zIndex: 900,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: HOME_BLUE,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
