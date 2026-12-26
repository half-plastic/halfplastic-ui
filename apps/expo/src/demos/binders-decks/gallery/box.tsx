import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { CARDS, COLLECTION } from '../data';
import { RARITY_DOT } from '../theme';

/**
 * A cardboard box of cards, in real 3D, made of plain views.
 *
 * With no perspective (an orthographic camera), every face of a box is a
 * rectangle sheared into a parallelogram, and a shear is something a 2D
 * transform matrix can do. So each face is a flat view with a matrix worked
 * out from the box's yaw, the camera's pitch and a scale. Turning the box is
 * just animating those three numbers.
 *
 * The box is built at its opened-up size and scaled down for the small pose,
 * so the label stays sharp when it grows.
 */

// The box, in points at full size.
const W = 363;
const D = 112;
const H = 114;
/** How far the cards stand above the rim, and how far they sit in from the walls. */
const PEEK = 20;
const INSET = 5;

const DEG = Math.PI / 180;
/** Small pose: three-quarter view, as it sits on its card. */
const REST = { yaw: 53.8 * DEG, pitch: 16.5 * DEG, scale: 0.41 };
/** Opened: turned to face you, filling the width. */
const OPEN = { yaw: 3.5 * DEG, pitch: 11 * DEG, scale: 1 };

type FaceKind = 'front' | 'left' | 'top';
/** A cuboid: its back-bottom-left corner and its size. */
type Solid = { x: number; y: number; z: number; w: number; h: number; d: number };

type FaceProps = {
  kind: FaceKind;
  solid: Solid;
  open: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

function Face({ kind, solid, open, style, children }: FaceProps) {
  const width = kind === 'left' ? solid.d : solid.w;
  const height = kind === 'top' ? solid.d : solid.h;

  const pose = useAnimatedStyle(() => {
    const p = open.get();
    const yaw = interpolate(p, [0, 1], [REST.yaw, OPEN.yaw]);
    const pitch = interpolate(p, [0, 1], [REST.pitch, OPEN.pitch]);
    const s = interpolate(p, [0, 1], [REST.scale, OPEN.scale]);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    // Where the face's top-left corner is, in box space (y up, z towards you).
    const ox = solid.x;
    const oy = solid.y + solid.h;
    const oz = kind === 'front' ? solid.z + solid.d : solid.z;
    const tx = s * (ox * cy + oz * sy);
    const ty = s * (-(oy - H / 2) * cp + (-ox * sy + oz * cy) * sp);

    // What one point along the face's own x and y becomes on screen.
    const ax = { x: s * cy, y: -s * sy * sp }; // along the box's length
    const az = { x: s * sy, y: s * cy * sp }; // along its depth, towards you
    const down = { x: 0, y: s * cp };
    const u = kind === 'left' ? az : ax;
    const v = kind === 'top' ? az : down;

    return { transform: [{ matrix: [u.x, u.y, 0, 0, v.x, v.y, 0, 0, 0, 0, 1, 0, tx, ty, 0, 1] }] };
  });

  return <Animated.View style={[styles.face, { width, height }, style, pose]}>{children}</Animated.View>;
}

/** Deterministic noise, so the cards look shuffled but never change. */
function rand(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const CARD_COUNT = 54;

/** Card edges seen from the side: white strips with a sliver of shadow between. */
function edgeStops(light: string[], gap: string) {
  const colors: string[] = [];
  const locations: number[] = [];
  for (let i = 0; i < CARD_COUNT; i++) {
    const a = i / CARD_COUNT;
    const b = (i + 0.8) / CARD_COUNT;
    const c = (i + 1) / CARD_COUNT;
    const tone = light[Math.floor(rand(i) * light.length)];
    colors.push(tone, tone, gap, gap);
    locations.push(a, b, b, c);
  }
  return { colors: colors as [string, string, ...string[]], locations: locations as [number, number, ...number[]] };
}

const SIDE_EDGES = edgeStops(['#F1F1F3', '#E6E6EA', '#DADADF', '#F6F6F7'], '#3A3A40');
// From above you mostly see sleeves: dark, with the odd pale edge.
const TOP_EDGES = edgeStops(['#24242A', '#1B1B20', '#2E2E36', '#3A3A44', '#C9C9D0'], '#0F0F12');
const ACROSS = { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } } as const;

/** A handful of cards standing proud of the rest, their art catching the eye. */
const PROUD = [3, 9, 14, 19, 22, 27, 31, 36, 42, 47].map((slot, i) => ({
  slot,
  card: CARDS[(i * 7 + 4) % CARDS.length],
  rise: 4 + Math.floor(rand(slot) * 9),
}));

function Label() {
  return (
    <View style={styles.label}>
      <View style={styles.labelHead}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <View key={i} style={styles.labelHole} />
        ))}
      </View>
      <View style={styles.labelBody}>
        <Text style={styles.labelTitle}>Rarity</Text>
        {COLLECTION.rows.map((row) => (
          <View key={row.rarity} style={styles.labelRow}>
            <View style={[styles.labelDot, { backgroundColor: RARITY_DOT[row.rarity] }]} />
            <Text style={styles.labelText}>{row.rarity}</Text>
            <Text style={styles.labelCount}>{row.count}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** One box: the cardboard, and the block of cards standing in it. */
function Box({ open, dx = 0, dy = 0, dz = 0, labelled }: { open: SharedValue<number>; dx?: number; dy?: number; dz?: number; labelled?: boolean }) {
  const box: Solid = { x: -W / 2 + dx, y: dy, z: -D / 2 + dz, w: W, h: H, d: D };
  const pack: Solid = {
    x: box.x + INSET,
    y: box.y + INSET,
    z: box.z + INSET,
    w: W - 2 * INSET,
    h: H - INSET + PEEK,
    d: D - 2 * INSET,
  };
  const pitch = (W - 2 * INSET) / CARD_COUNT;

  return (
    <>
      <Face kind="top" solid={box} open={open} style={styles.inside} />

      <Face kind="left" solid={pack} open={open} style={styles.cardEnd}>
        <Image source={CARDS[1].thumb} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
      </Face>
      <Face kind="front" solid={pack} open={open}>
        <LinearGradient {...SIDE_EDGES} {...ACROSS} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.28)']} style={StyleSheet.absoluteFill} />
      </Face>
      <Face kind="top" solid={pack} open={open}>
        <LinearGradient {...TOP_EDGES} {...ACROSS} style={StyleSheet.absoluteFill} />
        {PROUD.map(({ slot, card }) => (
          <Image
            key={slot}
            source={card.thumb}
            style={[styles.cardTop, { left: slot * pitch, width: pitch * 1.6 }]}
            contentFit="cover"
            transition={0}
          />
        ))}
      </Face>
      {/* the proud cards again, face on, poking above the row */}
      {PROUD.map(({ slot, card, rise }) => (
        <Face
          key={slot}
          kind="front"
          open={open}
          solid={{ x: pack.x + slot * pitch, y: pack.y + pack.h, z: pack.z + pack.d * 0.35, w: pitch * 1.6, h: rise, d: 0 }}
          style={styles.proud}>
          <Image source={card.thumb} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
        </Face>
      ))}

      <Face kind="left" solid={box} open={open} style={styles.cardboardSide} />
      <Face kind="front" solid={box} open={open} style={styles.cardboard}>
        <LinearGradient
          colors={['rgba(255,255,255,0.07)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.12)']}
          style={StyleSheet.absoluteFill}
        />
        {labelled ? <Label /> : null}
      </Face>
    </>
  );
}

/**
 * The collection's boxes. `open` 0 → 1 turns the front box to face you and
 * grows it to the full width, while the one behind steps out of the way.
 * Draws around its own centre: give it a zero-size anchor.
 */
export function CardBoxes({ open }: { open: SharedValue<number> }) {
  const behind = useAnimatedStyle(() => ({
    opacity: interpolate(open.get(), [0, 0.35], [1, 0], 'clamp'),
  }));
  return (
    <View style={styles.anchor} pointerEvents="none">
      <Animated.View style={[styles.anchor, behind]}>
        <Box open={open} dx={95} dz={-150} dy={12} />
      </Animated.View>
      <Box open={open} labelled />
    </View>
  );
}

const KRAFT = '#B9864C';

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  },
  face: {
    position: 'absolute',
    left: 0,
    top: 0,
    transformOrigin: 'left top',
    overflow: 'hidden',
  },
  inside: {
    backgroundColor: '#4A3620',
  },
  cardboard: {
    backgroundColor: KRAFT,
  },
  cardboardSide: {
    backgroundColor: '#9A6D3B',
  },
  cardEnd: {
    backgroundColor: '#22222A',
  },
  cardTop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  proud: {
    backgroundColor: '#EDEDF0',
    borderTopLeftRadius: 1.5,
    borderTopRightRadius: 1.5,
  },
  label: {
    position: 'absolute',
    left: 78,
    top: 20,
    width: 122,
    backgroundColor: '#F2EBD9',
    borderRadius: 1.5,
    transform: [{ rotate: '-0.6deg' }],
  },
  labelHead: {
    height: 11,
    backgroundColor: '#C9372C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 5,
  },
  labelHole: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#F2EBD9',
  },
  labelBody: {
    paddingHorizontal: 12,
    paddingTop: 2,
    paddingBottom: 5,
  },
  labelTitle: {
    fontFamily: 'Noteworthy-Light',
    fontSize: 9,
    lineHeight: 12,
    color: '#3B3A36',
    marginLeft: 3,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 10.4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(60,70,110,0.3)',
  },
  labelDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.25,
    marginRight: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.25)',
  },
  labelText: {
    flex: 1,
    fontFamily: 'Noteworthy-Light',
    fontSize: 7.6,
    lineHeight: 10.4,
    color: '#3B3A36',
  },
  labelCount: {
    fontFamily: 'Noteworthy-Light',
    fontSize: 7.6,
    lineHeight: 10.4,
    color: '#3B3A36',
  },
});
