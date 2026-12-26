import { Host, Picker, Slider, Text } from '@expo/ui/swift-ui';
import { accessibilityLabel, pickerStyle, tag, tint } from '@expo/ui/swift-ui/modifiers';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { tapHaptic, withTap } from '@/utils/haptics';
import type { SegmentsProps, StepSliderProps } from './controls.types';
import { cr } from './theme';

/** The system's segmented control. On iOS 26 its thumb turns to glass while it travels. */
export function Segments<T extends string>({ options, value, onChange }: SegmentsProps<T>) {
  return (
    <Host style={{ height: 32 }} colorScheme="dark" ignoreSafeArea="all">
      <Picker selection={value} onSelectionChange={withTap(onChange)} modifiers={[pickerStyle('segmented')]}>
        {options.map((o) => (
          <Text key={o} modifiers={[tag(o)]}>
            {o}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}

/**
 * The system's slider: a white thumb that becomes a glass lens while it is
 * held. The app's shows a tick per step under the track; hosted here the
 * system leaves them out, so they are laid behind it, where the lens still
 * bends them. The value it is given is always inside its range, because it
 * reports a clamped one as a change. It is silent on its own, so each new
 * step plays a tick.
 */
export function StepSlider({ label, min, max, step, value, onChange }: StepSliderProps) {
  const shown = Math.min(max, Math.max(min, value));
  // What it last said, which a quick drag gets ahead of the value it is given on.
  const said = useRef(shown);
  const ticks = Math.round((max - min) / step) + 1;
  return (
    <View>
      <View style={styles.ticks} pointerEvents="none">
        {Array.from({ length: ticks }, (_, i) => (
          <View key={i} style={styles.tick} />
        ))}
      </View>
      <Host style={{ height: 44 }} colorScheme="dark" ignoreSafeArea="all" alignment="center">
        <Slider
          key={`${min}-${max}`}
          min={min}
          max={max}
          step={step}
          value={shown}
          onValueChange={(v) => {
            if (Math.abs(v - shown) <= 0.001) {
              said.current = v;
              return;
            }
            if (Math.abs(v - said.current) > 0.001) tapHaptic();
            said.current = v;
            onChange(v);
          }}
          modifiers={[tint(cr.blue), accessibilityLabel(label)]}
        />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  // Half a thumb in from either end, which is as far as its middle travels.
  ticks: { position: 'absolute', left: 17, right: 17, top: 29, flexDirection: 'row', justifyContent: 'space-between' },
  tick: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#38373B' },
});
