import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { ACTION, ACTIONS_WIDE, STRETCH, TICKET_IN, type PageActionsProps } from './page-actions.types';
import { ShareIcon, TicketIcon } from './page-icons';

const W0 = (2 * Math.PI) / STRETCH.response;
const SPRING = { mass: 1, stiffness: W0 * W0, damping: 2 * W0 * STRETCH.dampingFraction };

/** Flat version of the circle → capsule page actions, for where there is no glass. */
export function FlatPageActions({ expanded, shown, ticket, onPass, onShare }: PageActionsProps) {
  const open = useSharedValue(expanded ? 1 : 0);
  const seen = useSharedValue(expanded ? 1 : 0);
  useEffect(() => {
    open.set(withSpring(expanded ? 1 : 0, SPRING));
    seen.set(
      expanded
        ? withDelay(TICKET_IN.delay * 1000, withTiming(1, { duration: TICKET_IN.duration * 1000, easing: Easing.inOut(Easing.quad) }))
        : 0,
    );
  }, [expanded, open, seen]);

  const box = useAnimatedStyle(() => ({ opacity: withTiming(shown ? 1 : 0, { duration: shown ? 220 : 120 }) }));
  const shell = useAnimatedStyle(() => ({ width: ACTION + (ACTIONS_WIDE - ACTION) * open.get() }));
  const pass = useAnimatedStyle(() => ({
    opacity: seen.get(),
    transform: [{ translateX: (ACTIONS_WIDE - ACTION) * (1 - open.get()) }],
  }));
  return (
    <Animated.View style={[styles.box, box]} pointerEvents={shown ? 'auto' : 'none'}>
      <Animated.View style={[styles.shell, shell]} />
      <Animated.View style={[styles.slot, pass]} pointerEvents={expanded ? 'auto' : 'none'}>
        <Pressable accessibilityRole="button" accessibilityLabel={ticket ? 'My ticket' : 'Register'} onPress={onPass} style={styles.hit}>
          <TicketIcon held={ticket} />
        </Pressable>
      </Animated.View>
      <View style={styles.slot}>
        <Pressable accessibilityRole="button" accessibilityLabel="Share" onPress={onShare} style={styles.hit}>
          <ShareIcon />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { width: ACTIONS_WIDE, height: ACTION, flexDirection: 'row', justifyContent: 'flex-end' },
  shell: {
    position: 'absolute',
    right: 0,
    top: 0,
    height: ACTION,
    borderRadius: ACTION / 2,
    backgroundColor: 'rgba(60,60,66,0.82)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  slot: { width: ACTION, height: ACTION },
  hit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
