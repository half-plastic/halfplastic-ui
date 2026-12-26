import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconProps } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';

const TABS: { label: string; sf: IconProps['sf']; ion: IconProps['ion']; size: number }[] = [
  { label: 'Browse', sf: 'globe', ion: 'globe-outline', size: 31 },
  { label: 'Treeos', sf: 'camera.filters', ion: 'color-filter-outline', size: 30 },
  { label: 'Activity', sf: 'bell', ion: 'notifications-outline', size: 31 },
  { label: 'Likes', sf: 'heart', ion: 'heart-outline', size: 33.5 },
];

/** Icons with no bar behind them: the page just runs out into the dark. Play is lit blue on one side and pink on the other. */
export function TabBar({ width, bottom, onPlay }: { width: number; bottom: number; onPlay: () => void }) {
  const tab = [styles.tab, { width: (width - 37) / 5 }];
  return (
    <View style={[styles.root, { height: bottom + 57 }]} pointerEvents="box-none">
      <LinearGradient
        colors={['rgba(15,15,15,0)', 'rgba(15,15,15,0.62)', 'rgba(15,15,15,0.8)', 'rgba(15,15,15,0.95)', '#0F0F0F']}
        locations={[0, 0.16, 0.33, 0.48, 0.62]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.row} pointerEvents="box-none">
        <PressableScale scale={0.88} onPress={onPlay} accessibilityRole="button" accessibilityLabel="Play" accessibilityState={{ selected: true }} style={tab}>
          <View style={[styles.light, styles.blue]} />
          <View style={[styles.light, styles.pink]} />
          <Icon sf="play.fill" ion="play" size={30} color="#EFE9FF" />
        </PressableScale>
        {TABS.map((t) => (
          <PressableScale key={t.label} scale={0.88} accessibilityRole="button" accessibilityLabel={t.label} style={tab}>
            <Icon sf={t.sf} ion={t.ion} size={t.size} color="#BDB6C0" />
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  row: { position: 'absolute', left: 19, right: 18, top: 10, height: 44, flexDirection: 'row' },
  tab: { height: 44, alignItems: 'center', justifyContent: 'center' },
  light: { position: 'absolute', width: 6, height: 8, borderRadius: 4, top: 18 },
  blue: { left: '34%', backgroundColor: '#1D5FE0', boxShadow: '0 0 15px 9px rgba(24,92,226,0.75)' },
  pink: { left: '60%', backgroundColor: '#A012D8', boxShadow: '0 0 16px 10px rgba(150,16,206,0.8)' },
});
