import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { CueFace } from './cards';
import { MaskedView } from './masked';
import { CARD_H, CARD_RADIUS, CARD_SIDE, CUES, type Cue } from './theme';
import { Wordmark } from './wordmark';

const N = CUES.length;
const BACKGROUNDS = [...CUES.map((c) => c.bg), CUES[0].bg];
const STEPS = BACKGROUNDS.map((_, i) => i);
/** What is written on the coloured screen: each card's accent, a shade deeper. */
const TONES = [...CUES.map((c) => c.tone), CUES[0].tone];

// How a card sits at each depth in the stack: 0 is on top, 3 is out of sight.
const DEPTH = [0, 1, 2, 3];
const SCALE = [1, 0.9, 0.8, 0.72];
const DROP = [0, 25, 45, 52];
const FADE = [1, 0.6, 0.4, 0];

const SETTLE = { duration: 520, dampingRatio: 0.72 } as const;
const BACK = { duration: 420, dampingRatio: 0.78 } as const;

function swipeHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}
function previewHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * Text and icons in a colour that animates with the screen. Icons can't have
 * their tint animated, so the content is used as a mask over a coloured fill.
 */
function Toned({ tone, height, children }: { tone: SharedValue<number>; height: number; children: ReactNode }) {
  const fill = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(tone.get() % N, STEPS, TONES),
  }));
  return (
    <MaskedView style={{ height, alignSelf: 'stretch' }} maskElement={<View style={styles.mask}>{children}</View>}>
      <Animated.View style={[StyleSheet.absoluteFill, fill]} />
    </MaskedView>
  );
}

/**
 * The small print. Inside `Toned` it is only a mask, which can't be touched,
 * so a clear copy lies exactly over it to catch taps on the links.
 */
function Terms({ clear }: { clear?: boolean }) {
  const link = clear ? undefined : styles.link;
  return (
    <Text style={[styles.terms, clear && styles.clear]}>
      By continuing you agree to the{' '}
      <Text style={link} onPress={Haptics.withTap()} suppressHighlighting accessibilityRole="link">
        Terms
      </Text>{' '}
      and{' '}
      <Text style={link} onPress={Haptics.withTap()} suppressHighlighting accessibilityRole="link">
        Privacy Policy
      </Text>
    </Text>
  );
}

type Deck = {
  /** Index of the card on top. */
  top: SharedValue<number>;
  /** 0 → 1 as the top card leaves and the stack moves up one place. */
  shift: SharedValue<number>;
  dx: SharedValue<number>;
  dy: SharedValue<number>;
  /** 0 → 1 while the top card is held up as a preview. */
  lift: SharedValue<number>;
};

type CardProps = { cue: Cue; index: number; deck: Deck; width: number; rise: number; front: boolean };

function Card({ cue, index, deck, width, rise, front }: CardProps) {
  const card = useAnimatedStyle(() => {
    const d = (((index - deck.top.get()) % N) + N) % N;
    if (d === 0) {
      const x = deck.dx.get();
      const up = deck.lift.get();
      return {
        zIndex: N + 1,
        opacity: 1,
        transform: [
          { translateX: x },
          // Dragged sideways it lifts a little, as if picked up by a corner.
          { translateY: deck.dy.get() * 0.32 - Math.abs(x) * 0.07 - up * rise },
          { rotate: `${(x / width) * 15}deg` },
          { scale: 1 + up * 0.03 },
        ],
      };
    }
    const e = d - deck.shift.get();
    return {
      zIndex: N - d,
      // With the top card held up, the rest of the deck gets out of the way.
      opacity: interpolate(e, DEPTH, FADE, 'clamp') * (1 - deck.lift.get()),
      transform: [
        { translateX: 0 },
        { translateY: interpolate(e, DEPTH, DROP) },
        { rotate: '0deg' },
        { scale: interpolate(e, DEPTH, SCALE) },
      ],
    };
  });
  // A card further down shows only its paper, so the edges peeking out stay blank.
  const face = useAnimatedStyle(() => {
    const d = (((index - deck.top.get()) % N) + N) % N;
    return { opacity: d === 0 ? 1 : interpolate(d - deck.shift.get(), [0, 0.85], [1, 0], 'clamp') };
  });

  return (
    <Animated.View style={[styles.card, { width, backgroundColor: cue.paper }, card]}>
      {/* Only the card on top has buttons you can see. */}
      <Animated.View style={face} pointerEvents={front ? 'auto' : 'none'}>
        <CueFace cue={cue} width={width} active={front} />
      </Animated.View>
    </Animated.View>
  );
}

/**
 * Psst's sign-in screen: a deck of cue cards you can thumb through. Each card
 * brings its own colour, and the whole screen changes with it.
 */
export function PsstScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [front, setFront] = useState(0);

  const cardW = width - 2 * CARD_SIDE;
  const logoTop = height * 0.24;
  const cardTop = height * 0.481;
  const buttonBottom = Math.max(insets.bottom + 36, 70);

  const top = useSharedValue(0);
  const shift = useSharedValue(0);
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const lift = useSharedValue(0);
  const settling = useSharedValue(false);
  /** Which colour the screen is, counted up for ever so it never runs backwards. */
  const tone = useSharedValue(0);
  /** How many of a swipe's two moves are still going. */
  const moving = useSharedValue(0);
  const deck: Deck = { top, shift, dx, dy, lift };

  /** The stack has moved up: make that the new resting state. */
  const land = () => {
    'worklet';
    cancelAnimation(shift);
    cancelAnimation(dx);
    cancelAnimation(dy);
    top.set((top.get() + 1) % N);
    shift.set(0);
    dx.set(0);
    dy.set(0);
    settling.set(false);
  };

  const pan = usePanGesture({
    maxPointers: 1,
    minDistance: 4,
    onBegin: () => {
      'worklet';
      // A new swipe while the last one is still settling: finish that one now.
      if (settling.get()) land();
    },
    onUpdate: (e) => {
      'worklet';
      if (lift.get() > 0.5) {
        dy.set(Math.max(0, e.translationY));
        return;
      }
      dx.set(e.translationX);
      dy.set(e.translationY);
      shift.set(Math.min(1, Math.abs(e.translationX) / (width * 0.55)));
    },
    onDeactivate: (e) => {
      'worklet';
      const x = e.translationX;
      const y = e.translationY;

      if (lift.get() > 0.5) {
        // Held up as a preview: any pull downwards puts it back.
        if (y > 24 || e.velocityY > 300) lift.set(withSpring(0, BACK));
        dy.set(withSpring(0, BACK));
        return;
      }

      const sideways = Math.abs(x) > Math.abs(y);
      if (sideways && (Math.abs(x) > 84 || Math.abs(e.velocityX) > 650)) {
        const dir = x === 0 ? Math.sign(e.velocityX) : Math.sign(x);
        settling.set(true);
        // Whichever takes longer, the card leaving or the stack moving up, says when it is over.
        moving.set(2);
        const arrived = (done?: boolean) => {
          'worklet';
          if (!done) return;
          moving.set(moving.get() - 1);
          if (moving.get() === 0) land();
        };
        dx.set(withTiming(dir * (width + 140), { duration: 320, easing: Easing.out(Easing.quad) }, arrived));
        shift.set(withSpring(1, SETTLE, arrived));
        tone.set(withTiming(Math.round(tone.get()) + 1, { duration: 520, easing: Easing.inOut(Easing.quad) }));
        scheduleOnRN(swipeHaptic);
        scheduleOnRN(setFront, (top.get() + 1) % N);
        return;
      }

      if (!sideways && y < -36 && e.velocityY < -350) {
        // Up for a look, then back down by itself.
        lift.set(
          withSpring(1, { duration: 520, dampingRatio: 0.74 }, (done) => {
            if (done) lift.set(withDelay(2200, withSpring(0, BACK)));
          }),
        );
        scheduleOnRN(previewHaptic);
      }
      dx.set(withSpring(0, BACK));
      dy.set(withSpring(0, BACK));
      shift.set(withSpring(0, BACK));
    },
  });

  const page = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(tone.get() % N, STEPS, BACKGROUNDS),
  }));
  // While a card is held up, everything else steps back.
  const hush = useAnimatedStyle(() => ({ opacity: 1 - 0.72 * lift.get() }));

  return (
    <Animated.View style={[styles.page, page]}>
      <StatusBar style="dark" />

      <Animated.View style={[styles.brand, { top: logoTop }, hush]} pointerEvents="none">
        <Wordmark width={Math.min(290, width * 0.71)} />
        <Toned tone={tone} height={30}>
          <Text style={styles.tagline}>Cue cards for work & play</Text>
        </Toned>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <View style={[styles.deck, { top: cardTop - 40, height: CARD_H + 110 }]}>
          {CUES.map((cue, i) => (
            <Card
              key={cue.kind}
              cue={cue}
              index={i}
              deck={deck}
              width={cardW}
              rise={cardTop - insets.top - 10}
              front={front === i}
            />
          ))}
        </View>
      </GestureDetector>

      <Animated.View style={[styles.hints, { top: height * 0.752 }, hush]} pointerEvents="none">
        <Toned tone={tone} height={52}>
          <View style={styles.hint}>
            <Icon sf="hand.draw" ion="hand-left-outline" size={18} color="#000" />
            <Text style={styles.hintText}>Swipe to look through</Text>
          </View>
          <View style={styles.hint}>
            <Icon sf="hand.point.up.left" ion="hand-right-outline" size={17} color="#000" />
            <Text style={styles.hintText}>Flick up to preview</Text>
          </View>
        </Toned>
      </Animated.View>

      <Animated.View style={[styles.footer, { bottom: buttonBottom - 34 }, hush]}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
          accessibilityRole="button"
          accessibilityLabel="Continue with Apple">
          <Icon sf="apple.logo" ion="logo-apple" size={17} color="#FFFFFF" />
          <Text style={styles.buttonText}>Continue with Apple</Text>
        </Pressable>
        <View>
          <Toned tone={tone} height={34}>
            <Terms />
          </Toned>
          <View style={[StyleSheet.absoluteFill, styles.mask]} pointerEvents="box-none">
            <Terms clear />
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  brand: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  mask: {
    flex: 1,
    alignItems: 'center',
  },
  tagline: {
    marginTop: 4,
    color: '#000',
    fontSize: 17.5,
    letterSpacing: -0.1,
  },
  deck: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingTop: 40,
    alignItems: 'center',
  },
  card: {
    position: 'absolute',
    top: 40,
    height: CARD_H,
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    boxShadow: '0 6 14 rgba(0,0,0,0.1), 0 1 2 rgba(0,0,0,0.08)',
  },
  hints: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  hint: {
    height: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hintText: {
    color: '#000',
    fontSize: 16,
  },
  footer: {
    position: 'absolute',
    left: 19,
    right: 19,
  },
  button: {
    height: 53,
    borderRadius: 26.5,
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17.5,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  terms: {
    marginTop: 13,
    textAlign: 'center',
    color: '#000',
    fontSize: 10,
    fontWeight: '500',
  },
  clear: {
    color: 'transparent',
  },
  link: {
    textDecorationLine: 'underline',
  },
});
