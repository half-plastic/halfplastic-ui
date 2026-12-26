import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { font, metrics, SHEET_IN, ss } from './theme';

export type Group = { label: string; options: { id: string; label: string }[]; selected: string };

export const SHEET_TOP = 14;
export const GROUP_GAP = 18;

export function sheetHeight(groups: { options: unknown[] }[], bottom: number) {
  const rows = groups.reduce((n, g) => n + g.options.length, 0);
  return SHEET_TOP + rows * metrics.option + (groups.length - 1) * GROUP_GAP + bottom + 11;
}

type SheetProps = {
  groups: Group[];
  height: number;
  /** 0: up. 1: below the edge of the screen. */
  down: SharedValue<number>;
  active: boolean;
  onSelect: (group: string, id: string) => void;
  onClose: () => void;
};

/**
 * The options, at headline size, on a plain white sheet. It comes up over the
 * bar that opened it (the bar never moves), and the dash is the only mark.
 */
export function Sheet({ groups, height, down, active, onSelect, onClose }: SheetProps) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: height * down.get() }] }));
  const pan = usePanGesture({
    enabled: active,
    activeOffsetY: 10,
    failOffsetY: -10,
    onUpdate: (e) => {
      'worklet';
      down.set(Math.max(0, e.translationY) / height);
    },
    onDeactivate: (e) => {
      'worklet';
      if (down.get() + (e.velocityY / height) * 0.15 > 0.4) scheduleOnRN(onClose);
      else down.set(withTiming(0, SHEET_IN));
    },
  });
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, { height }, style]} pointerEvents={active ? 'auto' : 'none'} accessibilityElementsHidden={!active}>
        {groups.map((g) => (
          <View key={g.label} style={styles.group}>
            <Text style={styles.label}>{g.label}</Text>
            <View>
              {g.options.map((o) => (
                <Option key={o.id} label={o.label} on={o.id === g.selected} onPress={() => onSelect(g.label, o.id)} />
              ))}
            </View>
          </View>
        ))}
      </Animated.View>
    </GestureDetector>
  );
}

function Option({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
      style={styles.option}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}>
      <View style={[styles.dash, !on && styles.dashOff]} />
      <Text style={[styles.optionText, pressed && styles.optionPressed]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: ss.page, paddingTop: SHEET_TOP, gap: GROUP_GAP },
  group: { flexDirection: 'row' },
  label: { width: 81, paddingLeft: 11.5, paddingTop: 5, fontFamily: font.regular, fontSize: 10.5, lineHeight: 13, color: ss.inkSoft, letterSpacing: -0.15 },
  option: { height: metrics.option, flexDirection: 'row', alignItems: 'center', paddingRight: 30 },
  dash: { width: 16.5, height: 1.8, marginRight: 7, backgroundColor: ss.ink },
  dashOff: { opacity: 0 },
  optionText: { fontFamily: font.regular, fontSize: 21.5, lineHeight: 27, letterSpacing: -0.55, color: ss.ink },
  optionPressed: { opacity: 0.4 },
});
