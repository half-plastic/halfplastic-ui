import { GeistMono_400Regular } from '@expo-google-fonts/geist-mono/400Regular';
import { GeistMono_600SemiBold } from '@expo-google-fonts/geist-mono/600SemiBold';
import { GeistMono_700Bold } from '@expo-google-fonts/geist-mono/700Bold';
import { useFonts } from 'expo-font';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, GestureStateManager, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { PressableScale } from '@/components/pressable-scale';
import * as Haptics from '@/utils/haptics';
import { grab, knock, nearest, pull, SHAPE_MID } from './physics';
import { geist, SIDE, wr } from './theme';
import { useWire, WIRE_HEIGHT, WireView } from './wire';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

const ROWS = [
  ['starts', 'tomorrow, 03:00'],
  ['daily limit', '$22.00'],
  ['weekly limit', '$85.00'],
  ['account', 'personal'],
];

/** How near the strand a finger has to land to take hold of it. */
const NEAR = 30;
/** Of the gap between finger and wire, how much the wire closes: a tap beside it plucks it a little. */
const CLOSE_GAP = 0.25;
/** Let go with at least this much pull in it and it snaps rather than drops. */
const SNAP = 34;

const took = () => Haptics.selectionAsync();
const dropped = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
const snapped = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);

/**
 * LCKDN's auto-invest page. The strand of barbed wire under the heading is a
 * thing you can take hold of anywhere, pull out of shape and let go; the page
 * shakes it when it is flung about, and scrolls from everywhere else.
 */
export function LckdnWireScreen() {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /** The recording's status bar is 62 points tall; everything on the page hangs from it. */
  const T = insets.top - 62;
  const [loaded] = useFonts({ GeistMono_400Regular, GeistMono_600SemiBold, GeistMono_700Bold });
  const [on, setOn] = useState(false);
  const [grabbed, setGrabbed] = useState(false);

  const scrollY = useSharedValue(0);
  const wire = useWire(W, scrollY);
  const { strand, wake } = wire;
  const wireTop = T + SHAPE_MID - WIRE_HEIGHT / 2;

  const onScroll = useAnimatedScrollHandler((e) => {
    // Wake it first: the clock notes where the page was when it started.
    wake();
    scrollY.set(e.contentOffset.y);
  });

  /** The finger that has the wire, and the gap it keeps to the spot it took hold of. */
  const finger = useSharedValue(-1);
  const gapX = useSharedValue(0);
  const gapY = useSharedValue(0);

  const hold = usePanGesture({
    manualActivation: true,
    onTouchesDown: (e) => {
      'worklet';
      if (finger.get() >= 0) return;
      const s = strand.get();
      const t = e.changedTouches[0];
      if (!s || !t) return;
      const y = t.y - wireTop;
      const { node, distance } = nearest(s, t.x, y);
      if (distance > NEAR) {
        GestureStateManager.fail(e.handlerTag);
        return;
      }
      finger.set(t.id);
      grab(s, node);
      gapX.set((t.x - s.x[node]) * (1 - CLOSE_GAP));
      gapY.set((y - s.y[node]) * (1 - CLOSE_GAP));
      pull(s, t.x - gapX.get(), y - gapY.get());
      wake();
      GestureStateManager.activate(e.handlerTag);
      scheduleOnRN(took);
      scheduleOnRN(setGrabbed, true);
    },
    onTouchesMove: (e) => {
      'worklet';
      const s = strand.get();
      const t = e.changedTouches.find((touch) => touch.id === finger.get());
      if (s && t) pull(s, t.x - gapX.get(), t.y - wireTop - gapY.get());
    },
    onTouchesUp: (e) => {
      'worklet';
      if (e.changedTouches.some((touch) => touch.id === finger.get())) GestureStateManager.deactivate(e.handlerTag);
    },
    onFinalize: () => {
      'worklet';
      if (finger.get() < 0) return;
      finger.set(-1);
      const s = strand.get();
      if (!s) return;
      s.held = false;
      const pulled = Math.hypot(s.slide, s.dy[s.pivot]);
      if (pulled > SNAP) scheduleOnRN(snapped);
      else if (pulled > 8) scheduleOnRN(dropped);
    },
  });

  const toggle = () => {
    setOn(!on);
    Haptics.notificationAsync(on ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    const speed = on ? -260 : 420;
    wire.touch((s) => {
      'worklet';
      knock(s, W / 2, speed, 46);
    });
  };

  if (!loaded) return <View style={styles.page} />;

  /** The pill's top edge, from the bottom of the screen. */
  const footer = 106 + insets.bottom;

  return (
    <View style={styles.page}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        style={StyleSheet.absoluteFill}
        onScroll={onScroll}
        scrollEventThrottle={1}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical
        showsVerticalScrollIndicator={false}>
        <GestureDetector gesture={hold}>
          <View collapsable={false} style={{ paddingTop: T + 133, paddingBottom: footer + 45 }}>
            <Text style={styles.heading} accessibilityRole="header">
              invest{'\n'}automatically
            </Text>
            <Text style={styles.lead}>Buy VOO after each tracking day.</Text>
            <Text style={styles.body}>
              LCKDN uses cash already in your Alpaca account. No bank transfers or selling investments. Orders are filled during market
              hours, and once submitted, they can’t be canceled here.
            </Text>
            <View style={styles.rows}>
              {ROWS.map(([label, value]) => (
                <View key={label} style={styles.row} accessible accessibilityLabel={`${label}, ${value}`}>
                  <Text style={styles.cell}>{label}</Text>
                  <Text style={styles.cell}>{value}</Text>
                </View>
              ))}
            </View>
            <WireView wire={wire} top={wireTop} />
            {/* Under the wire, between two barbs, where the line below has already ended. */}
            <Hint show={!grabbed} at={{ x: W * 0.68, y: T + SHAPE_MID + 13 }} words={{ x: W * 0.09, y: 44 }} bend={-0.24} text="pull the wire" />
          </View>
        </GestureDetector>
      </Animated.ScrollView>

      {/* iOS 26 softens the page under the status bar by itself; elsewhere it fades out. */}
      {HAS_GLASS ? null : (
        <LinearGradient colors={[wr.page, 'rgba(246,246,244,0)']} style={[styles.top, { height: insets.top + 12 }]} pointerEvents="none" />
      )}

      <View style={[styles.footer, { height: footer + 44 }]} pointerEvents="box-none">
        <LinearGradient
          colors={['rgba(246,246,244,0)', wr.page, wr.page]}
          locations={[0, 0.17, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <PressableScale
          onPress={toggle}
          accessibilityRole="switch"
          accessibilityLabel="Auto investing"
          accessibilityState={{ checked: on }}
          style={styles.pill}>
          <Animated.Text key={String(on)} entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={styles.pillText}>
            {on ? 'auto investing is on' : 'turn on auto investing'}
          </Animated.Text>
        </PressableScale>
        <Text style={styles.small}>{on ? 'First order tomorrow, tap to turn off.' : 'Turning on includes eligible saved balances.'}</Text>
      </View>

      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Close"
        style={[styles.close, { top: insets.top }]}>
        {HAS_GLASS ? (
          <GlassView glassEffectStyle="regular" colorScheme="light" isInteractive style={styles.glass}>
            <Icon sf="xmark" ion="close" size={22} color={wr.ink} weight="regular" />
          </GlassView>
        ) : (
          <View style={[styles.glass, styles.flat]}>
            <Icon sf="xmark" ion="close" size={22} color={wr.ink} weight="regular" />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: wr.page },
  heading: { marginHorizontal: SIDE, color: wr.ink, fontFamily: geist.bold, fontSize: 40, lineHeight: 52 },
  lead: { marginTop: 133.4, marginHorizontal: SIDE, color: wr.ink, fontFamily: geist.semibold, fontSize: 15.7, lineHeight: 21 },
  body: { marginTop: 24, marginLeft: SIDE, marginRight: 14, color: wr.soft, fontFamily: geist.regular, fontSize: 15.75, lineHeight: 21 },
  rows: { marginTop: 15, marginHorizontal: SIDE },
  row: {
    height: 53.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
    borderColor: wr.rule,
  },
  cell: { color: wr.text, fontFamily: geist.regular, fontSize: 16, lineHeight: 21 },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 44, paddingHorizontal: SIDE },
  pill: {
    height: 68,
    borderRadius: 34,
    borderCurve: 'continuous',
    backgroundColor: wr.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { position: 'absolute', color: wr.onInk, fontFamily: geist.semibold, fontSize: 16, lineHeight: 21 },
  small: { marginTop: 16, textAlign: 'center', color: wr.small, fontFamily: geist.regular, fontSize: 10.7, lineHeight: 14 },
  close: { position: 'absolute', right: 15 },
  glass: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  flat: { backgroundColor: '#FBFBFA', borderWidth: 1, borderColor: wr.rule },
});
