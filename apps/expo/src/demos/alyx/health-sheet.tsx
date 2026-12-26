import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { tap, thud, Toggle } from './bits';
import { AppleOutline, HealthHeart } from './characters';
import { clamp, smooth } from './theme';

/**
 * A drawing of the Health permission sheet. Nothing is asked of the system:
 * the switches are local state and both buttons simply carry on.
 */
export function HealthSheet({ height, top, onLeave, onClosed }: { height: number; top: number; onLeave: () => void; onClosed: () => void }) {
  const up = useSharedValue(0);
  const [caffeine, setCaffeine] = useState(false);
  const [sleep, setSleep] = useState(false);
  const all = caffeine && sleep;
  const any = caffeine || sleep;

  useEffect(() => {
    const id = requestAnimationFrame(() => up.set(withSpring(1, smooth(480))));
    return () => cancelAnimationFrame(id);
  }, [up]);

  const leave = () => {
    thud();
    onLeave();
    up.set(
      withSpring(0, smooth(460), (done) => {
        if (done) scheduleOnRN(onClosed);
      }),
    );
  };

  const shade = useAnimatedStyle(() => ({ opacity: clamp(up.get(), 0, 1) * 0.28 }));
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.get()) * (height - top + 20) }] }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
      <Animated.View style={[styles.sheet, { top, height: height - top + 60 }, sheet]} accessibilityViewIsModal>
        <Text style={styles.title}>Health Access</Text>
        <View style={styles.tile}>
          <HealthHeart size={43} />
        </View>
        <Text style={styles.name}>Health</Text>
        <Text style={styles.ask}>“Alyx” would like to access and update your Health data.</Text>

        <Pressable
          onPress={() => {
            tap();
            setCaffeine(!all);
            setSleep(!all);
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.group, styles.all, pressed && styles.pressed]}>
          <Text style={styles.allText}>{all ? 'Turn Off All' : 'Turn On All'}</Text>
        </Pressable>

        <Text style={styles.heading}>Allow “Alyx” to write</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <AppleOutline size={26} />
            <Text style={styles.rowText}>Caffeine</Text>
            <Toggle value={caffeine} onChange={setCaffeine} label="Caffeine" />
          </View>
          <View style={styles.line} />
          <View style={styles.row}>
            <Icon sf="bed.double.fill" ion="bed" size={26} color="#5E5BE6" />
            <Text style={styles.rowText}>Sleep</Text>
            <Toggle value={sleep} onChange={setSleep} label="Sleep" />
          </View>
        </View>

        <View style={styles.buttons}>
          <Pressable
            disabled={!any}
            onPress={leave}
            accessibilityRole="button"
            accessibilityState={{ disabled: !any }}
            style={({ pressed }) => [pressed && styles.pressed]}>
            <Animated.View style={[styles.button, styles.allow, { backgroundColor: any ? '#0A84FF' : '#D3D2D8' }]}>
              <Text style={[styles.buttonText, { color: any ? '#fff' : '#8E8D93' }]}>Allow</Text>
            </Animated.View>
          </Pressable>
          <Pressable onPress={leave} accessibilityRole="button" style={({ pressed }) => [styles.button, styles.deny, pressed && styles.pressed]}>
            <Text style={styles.buttonText}>Don’t Allow</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { backgroundColor: '#000' },
  sheet: { position: 'absolute', left: 0, right: 0, borderTopLeftRadius: 40, borderTopRightRadius: 40, borderCurve: 'continuous', backgroundColor: '#FCFCFE' },
  title: { textAlign: 'center', marginTop: 28, color: '#000', fontSize: 17, fontWeight: '600' },
  tile: {
    alignSelf: 'center',
    marginTop: 44,
    width: 84,
    height: 84,
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.22)',
    backgroundColor: '#fff',
    alignItems: 'flex-end',
    paddingRight: 11,
    paddingTop: 11,
  },
  name: { marginTop: 42, marginHorizontal: 38, color: '#000', fontSize: 23, fontWeight: '700' },
  ask: { marginTop: 1, marginHorizontal: 38, color: '#77777D', fontSize: 22, lineHeight: 32, letterSpacing: -0.3 },
  group: { marginHorizontal: 21, borderRadius: 26, borderCurve: 'continuous', backgroundColor: '#F0F0F6', paddingHorizontal: 17 },
  all: { marginTop: 60, height: 55, justifyContent: 'center' },
  allText: { color: '#0A84FF', fontSize: 17 },
  pressed: { opacity: 0.6 },
  heading: { marginTop: 30, marginBottom: 8, marginHorizontal: 38, color: '#6D6D73', fontSize: 16.5, fontWeight: '500' },
  row: { height: 68, flexDirection: 'row', alignItems: 'center', gap: 15 },
  rowText: { flex: 1, color: '#000', fontSize: 17 },
  line: { height: StyleSheet.hairlineWidth, marginLeft: 40, backgroundColor: 'rgba(0,0,0,0.16)' },
  buttons: { marginTop: 26, marginHorizontal: 38, gap: 12 },
  button: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  allow: { transitionProperty: 'backgroundColor', transitionDuration: '220ms' },
  deny: { backgroundColor: '#E4E3E8' },
  buttonText: { color: '#000', fontSize: 17, fontWeight: '600' },
});
