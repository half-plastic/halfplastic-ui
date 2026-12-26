import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  scrollTo,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { ArchivedBy, Glass, PlusTick, T } from './bits';
import { Footer } from './card';
import { pieces, type Piece } from './data';
import type { Flight } from './flight';
import { ar, PILL, RADIUS, type Layout } from './theme';

/** Pull it this far towards its card, or flick it this fast, and it goes home. */
const DISMISS_AT = 0.68;
const DISMISS_FLICK = 550;

type Props = {
  /** The piece whose words are on the page. */
  piece: Piece;
  layout: Layout;
  flight: Flight;
  collected: boolean;
  /** The last few points of the way home: the feed can have the touches again. */
  landing: boolean;
  onCollect: (id: string) => void;
  onClose: () => void;
};

/**
 * The open card. It is always mounted, parked off to the side with every
 * object already drawn, so nothing has to load between the tap and the first
 * frame. What you see is a window (`clip`) onto a panel that grows from the
 * card's edges to the screen's, and behind it a page that never moves: only
 * the object and the words travel to their places on it.
 */
export function Page({ piece, layout: l, flight, collected, landing, onCollect, onClose }: Props) {
  const { p, shown, homing, active, pageY, box, drift, goHome, goBack, hold } = flight;
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const holding = useSharedValue(false);
  const from = useSharedValue({ y: 0, p: 1 });

  const onScroll = useAnimatedScrollHandler((e) => {
    pageY.set(e.contentOffset.y);
  });
  // The next piece starts from the top.
  useAnimatedReaction(
    () => shown.get(),
    (now, before) => {
      if (now !== before) scrollTo(scroller, 0, 0, false);
    },
  );

  // Runs alongside the page's own scrolling, and takes over once the page is at
  // its top and still being pulled down, or when it catches the card in the air.
  const scroll = useNativeGesture({});
  const release = (velocityY: number) => {
    'worklet';
    if (!holding.get()) return;
    holding.set(false);
    const velocity = -velocityY / l.travel;
    if (velocityY > DISMISS_FLICK || (p.get() < DISMISS_AT && velocityY > -DISMISS_FLICK)) goHome(velocity);
    else goBack(velocity);
  };
  const pull = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: [-8, 8],
    failOffsetX: [-24, 24],
    onUpdate: (e) => {
      'worklet';
      if (!holding.get()) {
        if (p.get() > 0.999 && (pageY.get() > 0.5 || e.velocityY <= 0)) return;
        hold();
        holding.set(true);
        from.set({ y: e.translationY, p: p.get() });
        return;
      }
      const g = from.get();
      p.set(Math.min(1, Math.max(0, g.p - (e.translationY - g.y) / l.travel)));
    },
    onDeactivate: (e) => {
      'worklet';
      release(e.velocityY);
    },
    onFinalize: () => {
      'worklet';
      release(0);
    },
  });

  // Parked rather than see-through: this way it is still drawn, and ready.
  const parked = useAnimatedStyle(() => ({ transform: [{ translateX: shown.get() ? 0 : l.W * 2 }] }));
  const clip = useAnimatedStyle(() => {
    const b = box.get();
    return { top: b.clip, height: Math.max(0, b.bottom - b.clip) };
  });
  const panel = useAnimatedStyle(() => {
    const b = box.get();
    return { top: b.top - b.clip, height: Math.max(0, b.bottom - b.top) };
  });
  const still = useAnimatedStyle(() => ({ top: -box.get().top }));
  const words = useAnimatedStyle(() => ({ transform: [{ translateY: drift.get().words }] }));
  const grabber = useAnimatedStyle(() => ({ opacity: interpolate(p.get(), [0.15, 0.6], [0, 1], 'clamp') }));
  const footer = useAnimatedStyle(() => {
    const b = box.get();
    return { top: b.card - b.top, opacity: interpolate(p.get(), [0, 0.22], [1, 0], 'clamp') };
  });
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(p.get(), [0.2, 0.85], [PILL + l.bottom + 60, 0], 'clamp') }],
  }));
  // Off the top the page gives, as the app's does; at the top a pull belongs to the card.
  const scrolling = useAnimatedProps(() => ({
    scrollEnabled: p.get() > 0.999 && !holding.get() && !homing.get(),
    bounces: pageY.get() > 24,
  }));

  return (
    <GestureDetector gesture={pull}>
      <Animated.View style={[StyleSheet.absoluteFill, parked]} pointerEvents={landing ? 'none' : 'auto'} accessibilityViewIsModal>
        <Animated.View style={[styles.clip, clip]}>
          <Animated.View style={[styles.panel, panel]}>
            <Animated.View style={[styles.still, { width: l.W, height: l.H }, still]}>
              <GestureDetector gesture={scroll}>
                <Animated.ScrollView
                  ref={scroller}
                  animatedProps={scrolling}
                  onScroll={onScroll}
                  scrollEventThrottle={1}
                  contentInsetAdjustmentBehavior="never"
                  automaticallyAdjustsScrollIndicatorInsets={false}
                  showsVerticalScrollIndicator={false}
                  scrollsToTop={false}
                  contentContainerStyle={{ paddingTop: l.top + l.hero, paddingBottom: l.bottom + PILL + 72 }}>
                  {pieces.map((it, i) => (
                    <Thing key={it.id} piece={it} index={i} active={active} drift={drift} layout={l} />
                  ))}
                  <Animated.View style={[styles.words, words]}>
                    <Entry piece={piece} />
                  </Animated.View>
                </Animated.ScrollView>
              </GestureDetector>
            </Animated.View>
            <Animated.View style={[styles.footer, { height: l.card }, footer]} pointerEvents="none">
              <Footer piece={piece} collected={collected} onCollect={onCollect} />
            </Animated.View>
            <Animated.View style={[styles.grabber, grabber]}>
              <Pressable
                haptic
                onPress={onClose}
                hitSlop={{ top: 20, bottom: 16, left: 60, right: 60 }}
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={styles.handle}
              />
            </Animated.View>
          </Animated.View>
        </Animated.View>
        <Animated.View style={[styles.pill, { bottom: l.bottom + 14 }, pill]}>
          <Collect on={collected} onPress={() => onCollect(piece.id)} />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

type ThingProps = { piece: Piece; index: number; active: SharedValue<number>; drift: Flight['drift']; layout: Layout };

/** An object on the page. All of them are there; only the open one shows. */
function Thing({ piece, index, active, drift, layout: l }: ThingProps) {
  const style = useAnimatedStyle(() => {
    const on = active.get() === index;
    return { opacity: on ? 1 : 0, transform: [{ translateY: on ? drift.get().object : 0 }] };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.thing, { width: l.picture, height: l.picture, left: (l.W - l.picture) / 2, top: l.objectOnPage - l.picture / 2 }, style]}>
      <Image source={piece.image} style={StyleSheet.absoluteFill} contentFit="contain" />
    </Animated.View>
  );
}

function Entry({ piece }: { piece: Piece }) {
  return (
    <>
      <ArchivedBy name={piece.by} size={12} />
      <T size={32} color={ar.ink} line={37.5} style={styles.title}>
        {piece.name}
      </T>
      <T size={11} color={ar.label} mono track={0.8} style={styles.heading}>
        ARCHIVE ENTRY
      </T>
      <View style={styles.table}>
        <Row label="LOCATION COLLECTED" value={piece.location} />
        <View style={styles.rule} />
        <Row label="CATEGORY" value={piece.category} />
      </View>
      <View style={styles.tags}>
        {piece.tags.map((tag) => (
          <Pressable
            key={tag}
            accessibilityRole="button"
            accessibilityLabel={`Tag ${tag}`}
            style={({ pressed }) => [styles.tag, pressed && styles.tagPressed]}>
            <T size={12} color={ar.tag} mono>
              {tag}
            </T>
          </Pressable>
        ))}
      </View>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <T size={10} color={ar.label} mono>
        {label}
      </T>
      <T size={14}>{value}</T>
    </View>
  );
}

const PILL_W = 107;
const PILL_W_ON = 129;
const GROW = { mass: 1, stiffness: 420, damping: 32 } as const;

function Collect({ on, onPress }: { on: boolean; onPress: () => void }) {
  const width = useAnimatedStyle(() => ({ width: withSpring(on ? PILL_W_ON : PILL_W, GROW) }));
  const tail = useAnimatedStyle(() => ({ opacity: withSpring(on ? 1 : 0, GROW) }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={on ? 'Collected' : 'Collect'} accessibilityState={{ selected: on }}>
      <Animated.View style={[styles.collect, width]}>
        <Glass style={StyleSheet.absoluteFill} />
        <View style={styles.collectWords} pointerEvents="none">
          <PlusTick on={on} size={15.5} plus={ar.ink} tick={ar.ink} />
          <View style={styles.collectText}>
            <T size={16} color={ar.ink} medium>
              Collect
            </T>
            <Animated.View style={tail}>
              <T size={16} color={ar.ink} medium>
                ed
              </T>
            </Animated.View>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  clip: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: ar.panel,
    borderRadius: RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  still: { position: 'absolute', left: 0 },
  thing: { position: 'absolute' },
  footer: { position: 'absolute', left: 0, right: 0 },
  words: { paddingHorizontal: 21 },
  title: { marginTop: 7.5, paddingRight: 34 },
  heading: { marginTop: 28 },
  table: { marginTop: 11.5, borderWidth: 1, borderColor: ar.border, borderRadius: 7, borderCurve: 'continuous' },
  row: { height: 60, paddingLeft: 13.5, justifyContent: 'center', gap: 4 },
  rule: { height: 1, backgroundColor: ar.border },
  tags: { marginTop: 23, flexDirection: 'row', flexWrap: 'wrap', gap: 7.5 },
  tag: { height: 27.5, borderRadius: 14, borderWidth: 1, borderColor: ar.border, paddingHorizontal: 8.5, justifyContent: 'center' },
  tagPressed: { backgroundColor: ar.border },
  grabber: { position: 'absolute', top: 21.3, left: 0, right: 0, alignItems: 'center' },
  handle: { width: 70, height: 4.5, borderRadius: 2.25, backgroundColor: ar.grabber },
  pill: { position: 'absolute', right: 35 },
  collect: { height: PILL, borderRadius: PILL / 2 },
  collectWords: { position: 'absolute', left: 17, top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 2.5 },
  collectText: { flexDirection: 'row' },
});
