import { Canvas, createPicture, Picture, Skia } from '@shopify/react-native-skia';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { soft } from './draw';
import { useCopy, useKit } from './kit';
import { drawFocus } from './scene-focus';
import { drawGroups } from './scene-groups';
import { drawNotes } from './scene-notes';
import { drawOrbit } from './scene-orbit';
import { drawPlaces } from './scene-places';
import { BASE_W, clamp01, ENTER_DELAY, ep, PAGE_GAP, TURN } from './theme';

const PAGES = [
  { title: 'Remember Every\nPlace Worth Saving', body: 'Save the places you discover, and find them when you need them.' },
  { title: 'Focus your map', body: 'Filter your map by category and hide everything else.' },
  { title: 'Remember Why You Saved It', body: 'Add notes and photos, so you remember why each place mattered.' },
  { title: 'Group Places Your Way', body: 'Make lists for trips, favorites, ideas, or anything you want to keep together.' },
  { title: 'Save From Anywhere', body: 'Use the Everyplace share extension to save places from Maps, websites, links, or photos.' },
];
const LAST = PAGES.length - 1;

const SIDE = 30.5;
const BUTTON = 57;
const BUTTON_GAP = 12;
const COPY_GAP = 28;

/**
 * Everyplace's onboarding. All five pages are painted into one Skia canvas by
 * plain functions of time (`scene-*.ts`), each with its own clock. Which page
 * you see is a single number, `at`, that one spring moves: a page's distance
 * from it says how far aside it stands, how blurred and how faded. Tap Next
 * three times fast, or Back in the middle of a turn, and only that spring's
 * target changes.
 */
export function EveryplaceScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const k = W / BASE_W;
  const kit = useKit();
  const copy = useCopy(PAGES, BASE_W - SIDE * 2 + 10);

  const [page, setPage] = useState(0);
  const at = useSharedValue(0);
  /** Seconds since the demo opened, and the moment each page's picture starts. */
  const now = useSharedValue(0);
  const starts = useSharedValue([0.55, 1e9, 1e9, 1e9, 1e9]);

  const ready = kit !== null;
  useFrameCallback((frame) => {
    // A long stall shouldn't make the scenes jump ahead.
    if (ready) now.set(now.get() + Math.min(0.034, (frame.timeSincePreviousFrame ?? 16) / 1000));
  });

  const buttonTop = H - Math.max(insets.bottom - 2, 20) - BUTTON;

  const picture = useDerivedValue(() =>
    createPicture(
      (canvas) => {
        'worklet';
        if (!kit) return;
        const time = now.get();
        const here = at.get();
        canvas.scale(k, k);
        const w = BASE_W;
        const h = H / k;
        const opening = clamp01(time / 0.4);
        for (let i = 0; i < PAGES.length; i++) {
          const off = i - here;
          const away = Math.abs(off);
          if (away >= 0.98) continue;
          const alpha = clamp01(1 - away * 1.12);
          const sigma = away < 0.012 ? 0 : Math.min(1, away * 1.25) * 13;
          canvas.save();
          canvas.translate(off * PAGE_GAP, 0);

          const t = time - starts.get()[i];
          if (t > 0) {
            soft(canvas, -40, -20, w + 80, h, sigma, alpha, () => {
              'worklet';
              if (i === 0) drawPlaces(canvas, kit, t);
              else if (i === 1) drawFocus(canvas, kit, t, w);
              else if (i === 2) drawNotes(canvas, kit, t, w);
              else if (i === 3) drawGroups(canvas, kit, t);
              else drawOrbit(canvas, kit, t, h, w);
            });
          }

          const { title, body } = copy[i];
          const bodyTop = buttonTop / k - COPY_GAP - body.height;
          const titleTop = bodyTop - 12 - title.height;
          soft(canvas, 10, titleTop, w, title.height + body.height + 20, Math.max(sigma, 8 * (1 - opening)), alpha * opening, () => {
            'worklet';
            title.paragraph.paint(canvas, SIDE, titleTop);
            body.paragraph.paint(canvas, SIDE, bodyTop);
          });
          canvas.restore();
        }
      },
      Skia.XYWHRect(0, 0, W, H),
    ),
  );

  const go = (next: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPage(next);
    scheduleOnUI(() => {
      'worklet';
      // Start the page's picture over, unless it is still on screen: then it just carries on.
      if (Math.abs(next - at.get()) > 0.8) {
        const s = [...starts.get()];
        s[next] = now.get() + ENTER_DELAY;
        starts.set(s);
      }
      at.set(withSpring(next, TURN));
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture picture={picture} />
      </Canvas>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={`${PAGES[page].title.replace('\n', ' ')}. ${PAGES[page].body}`}
        pointerEvents="none"
        style={[styles.spoken, { top: buttonTop - 190, height: 180 }]}
      />
      <Buttons
        page={page}
        at={at}
        top={buttonTop}
        width={W - SIDE * k * 2}
        left={SIDE * k}
        onBack={() => go(Math.max(0, page - 1))}
        onNext={() => go(page === LAST ? 0 : page + 1)}
      />
    </View>
  );
}

type ButtonsProps = { page: number; at: SharedValue<number>; top: number; left: number; width: number; onBack: () => void; onNext: () => void };

/** Next has the whole width until there is somewhere to go back to, and gives it up on the same spring that turns the page. */
function Buttons({ page, at, top, left, width, onBack, onNext }: ButtonsProps) {
  const press = useSharedValue(0);
  const next = useAnimatedStyle(() => {
    const shift = (BUTTON + BUTTON_GAP) * clamp01(at.get());
    return { left: shift, width: width - shift, transform: [{ scale: 1 - 0.025 * press.get() }] };
  });
  const back = useAnimatedStyle(() => {
    const p = clamp01(at.get());
    return { opacity: p, transform: [{ scale: 0.6 + 0.4 * p }] };
  });
  const nextLabel = useAnimatedStyle(() => ({ opacity: 1 - clamp01((at.get() - LAST + 1) * 2 - 0.2) }));
  const startLabel = useAnimatedStyle(() => ({ opacity: clamp01((at.get() - LAST + 1) * 2 - 0.8) }));

  return (
    <View style={[styles.buttons, { top, left, width }]}>
      <Animated.View style={[styles.back, back]} pointerEvents={page > 0 ? 'auto' : 'none'}>
        <Pressable onPress={onBack} hitSlop={6} style={({ pressed }) => [styles.fill, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Back">
          <Icon sf="arrow.left" ion="arrow-back" size={20} color="#FFFFFF" weight="semibold" />
        </Pressable>
      </Animated.View>
      <Animated.View style={[styles.next, next]}>
        <Pressable
          onPressIn={() => press.set(withTiming(1, { duration: 90 }))}
          onPressOut={() => press.set(withTiming(0, { duration: 180 }))}
          onPress={onNext}
          style={styles.fill}
          accessibilityRole="button"
          accessibilityLabel={page === LAST ? 'Get started' : 'Next'}>
          <Animated.View style={[styles.label, nextLabel]}>
            <Text style={styles.labelText}>Next</Text>
          </Animated.View>
          <Animated.View style={[styles.label, startLabel]}>
            <Text style={styles.labelText}>Get started</Text>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ep.page },
  spoken: { position: 'absolute', left: 0, right: 0 },
  buttons: { position: 'absolute', height: BUTTON },
  back: { position: 'absolute', left: 0, top: 0, width: BUTTON, height: BUTTON, borderRadius: BUTTON / 2, backgroundColor: ep.back },
  next: { position: 'absolute', top: 0, height: BUTTON, borderRadius: BUTTON / 2, backgroundColor: ep.button, overflow: 'hidden' },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  label: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  labelText: { fontSize: 18.5, fontWeight: '500', color: '#FFFFFF', letterSpacing: -0.2 },
});
