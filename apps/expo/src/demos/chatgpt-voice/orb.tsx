import { Canvas, Circle, Group, Shader, useClock } from '@shopify/react-native-skia';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { SKY } from './sky';
import { BIG, GRIP, mix, PERCH, RELEASE, SMALL, SNAP, TRAIL } from './theme';

type Props = {
  /** 0 perched on the composer, 1 filling the screen. Position and size run on separate springs. */
  place: SharedValue<number>;
  swell: SharedValue<number>;
  /** 0 when voice is off. */
  alive: SharedValue<number>;
  /** Where the composer's top edge is right now, keyboard included. */
  composerTop: SharedValue<number>;
  headerBottom: number;
  big: SharedValue<boolean>;
  onToggle: () => void;
};

function thump(strong: boolean) {
  Haptics.impactAsync(strong ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Soft);
}

/** Gives easily at first and less the further you pull, up to `limit`. */
function rubber(v: number, limit: number) {
  'worklet';
  const x = Math.abs(v) * 0.62;
  return Math.sign(v) * limit * (1 - 1 / (x / limit + 1));
}

/**
 * The orb. One circle in a full-screen canvas, moved and squashed by a single
 * matrix, so it is drawn at its real size every frame and never scaled up
 * from a bitmap.
 *
 * Pulling on it: `pull` follows the finger through a rubber band, `tail`
 * chases `pull` on a loose spring, and the circle is stretched along the gap
 * between the two. Snatch at it and the far side stays put while the near
 * side comes with you; hold it out and the tail catches up, so it rounds off
 * again; let go and the two ring against each other like jelly.
 */
export function Orb({ place, swell, alive, composerTop, headerBottom, big, onToggle }: Props) {
  const { width: W } = useWindowDimensions();
  const clock = useClock();

  const pullX = useSharedValue(0);
  const pullY = useSharedValue(0);
  const tailX = useSharedValue(0);
  const tailY = useSharedValue(0);
  const grip = useSharedValue(0);
  const reach = useSharedValue(0);
  const speedY = useSharedValue(0);

  const size = useDerivedValue(() => {
    const d = mix(SMALL, BIG, swell.get());
    // Picked up, the small one swells noticeably, the big one barely.
    return Math.max(0, d * (1 + grip.get() * mix(0.16, 0.03, swell.get())) * alive.get());
  });
  const centerY = useDerivedValue(() => {
    const top = composerTop.get();
    // Optically centred between the header and the composer, a touch high.
    return mix(top - PERCH, (headerBottom - 34 + top) / 2, place.get());
  });

  const pan = usePanGesture({
    minDistance: 0,
    shouldCancelWhenOutside: false,
    onBegin: () => {
      'worklet';
      reach.set(0);
      speedY.set(0);
      grip.set(withSpring(1, GRIP));
      scheduleOnRN(thump, false);
    },
    onUpdate: (e) => {
      'worklet';
      const limit = size.get() * 0.62;
      const x = rubber(e.translationX, limit);
      const y = rubber(e.translationY, limit);
      reach.set(Math.max(reach.get(), Math.hypot(e.translationX, e.translationY)));
      speedY.set(e.velocityY);
      pullX.set(x);
      pullY.set(y);
      tailX.set(withSpring(x, TRAIL));
      tailY.set(withSpring(y, TRAIL));
    },
    onFinalize: () => {
      'worklet';
      grip.set(withSpring(0, GRIP));
      const tapped = reach.get() < 8;
      // Thrown towards where it would live in the other mode: let it go there.
      const thrown = big.get() ? pullY.get() > 34 || speedY.get() > 700 : pullY.get() < -30 || speedY.get() < -700;
      const leave = tapped || thrown;
      const back = leave ? SNAP : RELEASE;
      pullX.set(withSpring(0, back));
      pullY.set(withSpring(0, back));
      tailX.set(withSpring(0, leave ? SNAP : TRAIL));
      tailY.set(withSpring(0, leave ? SNAP : TRAIL));
      if (leave) {
        scheduleOnRN(thump, true);
        scheduleOnRN(onToggle);
      }
    },
  });

  const transform = useDerivedValue(() => {
    const r = size.get() / 2;
    const gx = pullX.get() - tailX.get() + pullX.get() * 0.16;
    const gy = pullY.get() - tailY.get() + pullY.get() * 0.16;
    const gap = Math.hypot(gx, gy);
    const along = r > 1 ? 1 + Math.min(gap / r, 0.55) : 1;
    const across = Math.pow(along, -0.34);
    const angle = gap > 0.01 ? Math.atan2(gy, gx) : 0;
    return [
      { translateX: W / 2 + pullX.get() },
      { translateY: centerY.get() + pullY.get() },
      { rotate: angle },
      { scaleX: along },
      { scaleY: across },
      { rotate: -angle },
      { scale: r / 100 },
    ];
  });
  const uniforms = useDerivedValue(() => ({ uTime: 60 + clock.get() / 740 }));

  const target = useAnimatedStyle(() => ({
    transform: [
      { translateX: W / 2 - BIG / 2 + pullX.get() },
      { translateY: centerY.get() - BIG / 2 + pullY.get() },
      { scale: Math.max(0.001, (size.get() + 12) / BIG) },
    ],
  }));

  return (
    <>
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Group transform={transform}>
          <Circle cx={0} cy={0} r={100}>
            <Shader source={SKY} uniforms={uniforms} />
          </Circle>
        </Group>
      </Canvas>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[styles.target, target]}
          accessible
          accessibilityRole="button"
          accessibilityLabel="Voice"
          accessibilityHint="Switches between the orb and the transcript"
          onAccessibilityTap={Haptics.withTap(onToggle)}
        />
      </GestureDetector>
    </>
  );
}

const styles = StyleSheet.create({
  target: { position: 'absolute', left: 0, top: 0, width: BIG, height: BIG, borderRadius: BIG / 2 },
});
