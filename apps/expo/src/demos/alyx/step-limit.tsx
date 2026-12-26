import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Glow, Haze, Keypad, SoftEdge, tap, typeKey } from './bits';
import { MaskedView } from './masked';
import { RollText } from './roll-text';
import { ax, clamp, MORPH, type Theme } from './theme';

type Level = Pick<IconProps, 'sf' | 'ion'> & { name: string; note: string; mg: number };

const LEVELS: Level[] = [
  { name: 'Rookie', note: 'A cup or less a day', mg: 80, sf: 'cup.and.saucer.fill', ion: 'cafe' },
  { name: 'Normie', note: 'A few cups of coffee', mg: 240, sf: 'heart.fill', ion: 'heart' },
  { name: 'Heroic', note: 'Espresso, multiple times', mg: 400, sf: 'flame.fill', ion: 'flame' },
  { name: 'Unhinged', note: 'You can hear colours', mg: 640, sf: 'bolt.fill', ion: 'flash' },
];

function cups(mg: number) {
  if (mg === 0) return 'Literally nothing? Pick a number.';
  if (mg <= 120) return 'Around one cup';
  if (mg <= 280) return 'Around two cups';
  if (mg <= 440) return 'Around four cups';
  return 'Please sit down';
}

/** The daily limit: picked from a list of types, or typed in. */
export function StepLimit({ limit, onLimit, theme, height }: { limit: number; onLimit: (mg: number) => void; theme: Theme; height: number }) {
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const side = useSharedValue(0);
  const haze = useSharedValue(0);

  const flip = (next: boolean) => {
    if (next === typing) return;
    tap();
    setTyping(next);
    side.set(withSpring(next ? 1 : 0, MORPH));
    haze.set(withSequence(withTiming(26, { duration: 110 }), withTiming(0, { duration: 280 })));
  };

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: 35 * side.get() }] }));
  const list = useAnimatedStyle(() => ({ opacity: clamp(1 - side.get() * 1.4, 0, 1) }));
  const pad = useAnimatedStyle(() => ({ opacity: clamp(side.get() * 1.4 - 0.4, 0, 1), transform: [{ translateY: 16 * (1 - side.get()) }] }));

  return (
    <View style={{ height }}>
      <View style={styles.amount} accessible accessibilityLabel={`${limit} milligrams`}>
        <RollText width={220} height={50} size={37} color={limit ? ax.ink : ax.soft}>
          {String(limit)}
        </RollText>
        <Text style={[styles.unit, { left: '50%', marginLeft: String(limit).length * 11.2 + 6 }]}>mg</Text>
      </View>
      <View style={styles.caption}>
        <RollText width={300} height={24} size={16} weight="medium" color={ax.soft}>
          {cups(limit)}
        </RollText>
      </View>

      <View style={styles.toggle}>
        <Animated.View style={[styles.thumb, { backgroundColor: theme.main }, thumb]} />
        <Glow label="Pick a type" hot={['transparent', 'transparent']} onPress={() => flip(false)} style={styles.half}>
          <Icon sf="list.bullet.circle.fill" ion="list-circle" size={15} color={typing ? '#6E6D73' : '#fff'} />
        </Glow>
        <Glow label="Type a number" hot={['transparent', 'transparent']} onPress={() => flip(true)} style={styles.half}>
          <Icon sf="number.circle.fill" ion="keypad" size={15} color={typing ? '#fff' : '#6E6D73'} />
        </Glow>
      </View>

      <View style={styles.body}>
        <Animated.View style={[StyleSheet.absoluteFill, list]} pointerEvents={typing ? 'none' : 'auto'}>
          <MaskedView
            style={styles.fill}
            maskElement={<LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.72, 1]} style={styles.fill} />}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
              {LEVELS.map((l) => {
                const on = !typing && l.mg === limit;
                return (
                  <Glow
                    key={l.name}
                    label={`${l.name}, ${l.note}`}
                    hot={['rgba(255,255,255,0.7)', 'rgba(255,255,255,0.5)']}
                    grow={1.015}
                    onPress={() => {
                      tap();
                      setText('');
                      onLimit(l.mg);
                    }}
                    style={styles.card}>
                    <View style={styles.cardIcon}>
                      <Icon sf={l.sf} ion={l.ion} size={22} color="#77767B" />
                    </View>
                    <View style={styles.cardText}>
                      <Text style={styles.name}>{l.name}</Text>
                      <Text style={styles.note}>{l.note}</Text>
                    </View>
                    <Check on={on} color={theme.main} />
                  </Glow>
                );
              })}
            </ScrollView>
          </MaskedView>
          <SoftEdge height={84} bottom={0} />
        </Animated.View>
        <Animated.View style={[styles.pad, pad]} pointerEvents={typing ? 'auto' : 'none'}>
          <Keypad
            row={52}
            onKey={(k) => {
              // Deleting before anything is typed eats into the number already picked.
              const next = typeKey(k === '<' && !text ? String(limit) : text, k).replace(/\..*$/, '');
              setText(next);
              onLimit(Number(next || 0));
            }}
            onClear={() => {
              setText('');
              onLimit(0);
            }}
          />
        </Animated.View>
        <Haze amount={haze} />
      </View>
    </View>
  );
}

function Check({ on, color }: { on: boolean; color: string }) {
  return (
    <Animated.View style={[styles.check, { opacity: on ? 1 : 0, transform: [{ scale: on ? 1 : 0.4 }] }]}>
      <View style={[StyleSheet.absoluteFill, styles.checkDisc, { backgroundColor: color }]} />
      <Icon sf="checkmark" ion="checkmark" size={10} color={color} weight="bold" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  amount: { position: 'absolute', left: 0, right: 0, top: 92, alignItems: 'center' },
  unit: { position: 'absolute', top: 27, color: ax.soft, fontSize: 13, fontWeight: '500' },
  caption: { position: 'absolute', left: 0, right: 0, top: 146, alignItems: 'center' },
  toggle: {
    position: 'absolute',
    top: 201,
    alignSelf: 'center',
    width: 67,
    height: 32,
    borderRadius: 16,
    flexDirection: 'row',
    backgroundColor: '#DAD9DE',
    boxShadow: '0 5px 14px rgba(70,60,90,0.12)',
  },
  thumb: { position: 'absolute', left: 0.5, top: 0.5, width: 31, height: 31, borderRadius: 16 },
  half: { width: 33.5, height: 32, alignItems: 'center', justifyContent: 'center' },
  body: { position: 'absolute', left: 0, right: 0, top: 292, bottom: 0 },
  fill: { flex: 1 },
  list: { paddingHorizontal: 15, paddingTop: 8, paddingBottom: 70, gap: 13.5 },
  card: {
    height: 75,
    borderRadius: 26,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 15,
    overflow: 'hidden',
    backgroundColor: 'rgba(233,230,228,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  cardIcon: { width: 28, alignItems: 'center' },
  cardText: { flex: 1, marginLeft: 12, gap: 5 },
  name: { color: ax.ink, fontSize: 16.5, fontWeight: '600', letterSpacing: -0.2 },
  note: { color: ax.soft, fontSize: 15.5, fontWeight: '500', letterSpacing: -0.2 },
  check: {
    width: 19,
    height: 19,
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: ['opacity', 'transform'],
    transitionDuration: '220ms',
  },
  checkDisc: { borderRadius: 10, opacity: 0.3 },
  pad: { position: 'absolute', left: 15, right: 15, top: 4 },
});
