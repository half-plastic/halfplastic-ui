import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, type ComponentType } from 'react';
import { ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';
import Animated, { clamp, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import type { IconProps } from '@/components/icon';
import { Icon } from '@/components/icon';
import { Glass, Slot } from './glass';
import { Menu } from './menu';
import type { MenuProps } from './menu.types';
import type { Key } from './shell';
import { metrics, usePalette } from './theme';

// Its types predate React 19's class components.
const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

export type Modifier = 'control' | 'option' | 'shift';

const MODIFIERS: { key: Modifier; label: string; sf: IconProps['sf']; ion: IconProps['ion'] }[] = [
  { key: 'control', label: 'Control', sf: 'control', ion: 'chevron-up' },
  { key: 'option', label: 'Option', sf: 'option', ion: 'options-outline' },
  { key: 'shift', label: 'Shift', sf: 'shift', ion: 'arrow-up-outline' },
];
const KEYS: { key: Key; label: string; sf: IconProps['sf']; ion: IconProps['ion'] }[] = [
  { key: 'tab', label: 'Tab', sf: 'arrow.right.to.line', ion: 'return-up-forward' },
  { key: 'left', label: 'Left', sf: 'arrow.left', ion: 'arrow-back' },
  { key: 'down', label: 'Down', sf: 'arrow.down', ion: 'arrow-down' },
  { key: 'up', label: 'Up', sf: 'arrow.up', ion: 'arrow-up' },
  { key: 'right', label: 'Right', sf: 'arrow.right', ion: 'arrow-forward' },
];
const SLOT = 40;

type Props = {
  keyboard: SharedValue<number>;
  width: number;
  held: Modifier | null;
  onHold: (key: Modifier) => void;
  onKey: (key: Key) => void;
  onHide: () => void;
  commands: MenuProps['groups'];
};

/** The keys a phone keyboard lacks, in three pieces of glass that ride on top of it. */
export function KeyBar({ keyboard, width, held, onHold, onKey, onHide, commands }: Props) {
  const palette = usePalette();
  const strip = useRef<ScrollViewInstance>(null);
  const along = useRef(false);
  const ride = useAnimatedStyle(() => {
    const up = keyboard.get();
    return { transform: [{ translateY: -(up + clamp(up / 120, 0, 1) * (metrics.keysUp + metrics.keysH / 2 + 12)) }] };
  });
  const middle = width - 12.6 - 87.6 * 2 - 16.8;
  return (
    <Animated.View pointerEvents="box-none" style={[styles.bar, ride]}>
      <Glass style={styles.side}>
        <Menu label="Commands" groups={commands} width={SLOT} height={metrics.keysH} scheme={palette.scheme}>
          <Icon sf="command" ion="keypad-outline" size={20} color={palette.text} />
        </Menu>
        <Slot sf="square.and.pencil" ion="create-outline" label="Compose" width={SLOT} size={20} />
      </Glass>
      <Glass style={[styles.middle, { width: middle }]}>
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={<LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.8, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />}>
          <ScrollView
            ref={strip}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            onScroll={(e) => {
              along.current = e.nativeEvent.contentOffset.x > SLOT * 2;
            }}
            scrollEventThrottle={32}
            contentContainerStyle={styles.strip}>
            <Slot sf="escape" ion="exit-outline" label="Escape" width={SLOT} size={20} onPress={() => onKey('escape')} />
            {MODIFIERS.map((m) => (
              <Slot key={m.key} sf={m.sf} ion={m.ion} label={m.label} width={SLOT} size={20} on={held === m.key} onPress={() => onHold(m.key)} />
            ))}
            {KEYS.map((k) => (
              <Slot key={k.key} sf={k.sf} ion={k.ion} label={k.label} width={SLOT} size={19} onPress={() => onKey(k.key)} />
            ))}
          </ScrollView>
        </MaskedView>
      </Glass>
      <Glass style={styles.side}>
        <Slot
          sf="dot.arrowtriangles.up.right.down.left.circle"
          ion="move"
          label="Arrow keys"
          width={SLOT}
          size={25}
          onPress={() => strip.current?.scrollTo({ x: along.current ? 0 : SLOT * 5, animated: true })}
        />
        <Slot sf="keyboard.chevron.compact.down" ion="chevron-down" label="Hide keyboard" width={SLOT} size={24} onPress={onHide} />
      </Glass>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 6.3, right: 6.3, bottom: -metrics.keysH - 12, height: metrics.keysH, flexDirection: 'row', gap: 8.4 },
  side: { width: 87.6, height: metrics.keysH, borderRadius: metrics.keysH / 2, flexDirection: 'row', justifyContent: 'center', gap: 0 },
  middle: { height: metrics.keysH, borderRadius: metrics.keysH / 2 },
  strip: { paddingLeft: 2, paddingRight: 34, height: metrics.keysH },
});
