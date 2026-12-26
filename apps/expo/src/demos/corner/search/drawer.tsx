import { BlurView } from 'expo-blur';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';

import { IconButton } from '../bits';
import { cf, co } from '../theme';
import { KINDS } from './data';
import { CARD, type Rests } from './layout';
import { PlaceCard, type Mark } from './place-card';
import type { StageMotion } from './use-stage';
import { VibeCard } from './vibe-card';

type Props = {
  motion: StageMotion;
  rests: Rests;
  /** The screen has arrived: glass made during a push gets stuck. */
  ready: boolean;
  onLocate: () => void;
};

/** The sheet of milky glass at the bottom, what is in it, and the buttons that ride on its edge. */
export function Drawer({ motion, rests, ready, onLocate }: Props) {
  const { width, height } = useWindowDimensions();
  const { stage, query, places, top, scroll, tools, bubble, vibe, cards, dragged, pan, page, submit } = motion;
  const [marks, setMarks] = useState<ReadonlySet<string>>(new Set());
  const mark = useCallback((id: string, what: Mark) => {
    setMarks((was) => {
      const now = new Set(was);
      const key = `${id} ${what}`;
      if (!now.delete(key)) now.add(key);
      return now;
    });
  }, []);

  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() - CARD.head }] }));
  const riding = useAnimatedStyle(() => ({ opacity: tools.get() }));
  const looking = useAnimatedStyle(() => ({ opacity: bubble.get() }));
  // Its corners are round at the bottom of the screen and nearly square once it is up.
  const edge = useAnimatedStyle(() => {
    const r = interpolate(top.get(), [rests.open, rests.shut], [10, 30], 'clamp');
    return { borderTopLeftRadius: r, borderTopRightRadius: r };
  });
  const rolled = useAnimatedStyle(() => ({ opacity: cards.get(), transform: [{ translateY: -scroll.get() }] }));
  const typing = stage === 'search';

  return (
    <Animated.View style={[styles.drawer, moved]} pointerEvents="box-none">
      <Animated.View style={[styles.tools, riding]} pointerEvents={typing ? 'none' : 'box-none'} accessibilityElementsHidden={typing}>
        <View style={styles.above} pointerEvents="box-none">
          <IconButton filled sf="location.fill" ion="navigate" size={28.5} icon={14} label="Where I am" onPress={onLocate} />
          <Animated.View style={[styles.bubble, looking]} pointerEvents="none" accessibilityElementsHidden={stage !== 'busy'} accessibilityLiveRegion="polite">
            <View style={styles.spinner}>
              <ActivityIndicator size="small" color={co.paper} />
            </View>
            <Text style={styles.searching} allowFontScaling={false}>
              searching
            </Text>
          </Animated.View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.kinds} contentContainerStyle={styles.kindsRow}>
          {KINDS.map(({ kind, emoji }) => {
            const on = query === kind;
            return (
              <Pressable
                key={kind}
                onPress={() => submit(kind)}
                accessibilityRole="button"
                accessibilityLabel={kind}
                accessibilityState={{ selected: on }}
                style={({ pressed }) => [styles.kind, on && styles.kindOn, pressed && styles.pressed]}>
                <Text style={[styles.kindText, on && { color: co.paper }]} allowFontScaling={false}>
                  <Text style={styles.emoji}>{emoji}</Text> {kind}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, { height: height + 300 }, edge]} collapsable={false}>
          {ready ? <BlurView intensity={60} tint="light" style={StyleSheet.absoluteFill} /> : null}
          <View style={[StyleSheet.absoluteFill, styles.milk]} />
          <Animated.View style={[styles.cards, rolled]} pointerEvents={stage === 'found' ? 'auto' : 'none'} accessibilityElementsHidden={stage !== 'found'}>
            {places.map((place, i) => (
              <View key={place.id} style={[styles.slot, { top: i * page }]}>
                <PlaceCard
                  place={place}
                  width={width - CARD.side * 2}
                  height={rests.card}
                  saved={marks.has(`${place.id} saved`)}
                  visited={marks.has(`${place.id} visited`)}
                  dragged={dragged}
                  onMark={mark}
                />
              </View>
            ))}
          </Animated.View>
          <VibeCard shown={vibe} active={typing} dragged={dragged} onPick={submit} />
          <Animated.View style={[styles.handle, riding]} pointerEvents="none" />
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  drawer: { position: 'absolute', left: 0, right: 0, top: 0 },
  sheet: { overflow: 'hidden' },
  milk: { backgroundColor: 'rgba(250,250,250,0.78)' },
  handle: { position: 'absolute', top: 7.5, alignSelf: 'center', width: 50, height: 4.5, borderRadius: 2.25, backgroundColor: co.handle },
  cards: { position: 'absolute', left: 0, right: 0, top: CARD.head },
  slot: { position: 'absolute', left: CARD.side },
  tools: { position: 'absolute', left: 0, right: 0, top: -82, height: 82 },
  above: { position: 'absolute', left: 16.5, top: 8.5, flexDirection: 'row', gap: 8.5 },
  bubble: { height: 28.5, borderRadius: 14.25, paddingLeft: 12, paddingRight: 12, gap: 13, flexDirection: 'row', alignItems: 'center', backgroundColor: co.ink },
  spinner: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center', transform: [{ scale: 0.8 }] },
  searching: { fontFamily: cf.bold, fontSize: 12, color: co.paper },
  kinds: { position: 'absolute', left: 0, right: 0, top: 40, height: 40 },
  kindsRow: { paddingHorizontal: 13, paddingTop: 5, gap: 13 },
  kind: {
    height: 27.5,
    borderRadius: 14,
    paddingHorizontal: 9,
    justifyContent: 'center',
    backgroundColor: co.paper,
    boxShadow: '0px 0px 2.5px rgba(20,18,28,0.28)',
  },
  kindOn: { backgroundColor: co.ink },
  pressed: { opacity: 0.6 },
  kindText: { fontFamily: cf.text, fontSize: 13, color: '#2B2A2E' },
  emoji: { fontSize: 14 },
});
