import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedProps, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrewerCell } from './brewer-cell';
import type { Brewer } from './data';
import { GlassButton } from './glass';
import { ki, metrics } from './theme';

const FrostedBlur = Animated.createAnimatedComponent(BlurView);

/** When each picture on the first screen arrives, a little out of order, as if from a network. The rest follow at once, before anybody can have scrolled to them. */
const ARRIVALS = [770, 800, 730, 745, 790, 815];
const REST = 850;

type Props = {
  open: boolean;
  brewers: Brewer[];
  /** The pictures fade in the first time only. */
  fresh: boolean;
  onPick: (brewer: Brewer) => void;
  onClose: () => void;
};

/** The system's own sheet with every brewer you don't have yet. */
export function BrewerSheet({ open, ...rest }: Props) {
  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" allowSwipeDismissal onRequestClose={rest.onClose}>
      <GestureHandlerRootView style={styles.sheet}>
        <Inside {...rest} />
      </GestureHandlerRootView>
    </Modal>
  );
}

function Inside({ brewers, fresh, onPick, onClose }: Omit<Props, 'open'>) {
  const insets = useSafeAreaInsets();
  // Only what was here when the sheet opened fades in; picking one must not start it again.
  const [arriving] = useState(fresh);
  // A blur made while the sheet is still rising can stick at full strength.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(id);
  }, []);

  const under = useSharedValue(false);
  const frost = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    const now = e.contentOffset.y > metrics.headerGap;
    if (now === under.get()) return;
    under.set(now);
    frost.set(withTiming(now ? 1 : 0, { duration: 240 }));
  });
  const blur = useAnimatedProps(() => ({ intensity: 38 * frost.get() }));
  const veil = useAnimatedStyle(() => ({ opacity: frost.get() }));

  return (
    <View style={styles.sheet}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        indicatorStyle="black"
        scrollIndicatorInsets={{ top: metrics.header, bottom: insets.bottom }}
        contentContainerStyle={{ paddingTop: metrics.header + metrics.headerGap, paddingBottom: insets.bottom + 24 }}>
        <View style={styles.grid}>
          {brewers.map((brewer, i) => (
            <BrewerCell key={brewer.id} brewer={brewer} after={arriving ? (ARRIVALS[i] ?? REST) : undefined} onPress={() => onPick(brewer)} />
          ))}
        </View>
      </Animated.ScrollView>
      <View style={styles.header} pointerEvents="box-none">
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {settled ? <FrostedBlur animatedProps={blur} tint="light" style={StyleSheet.absoluteFill} /> : null}
          <Animated.View style={[StyleSheet.absoluteFill, styles.veil, veil]} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          Add brewer
        </Text>
        <View style={styles.close}>
          <GlassButton label="Close" onPress={onClose} style={styles.closeGlass}>
            <Text style={styles.closeText}>Close</Text>
          </GlassButton>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: ki.sheet },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderColor: ki.hair },
  header: { position: 'absolute', top: 0, left: 0, right: 0, height: metrics.header },
  veil: { backgroundColor: ki.frost },
  title: { position: 'absolute', left: 90, right: 90, top: 27.8, textAlign: 'center', color: ki.ink, fontSize: 17, lineHeight: 20 },
  close: { position: 'absolute', right: 15, top: 16 },
  closeGlass: { width: 77, height: 44, borderRadius: 22 },
  closeText: { color: ki.ink, fontSize: 17 },
});
