import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';

import { ChatActions } from './glass/chat-actions';
import { GlassCircle } from './glass/glass-circle';
import { GlassPanel } from './glass/glass-panel';
import { MemoryIcon, MenuIcon } from './icons';
import { gpt, metrics } from './theme';

const SEG_W = 158;
const SEG_H = 48;
const SEG_INSET = 4;
/** The top fade ends just above where a new message comes to rest, so it never shades the bubble. */
const FADE_END = metrics.headerTop + metrics.headerButton + 18;
/** The selected pill is a little under half the track; it sits flush left (Chat) or flush right (Work). */
const SEG_PILL = 71;
const SEG_TRAVEL = SEG_W - SEG_INSET * 2 - SEG_PILL;

type Props = {
  /** A conversation has started: the mode switch and memory pill go, the actions pill comes. */
  inChat: boolean;
  onNewChat: () => void;
};

function tap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

export function Header({ inChat, onNewChat }: Props) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'chat' | 'work'>('chat');

  const indicator = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withSpring(mode === 'chat' ? 0 : SEG_TRAVEL, { duration: 380, dampingRatio: 0.82 }),
      },
    ],
  }));
  // Both go the instant you send; they come back gently on a new chat.
  const segment = useAnimatedStyle(() => ({
    opacity: inChat ? withTiming(0, { duration: 70 }) : withTiming(1, { duration: 260 }),
  }));
  const memory = useAnimatedStyle(() => ({
    opacity: inChat ? withTiming(0, { duration: 120 }) : withTiming(1, { duration: 260 }),
  }));
  const fade = useAnimatedStyle(() => ({
    opacity: withTiming(inChat ? 1 : 0, { duration: 250 }),
  }));

  const pick = (m: 'chat' | 'work') => {
    if (m === mode) return;
    Haptics.selectionAsync();
    setMode(m);
  };

  return (
    <View pointerEvents="box-none" style={[styles.root, { paddingTop: insets.top + metrics.headerTop }]}>
      {/* Content scrolling up under the bar fades into the black. */}
      <Animated.View pointerEvents="none" style={[styles.fade, { height: insets.top + FADE_END }, fade]}>
        <LinearGradient
          colors={['#000000', '#000000', 'rgba(0,0,0,0)']}
          locations={[0, 0.6, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <View pointerEvents="box-none" style={styles.bar}>
        <GlassCircle size={metrics.headerButton} onPress={tap} label="Open sidebar">
          <MenuIcon size={20} />
        </GlassCircle>

        <Animated.View
          pointerEvents={inChat ? 'none' : 'box-none'}
          style={[styles.segmentWrap, segment]}>
          <GlassPanel style={styles.segment} interactive>
            <Animated.View style={[styles.indicator, indicator]} />
            <View style={styles.segmentRow}>
              <Pressable accessibilityRole="tab" onPress={() => pick('chat')} style={[styles.segmentItem, styles.segmentLeft]}>
                <Text style={styles.segmentText}>Chat</Text>
              </Pressable>
              <Pressable accessibilityRole="tab" onPress={() => pick('work')} style={[styles.segmentItem, styles.segmentRight]}>
                <Text style={styles.segmentText}>Work</Text>
              </Pressable>
            </View>
          </GlassPanel>
        </Animated.View>

        <ChatActions expanded={inChat} onTemporaryChat={tap} onNewChat={onNewChat} onMore={tap} />
      </View>

      <Animated.View pointerEvents={inChat ? 'none' : 'box-none'} style={[styles.memory, memory]}>
        <Pressable hitSlop={8} style={styles.memoryRow} accessibilityRole="button" accessibilityLabel="Memory off">
          <MemoryIcon size={13} />
          <Text style={styles.memoryText}>Memory off</Text>
          <Icon sf="info.circle" ion="information-circle-outline" size={15.5} color={gpt.memoryInfo} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  fade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bar: {
    height: metrics.headerButton,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: metrics.side,
  },
  segmentWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  segment: {
    width: SEG_W,
    height: SEG_H,
    borderRadius: SEG_H / 2,
  },
  indicator: {
    position: 'absolute',
    top: SEG_INSET,
    left: SEG_INSET,
    width: SEG_PILL,
    height: SEG_H - SEG_INSET * 2,
    borderRadius: (SEG_H - SEG_INSET * 2) / 2,
    backgroundColor: gpt.segmentSelected,
  },
  segmentRow: {
    ...StyleSheet.absoluteFill,
  },
  segmentItem: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: SEG_PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentLeft: { left: SEG_INSET },
  segmentRight: { right: SEG_INSET },
  segmentText: {
    color: gpt.text,
    fontSize: 15,
    fontWeight: '500',
  },
  memory: {
    marginTop: 21,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memoryText: {
    color: gpt.memory,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
    marginRight: 4,
  },
});
