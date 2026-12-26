import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withDelay, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';

import { TemporaryChatIcon } from '../icons';
import { gpt, metrics } from '../theme';
import type { ChatActionsProps } from './types';

const H = metrics.headerButton;
const W = 104;

/** Flat version of the circle → capsule header actions, width animated in RN. */
export function FlatChatActions({ expanded, onTemporaryChat, onNewChat, onMore }: ChatActionsProps) {
  const shell = useAnimatedStyle(() => ({
    width: withDelay(80, withTiming(expanded ? W : H, { duration: 300 })),
  }));
  const pill = useAnimatedStyle(() => ({
    opacity: expanded ? withDelay(260, withTiming(1, { duration: 180 })) : withTiming(0, { duration: 100 }),
  }));
  const circle = useAnimatedStyle(() => ({
    opacity: expanded ? withTiming(0, { duration: 90 }) : withDelay(220, withTiming(1, { duration: 160 })),
  }));

  return (
    <View style={styles.box}>
      <Animated.View style={[styles.shell, shell]} />
      <Animated.View style={[styles.row, pill]} pointerEvents={expanded ? 'auto' : 'none'}>
        <Pressable accessibilityLabel="New chat" onPress={onNewChat} style={styles.slot}>
          <Icon sf="square.and.pencil" ion="create-outline" size={21} color={gpt.icon} />
        </Pressable>
        <Pressable accessibilityLabel="More" onPress={onMore} style={styles.slot}>
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={19} color={gpt.icon} />
        </Pressable>
      </Animated.View>
      <Animated.View style={[styles.circle, circle]} pointerEvents={expanded ? 'none' : 'auto'}>
        <Pressable accessibilityLabel="Temporary chat" onPress={onTemporaryChat} style={styles.slotCircle}>
          <TemporaryChatIcon size={28} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: W, height: H, alignItems: 'flex-end' },
  shell: {
    height: H,
    borderRadius: H / 2,
    backgroundColor: gpt.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  row: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  slot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', right: 0, top: 0, width: H, height: H },
  slotCircle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
