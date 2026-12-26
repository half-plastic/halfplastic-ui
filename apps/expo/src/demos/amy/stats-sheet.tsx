import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Flame, Wash } from './bits';
import { GlassButton } from './glass';
import { MaskedView } from './masked';
import { Stats } from './stats';
import { Streaks } from './streaks';
import { am, type Totals } from './theme';

type Tab = 'stats' | 'streaks';
const SLIDE = { mass: 1, stiffness: 420, damping: 36 };
/** Where the controls' middle sits below the sheet's top edge, and where the content starts. */
const CONTROLS = 38;
const HEADER = 84;

function Tabs({ tab, streak, onChange }: { tab: Tab; streak: number; onChange: (tab: Tab) => void }) {
  const [widths, setWidths] = useState<[number, number]>([57.5, 97]);
  const at = useSharedValue(tab === 'stats' ? 0 : 1);
  useEffect(() => {
    at.set(withSpring(tab === 'stats' ? 0 : 1, SLIDE));
  }, [at, tab]);
  const thumb = useAnimatedStyle(() => ({
    width: widths[0] + (widths[1] - widths[0]) * at.get(),
    transform: [{ translateX: widths[0] * at.get() }],
  }));
  const measure = (i: 0 | 1) => (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidths((was) => (Math.abs(was[i] - w) < 0.5 ? was : i ? [was[0], w] : [w, was[1]]));
  };
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      <Animated.View style={[styles.thumb, thumb]} />
      <Pressable onLayout={measure(0)} onPress={() => onChange('stats')} accessibilityRole="tab" accessibilityState={{ selected: tab === 'stats' }} style={styles.tab}>
        <Text style={[styles.tabText, tab !== 'stats' && styles.tabOff]}>Stats</Text>
      </Pressable>
      <Pressable onLayout={measure(1)} onPress={() => onChange('streaks')} accessibilityRole="tab" accessibilityState={{ selected: tab === 'streaks' }} style={styles.tab}>
        <Text style={[styles.tabText, tab !== 'streaks' && styles.tabOff]}>Streaks</Text>
        <View style={styles.tabFlame}>
          <Flame size={9.8} />
        </View>
        <Text style={[styles.tabText, styles.tabCount, tab !== 'streaks' && styles.tabOff]}>{streak}</Text>
      </Pressable>
    </View>
  );
}

type SheetProps = { open: boolean; onClose: () => void; totals: Totals; streak: number };

/** The system's own sheet, tall, with Stats and Streaks in it. Drag it down to put it away. */
export function StatsSheet({ open, onClose, totals, streak }: SheetProps) {
  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" allowSwipeDismissal onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.sheet}>
        <Inside onClose={onClose} totals={totals} streak={streak} />
      </GestureHandlerRootView>
    </Modal>
  );
}

/** Made afresh each time the sheet comes up, so it always opens on Stats. */
function Inside({ onClose, totals, streak }: Omit<SheetProps, 'open'>) {
  const [tab, setTab] = useState<Tab>('stats');
  const insets = useSafeAreaInsets();
  const [settled, setSettled] = useState(false);
  // A blur made while the sheet is still rising can stick at full strength.
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 700);
    return () => clearTimeout(id);
  }, []);
  return (
    <View style={styles.sheet}>
      <Wash />
      <ScrollView
        key={tab}
        contentContainerStyle={{ paddingTop: HEADER, paddingBottom: insets.bottom + 40 }}
        contentInsetAdjustmentBehavior="never"
        indicatorStyle="black">
        <Animated.View entering={FadeIn.duration(220)}>{tab === 'stats' ? <Stats today={totals} /> : <Streaks streak={streak} />}</Animated.View>
      </ScrollView>
      {/* What scrolls up goes soft and pale behind the controls. */}
      <View style={styles.edge} pointerEvents="none">
        {settled ? (
          <MaskedView
            style={StyleSheet.absoluteFill}
            maskElement={<LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />}>
            <BlurView intensity={9} tint="light" style={StyleSheet.absoluteFill} />
          </MaskedView>
        ) : null}
        <LinearGradient
          colors={['rgba(255,245,239,0.94)', 'rgba(255,245,240,0.8)', 'rgba(255,245,241,0)']}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.controls} pointerEvents="box-none">
        <Tabs tab={tab} streak={streak} onChange={setTab} />
        <View style={styles.close}>
          <GlassButton label="Close" onPress={onClose} style={styles.closeGlass}>
            <Icon sf="xmark" ion="close" size={16.5} color="rgba(60,60,60,0.78)" weight="medium" />
          </GlassButton>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: '#FCF5F6' },
  edge: { position: 'absolute', top: 0, left: 0, right: 0, height: HEADER },
  controls: { position: 'absolute', top: CONTROLS - 20, left: 0, right: 0, height: 40, alignItems: 'center', justifyContent: 'center' },
  close: { position: 'absolute', right: 22, top: 0.5 },
  closeGlass: { width: 39, height: 39, borderRadius: 19.5 },
  tabs: { height: 33, borderRadius: 16.5, padding: 3, flexDirection: 'row', backgroundColor: 'rgba(110,90,90,0.16)' },
  thumb: { position: 'absolute', left: 3, top: 3, bottom: 3, borderRadius: 14, backgroundColor: '#FFFFFF', boxShadow: '0px 2px 8px rgba(60,40,50,0.08)' },
  tab: { height: 27, paddingHorizontal: 12.5, flexDirection: 'row', alignItems: 'center' },
  tabText: { color: am.ink, fontSize: 13.2, fontWeight: '500' },
  tabOff: { color: am.soft },
  tabFlame: { marginLeft: 6 },
  tabCount: { marginLeft: 5.5, fontSize: 12 },
});
