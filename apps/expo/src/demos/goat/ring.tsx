import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { cancelAnimation, Easing, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';

const SIZE = 34;
const LINE = 3;
/** How long the collection plays for. */
const LENGTH = 8000;

/** The play button on the first collection, its white arc filling as time goes by. */
export function Ring({ playing }: { playing: boolean }) {
  const k = useSharedValue(0.12);
  const arc = useMemo(() => {
    const r = (SIZE - LINE) / 2;
    return Skia.PathBuilder.Make()
      .addArc({ x: LINE / 2, y: LINE / 2, width: r * 2, height: r * 2 }, -90, 359.9)
      .build();
  }, []);
  useEffect(() => {
    if (!playing) return;
    const left = 1 - k.get();
    // First what is left of this round, then whole ones.
    k.set(
      withTiming(1, { duration: LENGTH * left, easing: Easing.linear }, (done) => {
        if (!done) return;
        k.set(0);
        k.set(withRepeat(withTiming(1, { duration: LENGTH, easing: Easing.linear }), -1));
      }),
    );
    return () => cancelAnimation(k);
  }, [playing, k]);
  return (
    <View style={styles.ring}>
      <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb" pointerEvents="none">
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - LINE} color="rgba(22,36,66,0.92)" />
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={(SIZE - LINE) / 2} style="stroke" strokeWidth={LINE} color="rgba(108,122,158,0.85)" />
        <Path path={arc} end={k} style="stroke" strokeWidth={LINE} color="#DCE6F5" />
      </Canvas>
      <Icon sf={playing ? 'pause.fill' : 'play.fill'} ion={playing ? 'pause' : 'play'} size={12.5} color="#fff" />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
});
