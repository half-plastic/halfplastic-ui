import { StyleSheet, Text } from 'react-native';

import { Icon } from '@/components/icon';
import { GlassButton } from '../glass';
import { cr, rounded } from '../theme';
import { clock, type Countdown } from './use-timer';

/** The timer that is running. Tap it to stop it. */
export function TimerPill({ countdown }: { countdown: Countdown }) {
  const { left, stop } = countdown;
  if (left === null) return null;
  return (
    <GlassButton label={left > 0 ? `Timer, ${clock(left)} left. Stop` : 'Timer done. Dismiss'} onPress={stop} style={styles.pill}>
      <Icon sf={left > 0 ? 'timer' : 'bell.fill'} ion={left > 0 ? 'timer-outline' : 'notifications'} size={18} color={cr.time} weight="medium" />
      <Text style={styles.text}>{left > 0 ? clock(left) : 'Done'}</Text>
    </GlassButton>
  );
}

const styles = StyleSheet.create({
  pill: { height: 44, borderRadius: 22, paddingHorizontal: 16 },
  text: { color: cr.text, fontFamily: rounded, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'], marginLeft: 8 },
});
