import {
  Blur,
  Canvas,
  DashPathEffect,
  Group,
  LinearGradient,
  Line,
  matchFont,
  Paint,
  Path,
  Rect,
  RoundedRect,
  Text,
  vec,
  type SkFont,
} from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useDerivedValue, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

/**
 * Each reel, read top to bottom. It rests on the second-to-last digit, with
 * its neighbours showing above and below; "solving" it rolls the strip down
 * five places to the tick, leaving a blank above and the next digit below.
 */
const REELS = [
  ['3', '7', '1', '5', '6', '7'],
  ['4', '0', '6', '9', '2', '3'],
  ['5', '1', '4', '3', '8', '9'],
  ['6', '3', '0', '7', '9', '0'],
];
/** Places between the resting digit and the tick. */
const TRAVEL = 5;
const TICK_GREEN = '#58D86C';

type ReelProps = {
  digits: string[];
  x: number;
  width: number;
  height: number;
  pitch: number;
  font: SkFont;
  /** 0 = on its digit, 1 = on the tick. */
  solved: SharedValue<number>;
};

function Reel({ digits, x, width, height, pitch, font, solved }: ReelProps) {
  const cx = x + width / 2;
  const cy = height / 2;
  const size = font.getSize();

  const roll = useDerivedValue(() => [{ translateY: solved.get() * TRAVEL * pitch }]);
  // Fastest, so blurriest, halfway through the roll.
  const blur = useDerivedValue(() => {
    const p = Math.min(1, Math.max(0, solved.get()));
    return { x: 0, y: Math.sin(p * Math.PI) * size * 0.1 };
  });

  // The tick sits one place above the first digit, i.e. TRAVEL places above rest.
  const ty = cy - TRAVEL * pitch;
  const k = size * 0.36;
  const tick = `M ${cx - k * 0.62} ${ty + k * 0.02} L ${cx - k * 0.16} ${ty + k * 0.46} L ${cx + k * 0.66} ${ty - k * 0.46}`;

  return (
    <Group clip={{ x, y: 0, width, height }}>
      <Group
        transform={roll}
        layer={
          <Paint>
            <Blur blur={blur} mode="decal" />
          </Paint>
        }>
        <Path path={tick} style="stroke" strokeWidth={size * 0.13} strokeCap="round" strokeJoin="round" color={TICK_GREEN} />
        {digits.map((d, i) => {
          // digits[4] is the resting one.
          const y = cy + (i - 4) * pitch;
          const w = font.measureText(d).width;
          return <Text key={i} text={d} font={font} x={cx - w / 2 - 0.5} y={y + size * 0.36} color="#EDEDEF" />;
        })}
      </Group>
    </Group>
  );
}

function useReel(on: boolean) {
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    v.set(withSpring(on ? 1 : 0, { duration: 900, dampingRatio: 0.78 }));
  }, [on, v]);
  return v;
}

/**
 * A four-digit combination lock. Every rule the password meets solves one
 * more reel, left to right: it spins past its digits, blurring as it goes,
 * and settles on a green tick.
 */
export function Lock({ size, solved }: { size: number; solved: number }) {
  const inset = size * 0.085;
  const w = size - 2 * inset;
  const reelW = w / 4;
  const pitch = size * 0.31;
  const font = matchFont({
    fontFamily: process.env.EXPO_OS === 'ios' ? 'DIN Condensed' : 'sans-serif-condensed',
    fontSize: size * 0.27,
    fontWeight: 'bold',
  });

  const reels = [useReel(solved > 0), useReel(solved > 1), useReel(solved > 2), useReel(solved > 3)];

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        borderCurve: 'continuous',
        boxShadow: `0 ${size * 0.06} ${size * 0.1} rgba(0,0,0,0.28), 0 1 2 rgba(0,0,0,0.3)`,
      }}>
      <Canvas style={{ width: size, height: size }}>
        {/* the case */}
        <RoundedRect x={0} y={0} width={size} height={size} r={size * 0.2}>
          <LinearGradient start={vec(0, 0)} end={vec(0, size)} colors={['#4A4A4D', '#2B2B2E', '#1D1D1F']} />
        </RoundedRect>
        <RoundedRect x={1} y={1} width={size - 2} height={size - 2} r={size * 0.2 - 1} style="stroke" strokeWidth={1}>
          <LinearGradient start={vec(0, 0)} end={vec(0, size)} colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']} />
        </RoundedRect>

        {/* the window */}
        <Group clip={{ rect: { x: inset, y: inset, width: w, height: w }, rx: size * 0.1, ry: size * 0.1 }}>
          <Group transform={[{ translateX: inset }, { translateY: inset }]}>
            <Rect x={0} y={0} width={w} height={w} color="#3F3F42" />
            {REELS.map((digits, i) => (
              <Reel key={i} digits={digits} x={i * reelW} width={reelW} height={w} pitch={pitch} font={font} solved={reels[i]} />
            ))}
            {/* each reel is a cylinder: lit across the middle, falling away top and bottom */}
            <Rect x={0} y={0} width={w} height={w}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(0, w)}
                positions={[0, 0.2, 0.42, 0.58, 0.8, 1]}
                colors={['rgba(8,8,9,0.96)', 'rgba(8,8,9,0.6)', 'rgba(8,8,9,0)', 'rgba(8,8,9,0)', 'rgba(8,8,9,0.6)', 'rgba(8,8,9,0.96)']}
              />
            </Rect>
            {/* the gaps between reels, with their knurled edges */}
            {[1, 2, 3].map((i) => (
              <Group key={i}>
                <Line p1={vec(i * reelW, 0)} p2={vec(i * reelW, w)} color="rgba(0,0,0,0.55)" strokeWidth={size * 0.028} style="stroke" />
                <Line p1={vec(i * reelW, 0)} p2={vec(i * reelW, w)} color="#060607" strokeWidth={size * 0.028} style="stroke">
                  <DashPathEffect intervals={[size * 0.011, size * 0.011]} />
                </Line>
              </Group>
            ))}
          </Group>
        </Group>
        {/* the window's lip */}
        <RoundedRect x={inset} y={inset} width={w} height={w} r={size * 0.1} style="stroke" strokeWidth={1.5} color="rgba(0,0,0,0.7)" />
      </Canvas>
    </View>
  );
}
