import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { st } from './theme';

/**
 * What the week runs under at the top: its colours come through as a faint
 * warmth. The blur is made only when the demo has slid in, and its strength is
 * nudged whenever the app comes back, or it can stick at full strength.
 */
export function HeaderFrost({ height }: { height: number }) {
  const [ready, setReady] = useState(false);
  const [woken, setWoken] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900);
    const back = AppState.addEventListener('change', (state) => state === 'active' && setWoken((n) => n + 1));
    return () => {
      clearTimeout(t);
      back.remove();
    };
  }, []);
  return (
    <View style={[styles.frost, { height }]} pointerEvents="none">
      {ready ? <BlurView intensity={42 + (woken % 2) * 0.1} tint="light" style={StyleSheet.absoluteFill} /> : null}
      <View style={[StyleSheet.absoluteFill, ready ? styles.veil : styles.solid]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frost: { position: 'absolute', left: 0, right: 0, top: 0, overflow: 'hidden' },
  veil: { backgroundColor: st.page, opacity: 0.86 },
  solid: { backgroundColor: st.page },
});
