import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { HealthHeart, Mascot } from './characters';
import { ax, clamp, smooth } from './theme';

const TILE = 109;

/** Alyx and Health, one tile that comes apart into two with traffic going both ways between them. */
export function StepHealth() {
  const part = useSharedValue(0);
  const flow = useSharedValue(0);
  useEffect(() => {
    part.set(withDelay(200, withSpring(1, smooth(720, 0.18))));
    flow.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.linear }), -1));
  }, [flow, part]);

  const alyx = useAnimatedStyle(() => {
    const p = part.get();
    return { opacity: clamp(p * 3, 0, 1), transform: [{ translateX: -113 * p }, { scale: 0.4 + 0.6 * p }] };
  });
  const health = useAnimatedStyle(() => {
    const p = part.get();
    return { opacity: clamp(0.5 + p * 2, 0, 1), transform: [{ translateX: 113 * p }, { scale: 0.72 + 0.28 * p }] };
  });
  const lanes = useAnimatedStyle(() => ({ opacity: clamp((part.get() - 0.6) * 3, 0, 1), transform: [{ scale: 0.7 + 0.3 * part.get() }] }));

  return (
    <View style={styles.row} accessible accessibilityLabel="Alyx and Health share data both ways">
      <Animated.View style={[styles.lanes, lanes]}>
        <Lane color={ax.pink} flow={flow} back />
        <Lane color="#625FF3" flow={flow} />
      </Animated.View>
      <Animated.View style={[styles.tile, styles.health, health]}>
        <View style={styles.heart}>
          <HealthHeart size={39} />
        </View>
      </Animated.View>
      <Animated.View style={[styles.tile, alyx]}>
        <AlyxTile size={TILE} />
      </Animated.View>
    </View>
  );
}

/** The app icon. */
export function AlyxTile({ size, radius = size * 0.25 }: { size: number; radius?: number }) {
  return (
    <LinearGradient
      colors={['#8886F7', '#6C69F4', '#5C58F0']}
      locations={[0, 0.5, 1]}
      style={{ width: size, height: size, borderRadius: radius, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', borderWidth: size > 60 ? 1.2 : 0, borderColor: 'rgba(80,76,230,0.9)' }}>
      <Mascot size={size * 0.6} />
    </LinearGradient>
  );
}

function Lane({ color, flow, back = false }: { color: string; flow: SharedValue<number>; back?: boolean }) {
  return (
    <View style={[styles.lane, !back && styles.reverse]}>
      <View style={[styles.arrow, { borderColor: color }]}>
        <Icon sf={back ? 'arrow.left' : 'arrow.right'} ion={back ? 'arrow-back' : 'arrow-forward'} size={17} color={color} weight="bold" />
      </View>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <Dot key={i} color={color} flow={flow} index={back ? 2 - i : i} />
        ))}
      </View>
    </View>
  );
}

function Dot({ color, flow, index }: { color: string; flow: SharedValue<number>; index: number }) {
  const style = useAnimatedStyle(() => {
    // A bright spot that runs along the three towards the arrow.
    const at = flow.get() * 4.5 - 0.6;
    const near = Math.max(0, 1 - Math.abs(at - index) * 0.8);
    return { opacity: 0.3 + 0.6 * near, transform: [{ scale: 0.92 + 0.26 * near }] };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, top: 230, height: TILE, alignItems: 'center' },
  tile: { position: 'absolute', width: TILE, height: TILE, borderRadius: TILE * 0.25, borderCurve: 'continuous', boxShadow: '0 8px 20px rgba(70,60,120,0.14)' },
  health: { backgroundColor: '#FEFEFF', borderWidth: 1, borderColor: 'rgba(120,115,140,0.10)' },
  heart: { position: 'absolute', right: 23, top: 19 },
  lanes: { position: 'absolute', height: TILE, justifyContent: 'center', gap: 22 },
  lane: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  reverse: { flexDirection: 'row-reverse' },
  arrow: { width: 34, height: 34, borderRadius: 17, borderWidth: 3.6, alignItems: 'center', justifyContent: 'center', opacity: 0.85 },
  dots: { flexDirection: 'row', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});
