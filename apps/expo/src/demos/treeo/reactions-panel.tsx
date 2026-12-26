import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';

import { letters, reactions, type Sticker as StickerData } from './data';
import { Panel, Placeholder } from './panel';
import { HOLD, LAUNCH, layout, rounded } from './theme';
import { useStart } from './use-start';

const LAND = { mass: 1, stiffness: 210, damping: 23 } as const;

/** Where a sticker's middle edge sits: held to one side of the panel, sticking out a little. */
const CORNERS = {
  topLeft: { box: { left: 1, top: 4.5 }, lean: -9 },
  topRight: { box: { right: 3, top: 6 }, lean: 9 },
  bottomLeft: { box: { left: 3, bottom: -5.5 }, lean: -9 },
  bottomRight: { box: { right: 3, bottom: 0 }, lean: 9 },
} as const;

/** A vote somebody just cast. It lands with a small bounce, and shrinks away when the next pair comes. */
function Sticker({ sticker, order, leaving }: { sticker: StickerData; order: number; leaving: boolean }) {
  const size = useSharedValue(0.38);
  const shown = useSharedValue(0);
  useEffect(() => {
    const wait = order * 125;
    if (leaving) {
      size.set(withDelay(wait, withTiming(0.72, { duration: 190 })));
      shown.set(withDelay(wait, withTiming(0, { duration: 170 })));
    } else {
      size.set(withDelay(wait, withSpring(1, LAND)));
      shown.set(withDelay(wait, withTiming(1, { duration: 130 })));
    }
  }, [leaving, order, size, shown]);

  const corner = CORNERS[sticker.corner];
  const style = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ rotate: `${corner.lean}deg` }, { scale: size.value }] }));
  return (
    <Animated.View style={[styles.place, corner.box, style]} pointerEvents={leaving ? 'none' : 'auto'}>
      <PressableScale scale={0.94} accessibilityRole="button" accessibilityLabel={`${sticker.by} reacted ${sticker.word}`} style={styles.sticker}>
        <LinearGradient colors={['#EDF0FC', '#D3DAF1', '#ECF0FB']} locations={[0, 0.66, 1]} style={[StyleSheet.absoluteFill, styles.paper]} />
        <LinearGradient colors={['#0F9FFF', '#0B7BFF', '#0B5CFF']} style={styles.face}>
          {letters[sticker.word].map((l, i) => (
            <Text key={i} style={[styles.letter, { fontSize: l.size, transform: [{ translateY: l.dy }, { rotate: `${l.lean}deg` }] }]}>
              {l.char}
            </Text>
          ))}
        </LinearGradient>
        <Text style={styles.by} numberOfLines={1}>
          <Text style={styles.who}>{sticker.by}</Text> reacted
        </Text>
      </PressableScale>
    </Animated.View>
  );
}

/** Votes as they come in: a pair of stickers over the panel, replaced every few seconds. */
export function ReactionsPanel({ width, clock }: { width: number; clock: SharedValue<number> }) {
  const [turn, setTurn] = useState(-1);
  const start = useCallback(() => setTurn(0), []);
  useStart(clock, LAUNCH.content, start);

  useEffect(() => {
    if (turn < 0) return;
    const id = setTimeout(() => setTurn(turn + 1), HOLD - 100);
    return () => clearTimeout(id);
  }, [turn]);

  return (
    <View style={[styles.root, { width }]}>
      <Panel title="LIVE REACTIONS" width={width} fill={['#15202F', '#21313F', '#354049']}>
        <Placeholder emoji="🚨" clock={clock} until={LAUNCH.content + 0.07} />
      </Panel>
      {[turn - 1, turn]
        .filter((n) => n >= 0)
        .flatMap((n) => reactions[n % reactions.length].map((s, i) => <Sticker key={`${n}-${i}`} sticker={s} order={i} leaving={n !== turn} />))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: layout.panel },
  place: { position: 'absolute' },
  sticker: { height: 70, minWidth: 109, padding: 3.6, borderRadius: 20, borderCurve: 'continuous', boxShadow: '0 3px 9px rgba(0,0,0,0.35)' },
  paper: { borderRadius: 20, borderCurve: 'continuous', borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)' },
  face: { height: 42.5, borderRadius: 16.5, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, boxShadow: 'inset 0 1.5px 0 rgba(90,210,255,0.65), 0 3px 5px rgba(60,80,160,0.35)' },
  letter: { fontFamily: rounded, fontWeight: '900', lineHeight: 32, color: '#FFFFFF', textShadowColor: 'rgba(0,40,140,0.6)', textShadowOffset: { width: 1, height: 1.5 }, textShadowRadius: 1.5 },
  by: { marginTop: 1.5, paddingHorizontal: 9, fontSize: 12.8, lineHeight: 17, letterSpacing: -0.1, color: '#6D7893', textAlign: 'center' },
  who: { fontWeight: '700', color: '#1C2333' },
});
