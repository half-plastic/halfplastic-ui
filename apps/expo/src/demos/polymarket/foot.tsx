import { Canvas, Group, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';

import { PLAYERS, type Side } from './data';
import { Roll } from './roll';
import { colors, FOOT, type } from './theme';

/** A slab with a darker lower edge. It goes down on that edge under the finger. */
function Bet({ side, price, up, onPress }: { side: Side; price: number; up: boolean; onPress: () => void }) {
  const { short, name, color, edge } = PLAYERS[side];
  const [held, setHeld] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setHeld(true)}
      onPressOut={() => setHeld(false)}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${price} percent`}
      accessibilityHint="A mock. No money moves."
      style={styles.bet}>
      <View style={[styles.edge, { backgroundColor: edge }]} />
      <View style={[styles.face, { backgroundColor: color }, held && styles.down]}>
        <Text style={styles.betName}>{short}</Text>
        <Roll value={price} up={up} size={15.4} style={styles.betPrice} />
      </View>
    </Pressable>
  );
}

type Props = { width: number; price: number; against: number; up: boolean; turn: SharedValue<number>; gap: number; onBet: (side: Side) => void };

/** The two prices and the combo button. Each page carries its own copy. */
export function Foot({ width, price, against, up, turn, gap, onBet }: Props) {
  const wide = Math.round(width - 41);
  const middle = { x: wide / 2, y: FOOT.combo / 2 };
  const spin = useDerivedValue(() => [{ rotate: turn.get() * Math.PI * 2 }]);
  return (
    <View style={styles.foot}>
      <View style={[styles.bets, { gap }]}>
        <Bet side={0} price={against} up={!up} onPress={() => onBet(0)} />
        <Bet side={1} price={price} up={up} onPress={() => onBet(1)} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Build a Combo" style={({ pressed }) => [styles.combo, { width: wide }, pressed && styles.dim]}>
        <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb" pointerEvents="none">
          <Group>
            <RoundedRect x={0.65} y={0.65} width={wide - 1.3} height={FOOT.combo - 1.3} r={16} style="stroke" strokeWidth={1.3}>
              {/* Green, blue and purple, going round. */}
              <LinearGradient
                start={vec(0, middle.y)}
                end={vec(wide, middle.y)}
                origin={middle}
                transform={spin}
                colors={['#9BE3CF', '#9FCBEA', '#B0B8EE', '#E0A2F2']}
                positions={[0.02, 0.36, 0.64, 0.98]}
              />
            </RoundedRect>
          </Group>
        </Canvas>
        <Image source={require('@/assets/polymarket/combo.webp')} style={styles.mark} />
        <Text style={styles.comboText}>Build a Combo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { height: FOOT.height },
  bets: { flexDirection: 'row', marginHorizontal: 16.6, height: FOOT.bets },
  bet: { flex: 1 },
  edge: { ...StyleSheet.absoluteFill, top: 12, borderRadius: 17.5, borderCurve: 'continuous' },
  face: {
    height: FOOT.bets - 3,
    borderRadius: 17.5,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    transform: [{ translateY: 0 }],
    transitionProperty: 'transform',
    transitionDuration: '90ms',
  },
  down: { transform: [{ translateY: 2.6 }] },
  betName: { fontFamily: type.medium, fontSize: 15, lineHeight: 20, color: 'rgba(255,255,255,0.7)' },
  betPrice: { fontFamily: type.semibold, color: '#FFFFFF' },
  combo: { marginTop: FOOT.gap, alignSelf: 'center', height: FOOT.combo, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4.6 },
  dim: { opacity: 0.6 },
  mark: { width: 17, height: 16.6 },
  comboText: { fontFamily: type.medium, fontSize: 15.2, lineHeight: 20, color: colors.ink },
});
