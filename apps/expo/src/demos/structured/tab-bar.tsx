import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { Glass } from './glass';
import { at, ramp, st } from './theme';

type Props = { week: boolean; swell: SharedValue<number>; onTimeline: () => void; onNew: () => void };

/** Inbox, Timeline, AI and Settings on one piece of glass, and the + on its own. Only Timeline and the + lead anywhere here. */
export function TabBar({ week, swell, onTimeline, onNew }: Props) {
  // Scaled away rather than faded: glass that fades switches off.
  const gone = useAnimatedStyle(() => ({ transform: [{ scale: Math.abs(swell.get()) > 0.004 ? 0 : 1 }] }));
  return (
    <View style={styles.row} pointerEvents="box-none">
      <Glass style={styles.bar} interactive>
        <Tab label="Inbox" sf="tray.full.fill" ion="file-tray-full" size={28.5} />
        <Pressable onPress={onTimeline} style={styles.tab} accessibilityRole="tab" accessibilityState={{ selected: true }} accessibilityLabel="Timeline">
          <View style={styles.selected} />
          <ModeIcon week={week} />
          <T size={10} weight="medium" color={st.accent} style={styles.label}>
            Timeline
          </T>
        </Pressable>
        <Tab label="AI" sf="sparkles" ion="sparkles" size={27} />
        <Tab label="Settings" sf="gearshape.fill" ion="settings" size={25.5} />
      </Glass>
      <Animated.View style={gone}>
        <Pressable onPress={onNew} accessibilityRole="button" accessibilityLabel="New task">
          <Glass style={styles.plus} tint={st.button} interactive>
            <Icon sf="plus" ion="add" size={23} color="#FFFFFF" weight="semibold" />
          </Glass>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Tab({ label, ...icon }: { label: string } & Pick<IconProps, 'sf' | 'ion' | 'size'>) {
  return (
    <Pressable style={styles.tab} accessibilityRole="tab" accessibilityLabel={label}>
      <View style={styles.icon}>
        <Icon {...icon} color="#000000" />
      </View>
      <T size={10} weight="medium" style={styles.label}>
        {label}
      </T>
    </Pressable>
  );
}

const DOT = 8;
const PITCH = 9.2;

/**
 * The Timeline tab's sign is the view it stands for: two tasks with their
 * lines, or three days side by side. The lines draw back, then the columns
 * come up one after the other; the way back is the same in reverse.
 */
function ModeIcon({ week }: { week: boolean }) {
  const t = useSharedValue(week ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(week ? 1 : 0, { duration: 620, easing: Easing.inOut(Easing.sin) }));
  }, [week, t]);
  return (
    <View style={styles.mode}>
      <View style={[styles.shape, { left: 0, top: 0, height: DOT }]} />
      <View style={[styles.shape, { left: 0, bottom: 0, height: 12 }]} />
      <Stroke t={t} top={3} from={0} to={0.34} />
      <Stroke t={t} top={14} from={0.12} to={0.46} />
      <Part t={t} left={PITCH} top={0} height={12} from={0.42} />
      <Part t={t} left={PITCH} top={13.4} height={DOT} from={0.52} faint />
      <Part t={t} left={PITCH * 2} top={0} height={DOT} from={0.62} faint />
      <Part t={t} left={PITCH * 2} top={9.4} height={12} from={0.7} faint />
    </View>
  );
}

function Stroke({ t, top, from, to }: { t: SharedValue<number>; top: number; from: number; to: number }) {
  const style = useAnimatedStyle(() => {
    const k = 1 - ramp(t.get(), from, to);
    return { width: 14.6 * k, opacity: 0.62 * Math.min(1, k * 4) };
  });
  return <Animated.View style={[styles.stroke, { top }, style]} />;
}

function Part({ t, left, top, height, from, faint }: { t: SharedValue<number>; left: number; top: number; height: number; from: number; faint?: boolean }) {
  const style = useAnimatedStyle(() => {
    const k = ramp(t.get(), from, from + 0.3);
    return { opacity: k * (faint ? 0.55 : 1), transform: [{ scale: 0.3 + 0.7 * k }] };
  });
  return <Animated.View style={[styles.shape, { left, top, height }, style]} />;
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: at.tabsSide, right: at.tabsSide, bottom: at.tabs, flexDirection: 'row', gap: 6.3 },
  bar: { flex: 1, height: at.tabsHeight, borderRadius: at.tabsHeight / 2, flexDirection: 'row', paddingHorizontal: 4.4 },
  tab: { flex: 1, height: at.tabsHeight, alignItems: 'center' },
  selected: { position: 'absolute', left: -0.8, right: -0.8, top: 4.3, bottom: 4.3, borderRadius: 27, borderCurve: 'continuous', backgroundColor: 'rgba(0,0,0,0.09)' },
  icon: { position: 'absolute', top: 11.4, height: 26, justifyContent: 'center' },
  label: { position: 'absolute', top: 38.4, lineHeight: 13 },
  plus: { width: at.tabsHeight, height: at.tabsHeight, borderRadius: at.tabsHeight / 2, alignItems: 'center', justifyContent: 'center' },
  mode: { position: 'absolute', top: 14.2, width: DOT + PITCH * 2, height: 21.4 },
  shape: { position: 'absolute', width: DOT, borderRadius: DOT / 2, backgroundColor: st.accent },
  stroke: { position: 'absolute', left: 10.6, height: 2, borderRadius: 1, backgroundColor: st.accent },
});
