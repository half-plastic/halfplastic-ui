import { BlurMask, Canvas, Circle, Fill } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { al, CAM, KEYS, MIC } from './theme';

type Glow = { x: number; y: number; r: number; color: string };

/** A wash of colour: a base tone with a few big, very soft blobs of light in it. */
function Wash({ base, glows, width, height }: { base: string; glows: Glow[]; width: number; height: number }) {
  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Fill color={base} />
      {glows.map((g, i) => (
        <Circle key={i} cx={g.x * width} cy={g.y * height} r={g.r * width} color={g.color}>
          <BlurMask blur={width * 0.2} style="normal" />
        </Circle>
      ))}
    </Canvas>
  );
}

type Props = {
  width: number;
  height: number;
  /** 0 → 1 as the action menu opens, and as voice takes over. */
  menu: SharedValue<number>;
  voice: SharedValue<number>;
};

/**
 * What the app turns into behind the action menu: pale at the top, a lime and
 * peach glow rising from the bottom. Voice warms the whole screen.
 */
export function Backdrop({ width, height, menu, voice }: Props) {
  const menuStyle = useAnimatedStyle(() => ({ opacity: menu.get() }));
  const voiceStyle = useAnimatedStyle(() => ({ opacity: voice.get() }));
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, menuStyle]} pointerEvents="none">
        <Wash
          width={width}
          height={height}
          base="#E7E6E4"
          glows={[
            { x: 0.5, y: 0.72, r: 0.36, color: 'rgba(214,220,138,0.72)' },
            { x: 0.02, y: 0.97, r: 0.3, color: 'rgba(236,180,164,0.78)' },
            { x: 0.98, y: 0.93, r: 0.32, color: 'rgba(238,212,142,0.8)' },
          ]}
        />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, voiceStyle]} pointerEvents="none">
        <Wash
          width={width}
          height={height}
          base="#E6D3BE"
          glows={[
            { x: 0.62, y: 0.3, r: 0.5, color: '#EDC59A' },
            { x: 0.02, y: 0.55, r: 0.34, color: '#E7C1B4' },
            { x: 0.55, y: 0.72, r: 0.4, color: '#E6DC9E' },
            { x: 0.1, y: 0.98, r: 0.3, color: '#E3C6BC' },
          ]}
        />
      </Animated.View>
    </>
  );
}

/** The three buttons seen out of focus: what is left of them while a card is being read. */
export function Blobs({ width, height, shown }: { width: number; height: number; shown: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const cx = width / 2;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        {[MIC, KEYS, CAM].map((b, i) => (
          <Circle key={i} cx={cx + b.x} cy={height - b.up} r={b.size / 2 - 4} color={al.green} opacity={0.5}>
            <BlurMask blur={17} style="normal" />
          </Circle>
        ))}
      </Canvas>
    </Animated.View>
  );
}
