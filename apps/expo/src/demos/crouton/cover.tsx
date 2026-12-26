import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { COVER, cr } from './theme';

/**
 * A full-screen cover: a black page that rises over the one below, which
 * stays put. It is kept mounted off the bottom of the screen, so nothing has
 * to be built while it moves, and a second press turns it round mid-flight.
 */
export function Cover({ open, onHidden, children }: { open: boolean; onHidden?: () => void; children: ReactNode }) {
  const { height } = useWindowDimensions();
  // One that starts out open is simply there.
  const up = useSharedValue(open ? 1 : 0);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    up.set(
      withSpring(open ? 1 : 0, COVER, (landed) => {
        if (landed && !open && onHidden) scheduleOnRN(onHidden);
      }),
    );
    // Only opening and closing should move it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, up]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.get()) * height }] }));
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.page, style]}
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ page: { backgroundColor: cr.bg } });
