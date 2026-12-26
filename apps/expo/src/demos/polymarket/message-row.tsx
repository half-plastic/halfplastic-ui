import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { PLAYERS, type Message, type Viewer } from './data';
import { colors, NUDGE, type } from './theme';

function Face({ from }: { from: Viewer }) {
  const ring = from.side === null ? '#3F7BFF' : PLAYERS[from.side].color;
  return (
    <View style={[styles.ring, { borderColor: ring }]}>
      {typeof from.face === 'number' ? (
        <Image source={from.face} style={styles.face} />
      ) : (
        <LinearGradient colors={from.face} start={{ x: 0.1, y: 0.2 }} end={{ x: 0.9, y: 0.8 }} style={styles.face} />
      )}
    </View>
  );
}

/** Whose side somebody is on, and with how much. */
function Badge({ side, stake }: { side: 0 | 1; stake: number }) {
  const p = PLAYERS[side];
  return (
    <View style={[styles.badge, { backgroundColor: p.tint }]}>
      <Image source={p.flag} style={styles.flag} />
      <Text style={[styles.team, { color: p.color }]}>{p.short.toUpperCase()}</Text>
      <Text style={[styles.stake, { color: p.color }]}>${stake}</Text>
    </View>
  );
}

/**
 * One message. A fresh one opens from no height at all, which is what moves
 * the others up, and fades in as it does.
 */
export const MessageRow = memo(function MessageRow({ message, fresh }: { message: Message; fresh: boolean }) {
  const { from, text } = message;
  const [height, setHeight] = useState(0);
  const open = useSharedValue(fresh ? 0 : 1);
  const room = useAnimatedStyle(() => ({ height: height * open.get(), opacity: Math.max(0, open.get() * 1.5 - 0.5) }));
  const body = (
    <View
      style={[styles.message, fresh && styles.loose]}
      accessible
      accessibilityLabel={`${from.name}${from.side === null ? '' : `, ${from.stake} dollars on ${PLAYERS[from.side].name}`}: ${text}`}
      onLayout={
        fresh
          ? (e) => {
              const h = e.nativeEvent.layout.height;
              if (h === height) return;
              setHeight(h);
              if (open.get() === 0) open.set(withTiming(1, NUDGE));
            }
          : undefined
      }>
      <Face from={from} />
      <View style={styles.words}>
        <View style={styles.line}>
          <Text style={[styles.name, { color: from.side === null ? '#2F66E0' : PLAYERS[from.side].color }]} numberOfLines={1}>
            {from.name}
          </Text>
          {from.side === null ? null : <Badge side={from.side} stake={from.stake} />}
          <Image source={require('@/assets/polymarket/wordmark.webp')} tintColor="#A2A5AB" style={styles.mark} />
        </View>
        <Text style={styles.text}>{text}</Text>
      </View>
    </View>
  );
  // The list stands on its head, so every row does too.
  return <Animated.View style={[styles.flip, fresh && room]}>{body}</Animated.View>;
});

const styles = StyleSheet.create({
  flip: { transform: [{ scaleY: -1 }] },
  message: { flexDirection: 'row', paddingLeft: 16, paddingRight: 16.4, paddingBottom: 7.2 },
  loose: { position: 'absolute', left: 0, right: 0, top: 0 },
  ring: { width: 24.7, height: 24.7, borderRadius: 12.4, borderWidth: 1.7, padding: 1.2 },
  face: { flex: 1, borderRadius: 10 },
  words: { flex: 1, marginLeft: 9 },
  line: { height: 24.7, flexDirection: 'row', alignItems: 'center' },
  name: { fontFamily: type.medium, fontSize: 15.2, lineHeight: 20, flexShrink: 1 },
  badge: { height: 20.4, marginLeft: 6, paddingLeft: 3.4, paddingRight: 5.4, borderRadius: 6, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center' },
  flag: { width: 16, height: 16, borderRadius: 4, borderCurve: 'continuous' },
  team: { fontFamily: type.condensed, fontSize: 13.4, lineHeight: 17, marginLeft: 3, marginRight: 3.6 },
  stake: { fontFamily: type.medium, fontSize: 14, lineHeight: 18 },
  mark: { width: 72.4, height: 13.5, marginLeft: 'auto' },
  text: { fontFamily: type.medium, fontSize: 15.2, lineHeight: 20.3, marginTop: -0.9, color: colors.ink },
});
