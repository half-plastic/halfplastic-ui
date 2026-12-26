import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { withTap } from '@/utils/haptics';
import { CARD_H, PAD, type Cue } from './theme';
import { Wordmark } from './wordmark';

type BodyProps = { cue: Cue; width: number; active: boolean };

/** Three tiny bars in the corner that tick over while the card is on top. */
function Live({ color, active }: { color: string; active: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(active ? withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true) : withTiming(0));
  }, [active, t]);
  const a = useAnimatedStyle(() => ({ height: 5 + 6 * t.get() }));
  const b = useAnimatedStyle(() => ({ height: 11 - 5 * t.get() }));
  const c = useAnimatedStyle(() => ({ height: 4 + 3 * t.get(), opacity: 0.45 }));
  return (
    <View style={styles.live}>
      <Animated.View style={[styles.liveBar, { backgroundColor: color }, a]} />
      <Animated.View style={[styles.liveBar, { backgroundColor: color }, b]} />
      <Animated.View style={[styles.liveBar, { backgroundColor: color }, c]} />
    </View>
  );
}

function Caption({ children, color, onPress }: { children: string; color: string; onPress?: () => void }) {
  return (
    <Text style={[styles.caption, { color }]} onPress={onPress} suppressHighlighting>
      {children}
    </Text>
  );
}

// --- 1. a nudge, with one thing to do about it ---------------------------

function Ask({ cue }: BodyProps) {
  return (
    <>
      <Text style={[styles.askText, { color: cue.dark }]}>
        Projections are the last lift before Friday.{'\n'}Today’s move?
      </Text>
      <View style={[styles.askRule, { backgroundColor: cue.ink }]} />
      <Pressable style={styles.askAction} accessibilityRole="button" accessibilityLabel="Draft the projections">
        <Text style={[styles.askLabel, { color: cue.ink }]}>Draft the projections</Text>
      </Pressable>
      <View style={[styles.askSplit, { backgroundColor: cue.ink }]} />
      <Pressable style={styles.askIcon} hitSlop={14} accessibilityRole="button" accessibilityLabel="Write">
        <Icon sf="square.and.pencil" ion="create-outline" size={19} color={cue.ink} weight="bold" />
      </Pressable>
    </>
  );
}

// --- 2. a session in progress, counting down -------------------------------

function Meditation({ cue, active }: BodyProps) {
  const [left, setLeft] = useState(37 * 60 + 36);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [active]);
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <>
      <Pressable style={styles.medPill} accessibilityRole="button" accessibilityLabel="Check in to Evening Meditation">
        <View style={[StyleSheet.absoluteFill, { backgroundColor: cue.ink, opacity: 0.28 }]} />
        <View style={[styles.medDone, { backgroundColor: cue.ink }]}>
          <Text style={styles.medStart}>11:16{'\n'}AM</Text>
          <View style={styles.medStartRule} />
        </View>
        <View style={styles.medCentre} pointerEvents="none">
          <Text style={[styles.medKind, { color: cue.dark }]}>Meditation</Text>
          <Text style={[styles.medTitle, { color: '#04140D' }]}>Evening Meditation</Text>
          <Text style={[styles.medClock, { color: cue.dark }]}>{clock}</Text>
        </View>
        <View style={[styles.medEndRule, { backgroundColor: cue.ink }]} />
        <Text style={[styles.medEnd, { color: cue.dark }]}>12:16{'\n'}PM</Text>
      </Pressable>
      <Caption color={cue.ink} onPress={withTap()}>
        Tap to check in
      </Caption>
    </>
  );
}

// --- 3. a milestone, radiating ---------------------------------------------

/** One pair of brackets either side of the arrow. They pulse outwards in turn. */
function Ring({ index, color, active, cx }: { index: number; color: string; active: boolean; cx: number }) {
  const t = useSharedValue(0.5);
  useEffect(() => {
    t.set(
      active
        ? withDelay(
            index * 160,
            withRepeat(withSequence(withTiming(1, { duration: 520 }), withTiming(0.3, { duration: 900 })), -1),
          )
        : withTiming(0.5),
    );
  }, [active, index, t]);
  const style = useAnimatedStyle(() => ({ opacity: t.get() }));
  const r = 44 + index * 26;
  const h = 40 - index * 3;
  // A shallow arc on each side, like parentheses of growing size.
  const left = `M ${cx - r} ${42 - h} Q ${cx - r - 11} 42 ${cx - r} ${42 + h}`;
  const right = `M ${cx + r} ${42 - h} Q ${cx + r + 11} 42 ${cx + r} ${42 + h}`;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height={84}>
        <Path d={left} stroke={color} strokeWidth={1} fill="none" strokeDasharray={index % 2 ? '14 5' : undefined} />
        <Path d={right} stroke={color} strokeWidth={1} fill="none" strokeDasharray={index % 2 ? '14 5' : undefined} />
      </Svg>
    </Animated.View>
  );
}

function Streak({ cue, width, active }: BodyProps) {
  const cx = width / 2;
  return (
    <>
      <View style={styles.streakArt}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Ring key={i} index={i} color={cue.ink} active={active} cx={cx} />
        ))}
        <Svg width={width} height={84} style={StyleSheet.absoluteFill}>
          <Ellipse cx={cx} cy={45} rx={46} ry={9} stroke={cue.ink} strokeWidth={1} fill="none" opacity={0.6} />
          {/* a fat, soft arrow */}
          <Path
            d={`M ${cx} 2 C ${cx + 6} 2 ${cx + 9} 5 ${cx + 13} 9 L ${cx + 30} 27 C ${cx + 37} 35 ${cx + 31} 45 ${cx + 22} 44 L ${cx + 15} 43 L ${cx + 15} 68 C ${cx + 15} 88 ${cx - 15} 88 ${cx - 15} 68 L ${cx - 15} 43 L ${cx - 22} 44 C ${cx - 31} 45 ${cx - 37} 35 ${cx - 30} 27 L ${cx - 13} 9 C ${cx - 9} 5 ${cx - 6} 2 ${cx} 2 Z`}
            fill={cue.ink}
          />
          <Path d={`M ${cx + 4} 16 C ${cx} 34 ${cx + 6} 52 ${cx - 5} 74`} stroke="#FFFFFF" strokeWidth={1} fill="none" opacity={0.75} />
        </Svg>
      </View>
      <Caption color={cue.ink}>Congrats “30 Workouts” A month of growing stronger!</Caption>
    </>
  );
}

// --- 4. a plan, with somewhere to go ----------------------------------------

function Dinners({ cue }: BodyProps) {
  return (
    <>
      <View style={styles.dinText}>
        <Text style={[styles.title, { color: cue.dark }]}>This week’s dinners</Text>
        <Text style={[styles.dinBody, { color: '#3B2B30' }]}>
          Five 2-person meals — miso salmon, chicken tacos, veggie stir-fry, pesto pasta, green curry.
        </Text>
      </View>
      <View style={styles.dinFoot}>
        <Text style={[styles.foot, { color: cue.ink }]}>Meal Prep</Text>
        <Text style={[styles.foot, { color: cue.ink }]}>Demo</Text>
      </View>
      <View style={[styles.dinSplit, { backgroundColor: cue.ink }]} />
      <View style={styles.dinSide}>
        <Svg width={72} height={66} viewBox="0 0 72 66">
          {/* a recipe sheet, a whisk and a spoon */}
          <Path d="M20 8 C30 3 44 4 52 8 L56 50 C44 56 30 56 20 52 Z" stroke={cue.ink} strokeWidth={1.3} fill="none" strokeLinejoin="round" />
          <Path d="M28 20 L48 19 M28 29 L48 28 M29 38 L48 37 M30 46 L46 45" stroke={cue.ink} strokeWidth={1.3} strokeLinecap="round" />
          <Path d="M10 12 C2 16 4 34 13 40 C20 36 20 18 10 12 Z M10 13 L13 39 M6 20 L17 34 M15 17 L8 36" stroke={cue.ink} strokeWidth={1.2} fill="none" strokeLinejoin="round" />
          <Path d="M13 40 L18 60" stroke={cue.ink} strokeWidth={3.4} strokeLinecap="round" />
          <Circle cx={61} cy={24} r={8} stroke={cue.ink} strokeWidth={1.3} fill="none" />
          <Path d="M57 31 L46 60" stroke={cue.ink} strokeWidth={3.4} strokeLinecap="round" />
        </Svg>
        <Pressable
          style={[styles.open, { backgroundColor: cue.ink }]}
          hitSlop={14}
          accessibilityRole="button"
          accessibilityLabel="Open">
          <Text style={styles.openText}>Open</Text>
        </Pressable>
      </View>
    </>
  );
}

// --- 5. a fact, from a character --------------------------------------------

function Lesson({ cue }: BodyProps) {
  return (
    <>
      <View style={styles.lesArt}>
        <Svg width={90} height={84} viewBox="0 0 90 84">
          <Path
            d="M30 12 C40 2 56 6 60 16 C72 14 82 24 76 36 C86 44 80 60 68 60 C66 72 50 78 42 68 C32 78 14 72 16 58 C4 54 2 38 12 32 C8 20 18 10 30 12 Z"
            fill="#1C8FE0"
          />
          <Path d="M28 40 C24 50 32 60 42 56" stroke={cue.dark} strokeWidth={1.3} fill="none" strokeLinecap="round" />
          <Path d="M36 26 l4 -5 l3 6 M58 30 l-5 4 l6 2 M52 52 l5 -3 M24 30 l3 3 M62 46 a3 3 0 1 0 0.1 0" stroke={cue.dark} strokeWidth={1.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M64 62 l8 6 l-3 -8" stroke={cue.dark} strokeWidth={1.2} fill="none" strokeLinejoin="round" />
          <Circle cx={38} cy={5} r={2.4} fill={cue.dark} />
          <Circle cx={72} cy={14} r={1.6} fill="#1C8FE0" />
          <Circle cx={8} cy={46} r={1.6} fill={cue.dark} />
          <Circle cx={56} cy={76} r={1.8} fill="#1C8FE0" />
        </Svg>
      </View>
      <Text style={[styles.foot, styles.lesWho, { color: cue.ink }]}>Smarty Pants</Text>
      <View style={styles.lesText}>
        <Text style={[styles.title, { color: cue.dark }]}>Today’s lesson</Text>
        <Text style={[styles.lesBody, { color: '#27323D' }]}>
          Pyramids, no aliens: just long earthen ramps and a very organized crew.
        </Text>
      </View>
      <Text style={[styles.foot, styles.lesDemo, { color: cue.ink }]}>Demo</Text>
    </>
  );
}

// --- 6. six months of a habit ------------------------------------------------

const COLS = 27;
const ROWS = 7;
const MONTHS = ['JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];
const SHADES = ['rgba(120,170,40,0.045)', '#CDE79A', '#A6D957', '#7BC116', '#55A008'];

function noise(i: number) {
  const x = Math.sin(i * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
}

/** A habit that takes hold: sparse in June, most days by October. */
const HEAT = Array.from({ length: COLS }, (_, c) =>
  Array.from({ length: ROWS }, (_, r) => {
    if (c >= COLS - 3 && (c > COLS - 3 || r > 1)) return -1; // days that haven't happened yet
    const likely = 0.12 + (c / COLS) * 0.95;
    const n = noise(c * 7 + r);
    if (n > likely) return 0;
    return 1 + Math.floor(noise(c * 13 + r * 3 + 5) * 3.99 * Math.min(1, 0.45 + c / COLS));
  }),
);

function Heatmap({ cue, width }: BodyProps) {
  const inner = width - 2 * 17;
  const pitch = inner / COLS;
  return (
    <>
      <View style={styles.heatMonths}>
        {MONTHS.map((m, i) => (
          <Text key={m} style={[styles.heatMonth, { left: 17 + (i === 0 ? 1 : 0.7 + i * 4.75) * pitch }]}>
            {m}
          </Text>
        ))}
      </View>
      <View style={[styles.heatGrid, { left: 17, width: inner }]}>
        {HEAT.map((col, c) => (
          <View key={c} style={{ width: pitch }}>
            {col.map((v, r) => (
              <View
                key={r}
                style={[
                  styles.heatCell,
                  { width: pitch - 3 },
                  v < 0 ? styles.heatEmpty : { backgroundColor: SHADES[v] },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
      <Caption color={cue.ink}>Morning meditation — six months in, best streak 23 days.</Caption>
    </>
  );
}

// --- 7. a season, ranked ------------------------------------------------------

const GENRES = [
  { name: 'Action', count: 14 },
  { name: 'Fantasy', count: 9 },
  { name: 'Slice of life', count: 6 },
  { name: 'Sports', count: 3 },
];

function Genres({ cue }: BodyProps) {
  return (
    <>
      <View style={styles.genBars}>
        {GENRES.map((g) => (
          <View key={g.name} style={styles.genBar}>
            <View style={[StyleSheet.absoluteFill, { backgroundColor: cue.ink, opacity: 0.2 }]} />
            <View style={[styles.genFill, { backgroundColor: cue.ink, width: `${(g.count / 14) * 100}%` }]} />
            <Text style={[styles.genName, { color: cue.dark }]}>{g.name}</Text>
            <Text style={[styles.genCount, { color: cue.dark }]}>{g.count}</Text>
          </View>
        ))}
      </View>
      <Caption color={cue.ink}>Your season in genres — action-heavy, as usual.</Caption>
    </>
  );
}

const BODIES = {
  ask: Ask,
  meditation: Meditation,
  streak: Streak,
  dinners: Dinners,
  lesson: Lesson,
  heatmap: Heatmap,
  genres: Genres,
} as const;

/** Everything printed on a cue card: the wordmark, the live mark, and its body. */
export function CueFace(props: BodyProps) {
  const Body = BODIES[props.cue.kind];
  return (
    <View style={styles.face}>
      <View style={styles.mark}>
        <Wordmark width={31} color={props.cue.ink} />
      </View>
      {props.cue.kind === 'streak' || props.cue.kind === 'dinners' ? null : (
        <Live color={props.cue.ink} active={props.active} />
      )}
      <Body {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    height: CARD_H,
  },
  mark: {
    position: 'absolute',
    left: PAD - 2,
    top: 20,
  },
  live: {
    position: 'absolute',
    right: PAD,
    top: 21,
    height: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1.6,
  },
  liveBar: {
    width: 2.4,
    borderRadius: 1.2,
  },
  caption: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 122,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.1,
  },
  foot: {
    fontSize: 10.5,
    fontWeight: '700',
  },

  askText: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 51,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 16.5,
  },
  askRule: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    top: 103,
    height: StyleSheet.hairlineWidth,
    opacity: 0.35,
  },
  askAction: {
    position: 'absolute',
    left: PAD,
    right: 77,
    top: 104,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  askLabel: {
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  askSplit: {
    position: 'absolute',
    right: 76,
    top: 119,
    width: StyleSheet.hairlineWidth,
    height: 20,
    opacity: 0.35,
  },
  askIcon: {
    position: 'absolute',
    right: 30,
    top: 119,
  },

  medPill: {
    position: 'absolute',
    left: PAD - 1,
    right: PAD - 1,
    top: 46,
    height: 62,
    borderRadius: 31,
    overflow: 'hidden',
  },
  medDone: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '37.5%',
    justifyContent: 'center',
  },
  medStart: {
    marginLeft: 15,
    width: 34,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.2)',
    fontSize: 10.5,
    lineHeight: 12,
  },
  medStartRule: {
    position: 'absolute',
    left: 52,
    top: 12,
    bottom: 12,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  medCentre: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medKind: {
    fontSize: 10,
    lineHeight: 12,
  },
  medTitle: {
    fontFamily: 'AvenirNextCondensed-Heavy',
    fontSize: 20.5,
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  medClock: {
    fontSize: 10.5,
    lineHeight: 12,
    fontVariant: ['tabular-nums'],
  },
  medEndRule: {
    position: 'absolute',
    right: 52,
    top: 12,
    bottom: 12,
    width: 1,
  },
  medEnd: {
    position: 'absolute',
    right: 9,
    top: 19,
    width: 36,
    textAlign: 'center',
    fontSize: 10.5,
    lineHeight: 12,
    fontWeight: '500',
  },

  streakArt: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 34,
    height: 84,
  },

  dinText: {
    position: 'absolute',
    left: PAD - 1,
    top: 44,
    width: 212,
  },
  dinBody: {
    marginTop: 3,
    fontSize: 12.3,
    lineHeight: 14.2,
  },
  dinFoot: {
    position: 'absolute',
    left: PAD - 1,
    top: 123,
    width: 211,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dinSplit: {
    position: 'absolute',
    left: 244,
    top: 17,
    bottom: 19,
    width: StyleSheet.hairlineWidth,
    opacity: 0.35,
  },
  dinSide: {
    position: 'absolute',
    left: 245,
    right: 0,
    top: 44,
    alignItems: 'center',
    gap: 10,
  },
  open: {
    paddingHorizontal: 9,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  openText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },

  lesArt: {
    position: 'absolute',
    left: PAD - 2,
    top: 32,
  },
  lesWho: {
    position: 'absolute',
    left: PAD - 1,
    top: 123,
  },
  lesText: {
    position: 'absolute',
    left: 123,
    right: PAD,
    top: 42,
  },
  lesBody: {
    marginTop: 2,
    fontSize: 14.3,
    lineHeight: 16.6,
  },
  lesDemo: {
    position: 'absolute',
    right: PAD,
    top: 123,
  },

  heatMonths: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 44,
    height: 12,
  },
  heatMonth: {
    position: 'absolute',
    top: 0,
    color: '#6E7466',
    fontSize: 9.5,
    letterSpacing: 0.3,
  },
  heatGrid: {
    position: 'absolute',
    top: 59,
    flexDirection: 'row',
  },
  heatCell: {
    height: 4.3,
    borderRadius: 1.6,
    marginBottom: 3.4,
  },
  heatEmpty: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(90,110,60,0.35)',
  },

  genBars: {
    position: 'absolute',
    left: PAD - 1,
    right: PAD - 1,
    top: 43,
    gap: 3.6,
  },
  genBar: {
    height: 15,
    borderRadius: 7.5,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  genFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 7.5,
  },
  genName: {
    marginLeft: 8,
    fontSize: 11.5,
    fontWeight: '600',
  },
  genCount: {
    position: 'absolute',
    right: 9,
    fontSize: 11.5,
    fontWeight: '500',
  },
});
