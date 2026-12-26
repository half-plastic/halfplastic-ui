import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Keyboard, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { Pressable } from '@/components/pressable';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import * as Haptics from '@/utils/haptics';
import { ReceiveScreen, SendScreen, SwapScreen, type Which } from './screens';
import { Tray } from './tray';
import { BUTTON, clamp01, fontSources, ft, mix, MORPH, rubber, TRAY_H } from './theme';
import { TAB_BAR, TabBar, Wallet } from './wallet';

const TRAY_SIDE = 15;
const TRAY_RADIUS = 28;
/** The button's size against the tray's: the tray's contents start at this scale. */
const SEED = BUTTON / TRAY_H;
/** The tray's contents drop below the status bar as the shape reaches it, and a screen's rise from under it. */
const TRAY_DROP = 44;
const SCREEN_RISE = 28;

/** 0: the button. 1: the tray. 2: a full screen. */
type Stage = 0 | 1 | 2;

/**
 * Family's action button. The button, the tray and the Send / Swap / Receive
 * screens are one black view whose frame is a function of two numbers: `tray`
 * takes it from button to tray, `screen` from tray to the whole display. What
 * is inside is never laid out again, only scaled with the frame, and each
 * layer crossfades with the next. So any move can be caught, dragged or
 * reversed half-way, because there is only ever the one shape.
 */
export function FamilyTrayScreen() {
  const [fontsLoaded] = useFonts(fontSources);
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [stage, setStage] = useState<Stage>(0);
  const [open, setOpen] = useState<Which>('swap');
  const [found, setFound] = useState(false);

  const tray = useSharedValue(0);
  const screen = useSharedValue(0);
  // How solid the screen's contents are. Not the same as `screen`: going up
  // they are there at once, under the fading tray; coming down they fade.
  const solid = useSharedValue(0);
  const which = useSharedValue<Which>('swap');
  const press = useSharedValue(0);
  const from = useSharedValue(0);

  const trayW = W - TRAY_SIDE * 2;
  const trayTop = H - Math.max(insets.bottom - 2, TRAY_SIDE) - TRAY_H;
  const buttonLeft = W - 20 - BUTTON;
  const buttonTop = H - insets.bottom - TAB_BAR - 22 - BUTTON;

  // Every move starts a frame after its state change, so the commit doesn't
  // swallow the first steps of the spring.
  const goTray = (velocity = 0) => {
    Keyboard.dismiss();
    setStage(1);
    requestAnimationFrame(() => {
      tray.set(withSpring(1, MORPH));
      screen.set(withSpring(0, { ...MORPH, velocity }));
      solid.set(withSpring(0, MORPH));
    });
  };
  const goButton = (velocity = 0) => {
    setStage(0);
    requestAnimationFrame(() => {
      tray.set(withSpring(0, { ...MORPH, velocity }));
      screen.set(withSpring(0, MORPH));
      solid.set(withSpring(0, MORPH));
    });
  };
  const goScreen = (next: Which) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    which.set(next);
    setOpen(next);
    setStage(2);
    requestAnimationFrame(() => {
      tray.set(withSpring(1, MORPH));
      screen.set(withSpring(1, MORPH));
      // The code is one bright square, so it fades up with the shape instead.
      solid.set(next === 'receive' ? withSpring(1, MORPH) : withTiming(1, { duration: 70 }));
    });
  };
  const openTray = () => {
    setFound(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // The press area unmounts with this, so its press-out never comes.
    press.set(withTiming(0, { duration: 160 }));
    goTray();
  };

  // Pull the shape down and its top edge follows the finger, a stage at a time.
  const pull = usePanGesture({
    enabled: stage > 0,
    activeOffsetY: [-12, 12],
    failOffsetX: [-24, 24],
    onActivate: (e) => {
      'worklet';
      const value = stage === 2 ? screen : tray;
      const travel = stage === 2 ? trayTop : buttonTop - trayTop;
      from.set(value.get() + e.translationY / travel);
    },
    onUpdate: (e) => {
      'worklet';
      const value = stage === 2 ? screen : tray;
      const travel = stage === 2 ? trayTop : buttonTop - trayTop;
      const to = from.get() - e.translationY / travel;
      const over = stage === 2 ? 0 : rubber(Math.max(0, to - 1), 0.05);
      value.set(clamp01(to) + over);
    },
    onDeactivate: (e) => {
      'worklet';
      const value = stage === 2 ? screen : tray;
      const travel = stage === 2 ? trayTop : buttonTop - trayTop;
      const velocity = -e.velocityY / travel;
      const landing = value.get() + velocity * 0.12;
      if (landing < 0.62) {
        if (stage === 2) scheduleOnRN(goTray, velocity);
        else scheduleOnRN(goButton, velocity);
      } else {
        value.set(withSpring(1, { ...MORPH, velocity }));
      }
    },
  });

  const shape = useAnimatedStyle(() => {
    const p = tray.get();
    const q = screen.get();
    const top = mix(mix(buttonTop, trayTop, p), 0, q);
    const left = mix(mix(buttonLeft, TRAY_SIDE, p), 0, q);
    const width = mix(mix(BUTTON, trayW, p), W, q);
    const height = mix(mix(BUTTON, TRAY_H, p), H, q);
    return {
      top,
      left,
      width,
      height,
      borderRadius: mix(mix(BUTTON / 2, TRAY_RADIUS, clamp01(p)), DISPLAY_CORNER_RADIUS, clamp01(q)),
      transform: [{ scale: 1 - 0.08 * press.get() }],
    };
  });

  const trayStyle = useAnimatedStyle(() => {
    const p = tray.get();
    const q = screen.get();
    const width = mix(mix(BUTTON, trayW, p), W, q);
    // Scaled a touch larger than the shape while it is small, so the edges crop it.
    const scale = p < 1 ? mix(mix(SEED, 1, p), W / trayW, q) : width / trayW;
    return {
      opacity: clamp01(p * 1.15 - 0.05) * (1 - clamp01(q)),
      transform: [{ translateX: (width - trayW * scale) / 2 }, { translateY: TRAY_DROP * q }, { scale }],
    };
  });

  // The plus stays where it is on the display while the shape grows past it.
  const plus = useAnimatedStyle(() => {
    const p = tray.get();
    return {
      opacity: 1 - clamp01(p * 1.3),
      transform: [{ translateX: buttonLeft - mix(buttonLeft, TRAY_SIDE, p) }, { translateY: buttonTop - mix(buttonTop, trayTop, p) }],
    };
  });
  const page = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.1 * screen.get() }] }));
  const dim = useAnimatedStyle(() => ({ opacity: 0.5 * clamp01(screen.get()) }));

  if (!fontsLoaded) return <View style={styles.root} />;

  const layer = { screen, solid, which, tray, W, trayW, top: insets.top };

  return (
    <View style={styles.root}>
      <StatusBar style={stage === 2 ? 'light' : 'dark'} animated />

      <Animated.View style={[StyleSheet.absoluteFill, page]} pointerEvents={stage === 0 ? 'auto' : 'none'}>
        <Wallet />
        <TabBar />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.dim, dim]} pointerEvents="none" />
      {stage === 1 ? (
        <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={() => goButton()} accessibilityRole="button" accessibilityLabel="Close menu" />
      ) : null}

      <GestureDetector gesture={pull}>
        <Animated.View style={[styles.shape, shape]}>
          <Layer {...layer} id="send" active={stage === 2 && open === 'send'}>
            <SendScreen onClose={() => goTray()} />
          </Layer>
          <Layer {...layer} id="swap" active={stage === 2 && open === 'swap'}>
            <SwapScreen onClose={() => goTray()} />
          </Layer>
          <Layer {...layer} id="receive" active={stage === 2 && open === 'receive'}>
            <ReceiveScreen onClose={() => goTray()} />
          </Layer>

          <Animated.View
            style={[styles.tray, { width: trayW, height: TRAY_H }, trayStyle]}
            pointerEvents={stage === 1 ? 'auto' : 'none'}
            accessibilityElementsHidden={stage !== 1}>
            <Tray onPick={goScreen} />
          </Animated.View>

          <Animated.View style={[styles.plus, plus]} pointerEvents="none">
            <View style={styles.plusH} />
            <View style={styles.plusV} />
          </Animated.View>
          {stage === 0 ? (
            <Pressable
              style={StyleSheet.absoluteFill}
              hitSlop={8}
              onPressIn={() => press.set(withTiming(1, { duration: 90 }))}
              onPressOut={() => press.set(withTiming(0, { duration: 160 }))}
              onPress={openTray}
              accessibilityRole="button"
              accessibilityLabel="Send, swap or receive"
            />
          ) : null}
        </Animated.View>
      </GestureDetector>
      <Hint show={!found && stage === 0} at={{ x: buttonLeft - 2, y: buttonTop + BUTTON * 0.6 }} words={{ x: -92, y: 6 }} bend={0.2} text="tap here" />
    </View>
  );
}

type LayerProps = {
  id: Which;
  which: SharedValue<Which>;
  screen: SharedValue<number>;
  solid: SharedValue<number>;
  tray: SharedValue<number>;
  W: number;
  trayW: number;
  top: number;
  active: boolean;
  children: React.ReactNode;
};

/** One of the three screens, at the display's width, scaled with the shape from its top left corner. */
function Layer({ id, which, screen, solid, tray, W, trayW, top, active, children }: LayerProps) {
  const style = useAnimatedStyle(() => {
    const q = screen.get();
    return {
      opacity: which.get() === id ? clamp01(solid.get()) : 0,
      transform: [{ translateY: -SCREEN_RISE * (1 - q) }, { scale: mix(mix(BUTTON, trayW, tray.get()), W, q) / W }],
    };
  });
  return (
    <Animated.View
      style={[styles.layer, { width: W, paddingTop: top }, style]}
      pointerEvents={active ? 'auto' : 'none'}
      accessibilityElementsHidden={!active}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ft.page },
  dim: { backgroundColor: '#000000' },
  shape: {
    position: 'absolute',
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: ft.shape,
    boxShadow: '0px 5px 18px rgba(20,10,40,0.13)',
  },
  layer: { position: 'absolute', top: 0, left: 0, transformOrigin: 'top left' },
  tray: { position: 'absolute', top: 0, left: 0, transformOrigin: 'top left' },
  plus: { position: 'absolute', left: BUTTON / 2 - 10, top: BUTTON / 2 - 10, width: 20, height: 20 },
  plusH: { position: 'absolute', top: 8.75, left: 0, width: 20, height: 2.5, borderRadius: 1.25, backgroundColor: ft.text },
  plusV: { position: 'absolute', left: 8.75, top: 0, width: 2.5, height: 20, borderRadius: 1.25, backgroundColor: ft.text },
});
