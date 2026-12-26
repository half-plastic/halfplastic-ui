import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { AddCell, BrewerCell } from './brewer-cell';
import type { Brewer } from './data';
import { GlassButton } from './glass';
import { Hint } from './hint';
import { ki, metrics, SLIDE } from './theme';

const TABS = ['Your brewers', 'Favorite recipes'];

type Props = {
  brewers: Brewer[];
  face: string;
  onFace: () => void;
  /** Point at the back button. */
  hinting: boolean;
  onAdd: () => void;
  onBack: () => void;
};

export function Profile({ brewers, face, onFace, hinting, onAdd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState(0);
  const at = useDerivedValue(() => withTiming(tab, SLIDE));
  const line = useAnimatedStyle(() => ({ transform: [{ translateX: (at.get() * width) / 2 }] }));

  return (
    <View style={styles.page}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        indicatorStyle="black"
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 40 }}>
        <Pressable onPress={onFace} accessibilityRole="button" accessibilityLabel="Change your face" style={styles.face}>
          <Text style={styles.faceText}>{face}</Text>
        </Pressable>
        <TextInput
          placeholder="Add your name"
          placeholderTextColor={ki.soft}
          accessibilityLabel="Your name"
          maxLength={18}
          returnKeyType="done"
          autoCorrect={false}
          selectionColor={ki.ink}
          keyboardAppearance="light"
          style={styles.name}
        />
        <View style={styles.tabs} accessibilityRole="tablist">
          {TABS.map((label, i) => (
            <Pressable key={label} onPress={() => setTab(i)} accessibilityRole="tab" accessibilityState={{ selected: tab === i }} style={styles.tab}>
              <Text style={[styles.tabText, tab !== i && styles.tabOff]}>{label}</Text>
            </Pressable>
          ))}
          <Animated.View style={[styles.line, line]} />
        </View>
        {tab === 0 ? (
          <Animated.View key="brewers" entering={FadeIn.duration(160)} style={styles.grid}>
            {brewers.map((brewer) => (
              <BrewerCell key={brewer.id} brewer={brewer} counted />
            ))}
            <AddCell onPress={onAdd}>
              <Icon sf="plus" ion="add" size={21} color="#4A4A4A" />
            </AddCell>
          </Animated.View>
        ) : (
          <Animated.Text key="recipes" entering={FadeIn.duration(160)} style={styles.empty}>
            Recipes you love will wait here
          </Animated.Text>
        )}
      </ScrollView>

      <View style={[styles.nav, { top: insets.top - 1.5 }]} pointerEvents="box-none">
        <GlassButton label="Back" onPress={onBack} style={styles.round}>
          <Icon sf="chevron.left" ion="chevron-back" size={20} color={ki.ink} weight="medium" />
        </GlassButton>
        <View style={styles.right}>
          <GlassButton label="Share" style={styles.round}>
            <Icon sf="square.and.arrow.up" ion="share-outline" size={25} color={ki.ink} />
          </GlassButton>
          <GlassButton label="Settings" style={styles.round}>
            <Icon sf="gearshape" ion="settings-outline" size={26} color={ki.ink} />
          </GlassButton>
        </View>
      </View>
      <Hint text="Now tap here to go back home" shown={hinting} tail="top" tip={24} style={{ left: 11.5, top: insets.top + 68 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ki.paper },
  nav: { position: 'absolute', left: 13.5, right: 15.5, flexDirection: 'row', justifyContent: 'space-between' },
  right: { flexDirection: 'row', gap: 11.5 },
  round: { width: metrics.nav, height: metrics.nav, borderRadius: metrics.nav / 2 },
  face: { alignSelf: 'center', marginTop: 59, height: 98, justifyContent: 'center' },
  faceText: { fontSize: 81, lineHeight: 98 },
  name: { marginTop: 23, height: 40, padding: 0, color: ki.ink, fontSize: 28, textAlign: 'center' },
  tabs: { marginTop: 34, height: 60, flexDirection: 'row', borderBottomWidth: 1, borderColor: ki.hair },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { color: ki.ink, fontSize: 16 },
  tabOff: { color: ki.soft },
  line: { position: 'absolute', left: 0, bottom: -0.5, width: '50%', height: 2, backgroundColor: '#1F1F1F' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  empty: { marginTop: 108, textAlign: 'center', color: ki.faint, fontSize: 15 },
});
