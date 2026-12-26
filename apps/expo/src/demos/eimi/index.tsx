import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { CardFace, CardSlot, Row } from './cards';
import {
  CARD_H,
  CARD_W,
  em,
  font,
  ROW_A,
  ROW_A_CENTRE,
  ROW_A_Y,
  ROW_B,
  ROW_B_HERO,
  ROW_B_Y,
  TOPIC_AT,
  TOPICS,
  VERB_AT,
  VERBS,
} from './theme';
import { Wobble } from './words';

const WANT = { text: 'I WANT TO', color: em.blue };
const SIZE = 40;
/** The words shrink to this to sit inside a card. */
const IN_CARD = 0.52;
/** How far the wordmark sinks to make room for the words. */
const SINK = 78;
/** Points per second the rows drift, lower row and upper row. */
const SPEED_B = 44;
const SPEED_A = 28;
/** How long the finished wall of cards is on show before the loop starts over. */
const SHOW_S = 4.6;
const OUT = Easing.out(Easing.cubic);

/** The two bars are a pair of eyes. They blink, and glance to one side now and then. */
function Eyes() {
  const lid = useSharedValue(1);
  const look = useSharedValue(0);
  useEffect(() => {
    const blink = withSequence(withTiming(0.12, { duration: 70 }), withTiming(1, { duration: 110 }));
    lid.set(
      withRepeat(
        withSequence(withDelay(1900, blink), withDelay(260, blink), withDelay(2700, blink)),
        -1,
      ),
    );
    look.set(
      withRepeat(
        withSequence(
          withDelay(3200, withTiming(1, { duration: 180 })),
          withDelay(700, withTiming(-1, { duration: 220 })),
          withDelay(600, withTiming(0, { duration: 180 })),
        ),
        -1,
      ),
    );
  }, [lid, look]);
  const eye = useAnimatedStyle(() => ({
    transform: [{ translateX: look.get() * 3 }, { scaleY: lid.get() }],
  }));
  return (
    <View style={styles.eyes}>
      <Animated.View style={[styles.eye, eye]} />
      <Animated.View style={[styles.eye, eye]} />
    </View>
  );
}

/**
 * Eimi's welcome screen, which is one animation on a loop. Words rattle
 * through like a slot machine ("I want to… learn… computer key points"), the
 * answer shrinks into an empty card among other empty cards, the card is
 * picked, bursts into colour, and the whole wall follows it and drifts.
 */
export function EimiScreen() {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const T = insets.top - 59;
  const [loaded] = useFonts({ Fredoka_600SemiBold, Nunito_800ExtraBold });

  const [want, setWant] = useState(false);
  const [verb, setVerb] = useState<number | null>(null);
  const [topic, setTopic] = useState<number | null>(null);
  /** The reel has stopped: swap the wobbling letters for still ones. */
  const [settled, setSettled] = useState(false);

  const gather = useSharedValue(1);
  const colour = useSharedValue(1);
  const drift = useSharedValue(0);
  const sink = useSharedValue(0);
  const words = useSharedValue(0);
  const shrink = useSharedValue(0);
  const picked = useSharedValue(0);
  const wiggle = useSharedValue(0);
  const pop = useSharedValue(0);
  const face = useSharedValue(1);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!loaded) return;
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    const startDrift = () => {
      drift.set(0);
      drift.set(withTiming(SHOW_S + 1, { duration: (SHOW_S + 1) * 1000, easing: Easing.linear }));
    };

    const run = () => {
      timers.current = [];
      // Clear the stage: the cards are gone and the wordmark sinks.
      cancelAnimation(drift);
      gather.set(0);
      colour.set(0);
      face.set(0);
      picked.set(0);
      pop.set(0);
      shrink.set(0);
      // Not before the reel: the last round's words are still mounted for a frame or two.
      words.set(0);
      drift.set(0);
      sink.set(withSpring(1, { duration: 520, dampingRatio: 0.85 }));
      setSettled(false);
      setWant(false);
      setVerb(null);
      setTopic(null);

      // The reel.
      const reel = 450;
      at(reel, () => {
        words.set(1);
        setWant(true);
      });
      VERB_AT.forEach((ms, i) => at(reel + ms, () => setVerb(i)));
      TOPIC_AT.forEach((ms, i) => at(reel + ms, () => setTopic(i)));

      // The answer becomes a card, and empty cards gather round it.
      const settle = reel + 2250;
      at(settle, () => {
        setSettled(true);
        shrink.set(withTiming(1, { duration: 560, easing: OUT }));
        gather.set(withDelay(140, withTiming(1, { duration: 640, easing: OUT })));
      });

      // It is picked: a green edge, a shiver.
      const pick = settle + 1900;
      at(pick, () => {
        Haptics.selectionAsync();
        picked.set(withTiming(1, { duration: 240 }));
        wiggle.set(
          withDelay(
            260,
            withSequence(
              withTiming(-3.2, { duration: 120 }),
              withTiming(3, { duration: 150 }),
              withTiming(-2, { duration: 140 }),
              withTiming(1.4, { duration: 130 }),
              withTiming(0, { duration: 120 }),
            ),
          ),
        );
      });

      // It bursts into colour, a size too big, then drops back into its place.
      const burst = pick + 1050;
      at(burst, () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        words.set(withTiming(0, { duration: 90 }));
        face.set(withTiming(1, { duration: 130 }));
        pop.set(withSpring(1, { duration: 460, dampingRatio: 0.55 }));
      });
      at(burst + 820, () => pop.set(withSpring(0, { duration: 520, dampingRatio: 0.78 })));

      // The rest of the wall follows it, starts to drift, and the wordmark comes back up.
      const bloom = burst + 1150;
      at(bloom, () => {
        colour.set(withTiming(1, { duration: 520 }));
        startDrift();
      });
      at(bloom + 420, () => sink.set(withSpring(0, { duration: 620, dampingRatio: 0.82 })));

      at(bloom + SHOW_S * 1000 - 200, () => gather.set(withTiming(0, { duration: 200 })));
      at(bloom + SHOW_S * 1000, run);
    };

    // Open on the finished wall, as if the loop had just come round.
    startDrift();
    at(2600, () => gather.set(withTiming(0, { duration: 200 })));
    at(2800, run);

    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      timers.current.forEach(clearTimeout);
    };
    // The shared values are stable; this runs once the fonts are in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const heroY = T + ROW_B_Y;
  const heroX = (W - CARD_W) / 2;

  const hero = useAnimatedStyle(() => ({
    opacity: interpolate(gather.get(), [0, 0.5], [0, 1], 'clamp'),
    transform: [
      { translateX: SPEED_B * drift.get() },
      { rotate: `${wiggle.get() + 4 * pop.get()}deg` },
      { scale: (0.86 + 0.14 * gather.get()) * (1 + 0.04 * picked.get() + 0.2 * pop.get()) },
    ],
  }));
  const heroSlot = useAnimatedStyle(() => ({ opacity: 1 - face.get() }));
  const heroPicked = useAnimatedStyle(() => ({ opacity: picked.get() * (1 - face.get()) }));
  const heroFace = useAnimatedStyle(() => ({ opacity: face.get() }));

  const wordsBlock = useAnimatedStyle(() => ({
    opacity: words.get(),
    transform: [
      { rotate: `${wiggle.get()}deg` },
      { scale: interpolate(shrink.get(), [0, 1], [1, IN_CARD]) * (1 + 0.04 * picked.get()) },
    ],
  }));
  // As the words shrink into the card they lose their colours.
  const inColour = useAnimatedStyle(() => ({ opacity: 1 - shrink.get() }));
  const inGrey = useAnimatedStyle(() => ({ opacity: shrink.get() }));

  const brand = useAnimatedStyle(() => ({ transform: [{ translateY: sink.get() * SINK }] }));
  const cta = useAnimatedStyle(() => ({
    opacity: interpolate(sink.get(), [0, 0.5], [1, 0], 'clamp'),
    transform: [{ translateY: sink.get() * 30 }],
  }));

  if (!loaded) return <View style={styles.page} />;

  const reel = (
    <View style={styles.reel}>
      {want ? <Wobble word={WANT} size={SIZE} /> : <View style={styles.reelLine} />}
      <View style={styles.reelLine}>{verb === null ? null : <Wobble key={verb} word={VERBS[verb]} size={SIZE} />}</View>
      <View style={styles.reelTopic}>
        {topic === null ? null : <Wobble key={topic} word={TOPICS[topic]} size={SIZE} />}
      </View>
    </View>
  );

  return (
    <View style={styles.page}>
      <StatusBar style="dark" />

      <Row
        cards={ROW_A}
        centre={ROW_A_CENTRE}
        y={T + ROW_A_Y}
        width={W}
        drift={drift}
        direction={-1}
        speed={SPEED_A}
        colour={colour}
        gather={gather}
      />
      <Row
        cards={ROW_B}
        centre={ROW_B_HERO}
        y={heroY}
        width={W}
        drift={drift}
        direction={1}
        speed={SPEED_B}
        colour={colour}
        gather={gather}
        skip={ROW_B_HERO}
      />

      {/* The card it is all about: empty, then picked, then itself. */}
      <Animated.View style={[styles.hero, { left: heroX, top: heroY }, hero]} pointerEvents="none">
        <Animated.View style={[StyleSheet.absoluteFill, heroSlot]}>
          <CardSlot />
        </Animated.View>
        <Animated.View style={[styles.picked, heroPicked]} />
        <Animated.View style={[StyleSheet.absoluteFill, heroFace]}>
          <CardFace card={ROW_B[ROW_B_HERO]} />
        </Animated.View>
      </Animated.View>

      <Animated.View style={[styles.words, { top: heroY, height: CARD_H }, wordsBlock]} pointerEvents="none">
        <Animated.View style={inColour}>{reel}</Animated.View>
        {settled ? (
          // Inside the card the same words are re-set as a flashcard: a small
          // prompt on top, the answer large and grey. Sized to undo the shrink.
          <Animated.View style={[styles.inCard, inGrey]}>
            <Wobble word={WANT} size={15 / IN_CARD} still />
            <View style={styles.inCardAnswer}>
              <Wobble word={VERBS[VERBS.length - 1]} size={25 / IN_CARD} tint={em.slotText} still />
              <Wobble word={TOPICS[TOPICS.length - 1]} size={25 / IN_CARD} tint={em.slotText} still />
            </View>
          </Animated.View>
        ) : null}
      </Animated.View>

      <View style={[styles.bottom, { bottom: Math.max(insets.bottom, 20) + 8 }]} pointerEvents="box-none">
        <Animated.View style={[styles.brand, brand]} pointerEvents="none">
          <Eyes />
          <Text style={styles.name}>Eimi</Text>
          <Text style={styles.tagline}>Daily cards, for what you{'\n'}care about.</Text>
        </Animated.View>
        <Animated.View style={cta}>
          <Pressable
            onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
            accessibilityRole="button"
            accessibilityLabel="Start exploring">
            {({ pressed }) => (
              <View style={styles.buttonRim}>
                <View style={[styles.button, pressed && styles.buttonDown]}>
                  <Text style={styles.buttonText}>START EXPLORING</Text>
                </View>
              </View>
            )}
          </Pressable>
          <Text style={styles.legal}>
            <Text onPress={Haptics.withTap()} suppressHighlighting accessibilityRole="link">
              PRIVACY
            </Text>
            {'   |   '}
            <Text onPress={Haptics.withTap()} suppressHighlighting accessibilityRole="link">
              TERMS
            </Text>
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: em.page,
    overflow: 'hidden',
  },
  hero: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
  },
  picked: {
    ...StyleSheet.absoluteFill,
    borderRadius: 34,
    borderCurve: 'continuous',
    borderWidth: 3,
    borderColor: em.green,
    backgroundColor: 'rgba(75,190,73,0.13)',
  },
  words: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (CARD_H - CARD_H / IN_CARD) / 2,
    height: CARD_H / IN_CARD,
    alignItems: 'center',
    paddingTop: 20 / IN_CARD,
  },
  inCardAnswer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 24 / IN_CARD,
  },
  reel: {
    alignItems: 'center',
    gap: 3,
  },
  reelLine: {
    height: SIZE * 1.16,
  },
  reelTopic: {
    height: SIZE * 1.16 * 2,
  },
  bottom: {
    position: 'absolute',
    left: 22,
    right: 22,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 26,
  },
  eyes: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 34,
  },
  eye: {
    width: 7.5,
    height: 20,
    borderRadius: 3.75,
    backgroundColor: em.blue,
  },
  name: {
    color: em.ink,
    fontFamily: font.display,
    fontSize: 62,
    lineHeight: 70,
  },
  tagline: {
    marginTop: 12,
    color: em.soft,
    fontFamily: font.body,
    fontSize: 20.5,
    lineHeight: 27,
    textAlign: 'center',
  },
  buttonRim: {
    height: 65,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: em.blueEdge,
  },
  button: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 5,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: em.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDown: {
    top: 4,
    bottom: 1,
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: font.display,
    fontSize: 21,
    letterSpacing: 0.3,
  },
  legal: {
    marginTop: 34,
    textAlign: 'center',
    color: '#BDBDBD',
    fontFamily: font.display,
    fontSize: 11.5,
    letterSpacing: 0.4,
  },
});
