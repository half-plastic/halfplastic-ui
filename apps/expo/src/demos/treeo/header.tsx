import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';

import { me } from './data';
import { layout, rounded, tr } from './theme';
import { Wallpaper } from './wallpaper';

type Line = { text: string; size: number; small?: string; drop?: number };
type Sign = { label: string; lines: [Line, Line]; ink: string; glow: string };

const REDEEM: Sign = { label: 'Redeem code', lines: [{ text: 'Redeem', size: 25 }, { text: 'Code', size: 25.5 }], ink: '#FBFFFB', glow: 'rgba(22,150,66,0.5)' };
// The dot of the i would run into the line above, so it is left off, as in the app.
const INVITE: Sign = { label: 'Invite friends', lines: [{ text: 'Invite', size: 24 }, { text: 'Frıends', size: 29.6, drop: 2 }], ink: '#F1F6FF', glow: 'rgba(44,123,242,0.7)' };
const EARN: Sign = { label: 'Earn points', lines: [{ text: 'Earn', size: 25 }, { text: 'Points', size: 25 }], ink: '#FFF6F6', glow: 'rgba(194,31,56,0.55)' };
const HOW: Sign = { label: 'How to play', lines: [{ text: 'How', size: 23.8 }, { small: 'to', text: 'Play', size: 23.8 }], ink: '#FBF8D6', glow: 'rgba(168,152,46,0.45)' };

/** iOS cuts a text's glow off at the text's own box, so every line carries this much air around it. */
const ROOM = 20;

/** Two lines of type set tight, lit from behind like a sign. */
function Glowing({ sign }: { sign: Sign }) {
  const layer = (radius: number, key: number) => (
    <View key={key} style={key ? StyleSheet.absoluteFill : null} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {sign.lines.map((l, i) => (
        <Text key={i} style={[styles.sign, { color: sign.ink, fontSize: l.size, marginTop: i ? -10 - 2 * ROOM + (l.drop ?? 0) : -ROOM, marginBottom: i ? -ROOM : 0, textShadowColor: sign.glow, textShadowRadius: radius }]}>
          {l.small ? <Text style={{ fontSize: l.size * 0.72 }}>{`${l.small}\u200a`}</Text> : null}
          {l.text}
        </Text>
      ))}
    </View>
  );
  return (
    <View style={styles.glow}>
      {layer(16, 0)}
      {layer(8, 1)}
    </View>
  );
}

/** The middle sign has two messages and swaps them every three seconds. */
function Swapping() {
  const [second, setSecond] = useState(false);
  const mix = useSharedValue(0);
  const first = useRef(true);
  useEffect(() => {
    const id = setTimeout(() => setSecond(!second), first.current ? 3300 : 3000);
    first.current = false;
    mix.set(withTiming(second ? 1 : 0, { duration: 280, easing: Easing.linear }));
    return () => clearTimeout(id);
  }, [second, mix]);
  const a = useAnimatedStyle(() => ({ opacity: 1 - mix.value }));
  const b = useAnimatedStyle(() => ({ opacity: mix.value }));
  return (
    <PressableScale style={styles.swap} accessibilityRole="button" accessibilityLabel={second ? EARN.label : INVITE.label}>
      <Animated.View style={a}>
        <Glowing sign={INVITE} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.middle, b]}>
        <Glowing sign={EARN} />
      </Animated.View>
    </PressableScale>
  );
}

export function Header({ run, top, width, onReplay, onMe }: { run: number; top: number; width: number; onReplay: () => void; onMe: () => void }) {
  return (
    <View style={[styles.root, { height: top + 128 }]} pointerEvents="box-none">
      {/* What scrolls up here goes dark before it reaches the signs. */}
      <LinearGradient colors={[tr.bg, tr.bg, 'rgba(15,15,15,0)']} locations={[0, (top + 77) / (top + 128), 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View style={{ position: 'absolute', top: top - 62 }} pointerEvents="none">
        <Wallpaper width={width} />
      </View>
      <View style={[styles.bar, { top: top + 13.5 }]} pointerEvents="box-none">
        <PressableScale scale={0.92} onPress={onReplay} hitSlop={8} accessibilityRole="button" accessibilityLabel="Settings" accessibilityHint="Plays the launch again" style={styles.gear}>
          <Icon sf="gearshape.fill" ion="settings" size={23} color="#C6C6C6" />
        </PressableScale>
        <Text style={styles.play} accessibilityRole="header">
          Play
        </Text>
        <PressableScale scale={0.92} onPress={onMe} hitSlop={8} accessibilityRole="button" accessibilityLabel="Your profile" style={styles.me}>
          <Image source={me.face} style={styles.face} />
        </PressableScale>
      </View>
      <View style={[styles.signs, { top: top + 64 }]} pointerEvents="box-none">
        <PressableScale accessibilityRole="button" accessibilityLabel={REDEEM.label}>
          <Glowing sign={REDEEM} />
        </PressableScale>
        <Swapping key={run} />
        <PressableScale accessibilityRole="button" accessibilityLabel={HOW.label}>
          <Glowing sign={HOW} />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0 },
  bar: { position: 'absolute', left: layout.gutter, right: layout.gutter, height: 41, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gear: { width: 41, height: 41, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2F2F30' },
  play: { fontFamily: rounded, fontSize: 34.6, lineHeight: 42, marginTop: -5, fontWeight: '900', color: tr.white, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  me: { width: 41, height: 41, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#141414', borderWidth: 1.8, borderColor: '#4D4D4E' },
  face: { width: 32, height: 32, borderRadius: 16 },
  signs: { position: 'absolute', left: 27, right: 29, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  glow: { alignItems: 'center' },
  swap: { left: 3 },
  middle: { alignItems: 'center' },
  sign: { fontFamily: rounded, fontWeight: '900', lineHeight: 30, paddingVertical: ROOM, paddingHorizontal: ROOM, marginHorizontal: -ROOM, textAlign: 'center', textShadowOffset: { width: 0, height: 0 } },
});
