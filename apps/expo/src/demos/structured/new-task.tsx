import { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { Form } from './form';
import { at, clamp, mix, ramp, SHRINK, st, SWELL } from './theme';
import type { Planner } from './use-planner';
import type { Screen } from './week';

/** What the sheet is opened for: a day, and a time if a gap was tapped. */
export type NewTaskRequest = { day: number; start?: number };

type Props = { request: NewTaskRequest | null; screen: Screen; bottom: number; planner: Planner; open: SharedValue<number>; onDone: () => void };

/** How far along the drop hangs in the air, and how wide it is there. */
const DROP = 0.4;
const COIN = 146;
/** The page's corners. No rounder than this, or the button behind it looks out past them. */
const CORNER = Math.min(DISPLAY_CORNER_RADIUS, 50);

const dropKeyboard = () => Keyboard.dismiss();

/**
 * The + is the sheet. On the way up it lets go of its corner as a drop, loses
 * its colour and swells into the page; on the way back the page shrinks
 * straight into the button. What is in it is laid out once at full size and
 * only scaled, and it comes and goes under a cover rather than by fading
 * itself: glass inside a view that fades switches off.
 */
export function NewTask({ request, screen, bottom, planner, open, onDone }: Props) {
  const { width: W, height: H, inset } = screen;
  const [session, setSession] = useState(0);
  const [up, setUp] = useState(false);
  /** 1 on the way up, which goes by a detour; 0 on the way back, straight. */
  const bow = useSharedValue(1);

  const opened = useRef(false);
  useEffect(() => {
    if (!request || opened.current) return;
    opened.current = true;
    setUp(true);
    bow.set(1);
    // It hangs in the air for a moment, which is when the keyboard is being fetched, and then they grow together.
    open.set(withSequence(withTiming(DROP, { duration: 250, easing: Easing.out(Easing.cubic) }), withSpring(1, SWELL)));
  }, [request, bow, open]);

  const reset = () => {
    opened.current = false;
    setSession((n) => n + 1);
    onDone();
  };
  const hide = () => {
    dropKeyboard();
    setUp(false);
    bow.set(withTiming(0, { duration: 90 }));
    open.set(withSpring(0, SHRINK, (done) => done && scheduleOnRN(reset)));
  };

  const from = useSharedValue(1);
  const dragged = useSharedValue(false);
  const pull = usePanGesture({
    enabled: up,
    activeOffsetY: 10,
    failOffsetX: [-14, 14],
    onBegin: () => {
      'worklet';
      dragged.set(false);
    },
    onActivate: () => {
      'worklet';
      dragged.set(true);
      from.set(open.get());
      bow.set(withTiming(0, { duration: 160 }));
      scheduleOnRN(dropKeyboard);
    },
    onUpdate: (e) => {
      'worklet';
      open.set(clamp(from.get() - e.translationY / (H * 0.95), 0.2, 1));
    },
    onDeactivate: (e) => {
      'worklet';
      const velocity = -e.velocityY / (H * 0.95);
      if (open.get() + velocity * 0.16 < 0.8) scheduleOnRN(hide);
      else open.set(withSpring(1, { ...SWELL, velocity }));
    },
  });

  const SIZE = at.tabsHeight;
  const bx = W - at.tabsSide - SIZE / 2;
  const by = H - at.tabs - SIZE / 2;
  const tall = H - inset;

  const box = useDerivedValue(() => {
    const p = open.get();
    const b = bow.get();
    const k = clamp(p, 0, 1);
    // The detour: first to a point above the corner, hardly larger than a coin, then out to the full page.
    const lift = ramp(k, 0, DROP);
    const spread = ramp(k, DROP, 1);
    const w = mix(b, mix(p, SIZE, W), mix(spread, mix(lift, SIZE, COIN), W));
    const round = ramp(k, DROP, 0.72);
    const h = mix(b, mix(p, SIZE, tall), w * mix(round, 1, tall / W));
    const x = mix(b, mix(p, bx, W / 2), mix(spread, mix(lift, bx, W * 0.66), W / 2));
    const y = mix(b, mix(p, by, inset + tall / 2), mix(spread, mix(lift, by, H * 0.69), inset + tall / 2));
    return { w: Math.max(w, SIZE * 0.86), h: Math.max(h, SIZE * 0.86), x, y };
  });
  const shape = useAnimatedStyle(() => {
    const { w, h, x, y } = box.get();
    const p = open.get();
    const corner = Math.min(mix(ramp(p, 0.25, 0.9), Math.max(31, w * 0.5), CORNER), w / 2, h / 2);
    return {
      width: w,
      // At rest it reaches past the screen's edge, whose own corners are then the lower ones.
      height: h + CORNER * ramp(p, 0.9, 1),
      borderRadius: corner,
      borderColor: st.accent,
      borderWidth: 0.7 * (1 - ramp(p, 0.6, 0.85)),
      // At rest the real glass button is underneath, and this is nowhere.
      transform: [{ translateX: p < 0.004 && p > -0.004 ? W * 3 : x - w / 2 }, { translateY: y - h / 2 }],
    };
  });
  const inside = useAnimatedStyle(() => ({ transform: [{ scale: box.get().w / W }] }));
  // White on the way up; on the way back the button's own colour comes over the page.
  const cover = useAnimatedStyle(() => {
    const p = open.get();
    return { opacity: mix(bow.get(), 1 - ramp(p, 0.12, 0.72), 1 - ramp(p, DROP + 0.03, 0.82)) };
  });
  const dye = useAnimatedStyle(() => ({ opacity: mix(bow.get(), 1, 1 - ramp(open.get(), 0.02, 0.26)) }));
  const plus = useAnimatedStyle(() => {
    const p = open.get();
    return { opacity: mix(bow.get(), 1 - ramp(p, 0.1, 0.5), 1 - ramp(p, 0.04, 0.24)), transform: [{ scale: 1 + 1.6 * clamp(p, 0, 1) }] };
  });
  const dim = useAnimatedStyle(() => ({ opacity: 0.225 * mix(bow.get(), ramp(open.get(), 0.05, 0.6), ramp(open.get(), DROP + 0.01, 0.62)) }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.dim, dim]} pointerEvents={up ? 'auto' : 'none'} />
      <Animated.View style={[styles.shape, shape]} pointerEvents={up ? 'auto' : 'none'} accessibilityElementsHidden={!up} accessibilityViewIsModal={up}>
        <Animated.View style={[styles.inside, { width: W, height: tall }, inside]}>
          <Form key={session} active={up} request={request} width={W} height={tall} bottom={bottom} planner={planner} grab={pull} dragged={dragged} onClose={hide} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.cover, cover]} pointerEvents="none">
          <Animated.View style={[StyleSheet.absoluteFill, styles.dye, dye]} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.middle, plus]} pointerEvents="none">
          <Icon sf="plus" ion="add" size={23} color="#FFFFFF" weight="semibold" />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

export type Grab = ReturnType<typeof usePanGesture>;

const styles = StyleSheet.create({
  dim: { backgroundColor: '#000000' },
  shape: { position: 'absolute', left: 0, top: 0, overflow: 'hidden', borderCurve: 'continuous', backgroundColor: st.page },
  inside: { position: 'absolute', left: 0, top: 0, transformOrigin: 'left top' },
  cover: { backgroundColor: '#FFFFFF' },
  dye: { backgroundColor: st.button },
  middle: { alignItems: 'center', justifyContent: 'center' },
});
