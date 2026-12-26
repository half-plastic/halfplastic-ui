import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { outBack, outCubic, seg } from './theme';

/** A puffy four-point star: fat in the middle, arms drawn out to soft points. */
const STAR = 'M50 10C53 34 63 46 90 50C63 54 53 66 50 90C47 66 37 54 10 50C37 46 47 34 50 10Z';

function Star({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="puff" cx="42%" cy="36%" r="62%">
          <Stop offset="0" stopColor="#FF7B47" />
          <Stop offset="0.5" stopColor="#F1541F" />
          <Stop offset="1" stopColor="#DB3F0D" />
        </RadialGradient>
      </Defs>
      {/* The heavy round stroke is what makes the points soft and the body fat. */}
      <Path d={STAR} fill="url(#puff)" stroke="url(#puff)" strokeWidth={12} strokeLinejoin="round" />
      <Ellipse cx={43} cy={41} rx={8} ry={4.5} fill="#FFB08A" opacity={0.4} rotation={-35} originX={43} originY={41} />
    </Svg>
  );
}

type Spec = {
  /** Centre, as offsets from the middle of the group, and size. */
  x: number;
  y: number;
  size: number;
  /** Resting tilt in the plane, how far it leans back, and where in the reveal it arrives. */
  tilt: number;
  lean: number;
  from: number;
  to: number;
  /** Which way it spins in, and how it drifts while idle. */
  spin: number;
  phase: number;
};

const SPECS: Spec[] = [
  { x: 0, y: 0, size: 132, tilt: -12, lean: 34, from: 0.2, to: 0.62, spin: -1, phase: 0 },
  { x: -82, y: -41, size: 45, tilt: 8, lean: 22, from: 0.32, to: 0.7, spin: 1, phase: 2.1 },
  { x: 88, y: 41, size: 77, tilt: -4, lean: 28, from: 0.38, to: 0.76, spin: 1, phase: 4.2 },
];

function Sparkle({ spec, reveal, drift }: { spec: Spec; reveal: SharedValue<number>; drift: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = seg(reveal.get(), spec.from, spec.to);
    const pop = outBack(t);
    const turn = 1 - outCubic(t);
    // Idle: a slow bob and a sway, each star on its own beat.
    const beat = drift.get() * Math.PI * 2 + spec.phase;
    const settled = t >= 1 ? 1 : 0;
    return {
      opacity: Math.min(1, t * 5),
      transform: [
        // It flies out from the middle of the burst to its place.
        { translateX: spec.x * outCubic(t) },
        { translateY: spec.y * outCubic(t) + Math.sin(beat) * 3 * settled },
        { perspective: 600 },
        // Edge-on at first, turning to face you as it lands.
        // Leaning back a little is what makes a flat star read as a solid one.
        { rotateX: `${spec.lean}deg` },
        { rotateY: `${turn * 84 * spec.spin}deg` },
        { rotateZ: `${spec.tilt + turn * 230 * spec.spin + Math.sin(beat * 0.7) * 3 * settled}deg` },
        { scale: Math.max(0.001, pop) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.sparkle, { marginLeft: -spec.size / 2, marginTop: -spec.size / 2 }, style]}>
      <Star size={spec.size} />
    </Animated.View>
  );
}

/** A soft ring of light that swells out from behind the stars and fades. */
function Ring({ reveal, from, to, size }: { reveal: SharedValue<number>; from: number; to: number; size: number }) {
  const style = useAnimatedStyle(() => {
    const t = seg(reveal.get(), from, to);
    return {
      opacity: interpolate(t, [0, 0.18, 0.7, 1], [0, 1, 0.5, 0]),
      transform: [{ scale: interpolate(outCubic(t), [0, 1], [0.12, 1]) }],
    };
  });
  return (
    <Animated.View style={[styles.ring, { marginLeft: -size / 2, marginTop: -size / 2 }, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0.52" stopColor="#F2916A" stopOpacity={0} />
            <Stop offset="0.78" stopColor="#F2916A" stopOpacity={0.5} />
            <Stop offset="1" stopColor="#F2916A" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={50} fill="url(#halo)" />
      </Svg>
    </Animated.View>
  );
}

/**
 * The reward for a finished day: light bursts out in rings, and three stars
 * spin up out of the middle of it, then hang there, bobbing.
 */
export function Sparkles({ reveal }: { reveal: SharedValue<number> }) {
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.set(withRepeat(withTiming(1, { duration: 5200, easing: Easing.linear }), -1));
  }, [drift]);

  return (
    <View style={styles.group} pointerEvents="none">
      <Ring reveal={reveal} from={0.04} to={0.5} size={330} />
      <Ring reveal={reveal} from={0.3} to={0.9} size={400} />
      {SPECS.map((spec, i) => (
        <Sparkle key={i} spec={spec} reveal={reveal} drift={drift} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    position: 'absolute',
    left: '50%',
    width: 0,
    height: 0,
  },
  sparkle: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  ring: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
