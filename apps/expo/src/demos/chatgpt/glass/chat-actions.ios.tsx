import { Host, HStack, Image, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityLabel,
  animation,
  Animation,
  contentShape,
  frame,
  glassEffect,
  onTapGesture,
  opacity,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withDelay, withTiming } from 'react-native-reanimated';

import { withTap } from '@/utils/haptics';
import { TemporaryChatIcon } from '../icons';
import { metrics } from '../theme';
import { FlatChatActions } from './chat-actions.flat';
import type { ChatActionsProps } from './types';

const HAS_GLASS = isLiquidGlassAvailable();
const H = metrics.headerButton;
const W = 104;
const SLOT = W / 2;

/**
 * The header's trailing glass. Before the first message it's a circle holding
 * the temporary-chat icon; once a chat starts the icon blinks out, the glass
 * stretches leftward into a capsule, and new-chat / more fade in. The glass
 * resize is SwiftUI's own animation, so the liquid edge stretches natively.
 */
export function ChatActions({ expanded, onTemporaryChat, onNewChat, onMore }: ChatActionsProps) {
  const circleIcon = useAnimatedStyle(() => ({
    opacity: expanded
      ? withTiming(0, { duration: 90 })
      : withDelay(220, withTiming(1, { duration: 160 })),
  }));

  if (!HAS_GLASS) {
    return (
      <FlatChatActions
        expanded={expanded}
        onTemporaryChat={onTemporaryChat}
        onNewChat={onNewChat}
        onMore={onMore}
      />
    );
  }

  const resize = expanded
    ? Animation.smooth({ duration: 0.34 }).delay(0.08)
    : Animation.smooth({ duration: 0.3 }).delay(0.1);
  const iconsFade = expanded
    ? Animation.easeOut({ duration: 0.18 }).delay(0.26)
    : Animation.easeOut({ duration: 0.1 });

  return (
    <View style={styles.box}>
      <Host style={StyleSheet.absoluteFill}>
        <ZStack alignment="trailing" modifiers={[frame({ width: W, height: H, alignment: 'trailing' })]}>
          <ZStack
            modifiers={[
              frame({ width: expanded ? W : H, height: H }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'capsule' }),
              contentShape(shapes.capsule()),
              onTapGesture(expanded ? () => {} : withTap(onTemporaryChat)),
              accessibilityLabel(expanded ? 'Chat actions' : 'Temporary chat'),
              animation(resize, expanded),
            ]}>
            <HStack
              spacing={0}
              modifiers={[opacity(expanded ? 1 : 0), animation(iconsFade, expanded)]}>
              <Image
                systemName="square.and.pencil"
                size={21}
                color="#FFFFFF"
                modifiers={[
                  frame({ width: SLOT, height: H }),
                  contentShape(shapes.rectangle()),
                  onTapGesture(withTap(onNewChat)),
                  accessibilityLabel('New chat'),
                  accessibilityAddTraits(['isButton']),
                ]}
              />
              <Image
                systemName="ellipsis"
                size={19}
                color="#FFFFFF"
                modifiers={[
                  frame({ width: SLOT, height: H }),
                  contentShape(shapes.rectangle()),
                  onTapGesture(withTap(onMore)),
                  accessibilityLabel('More'),
                  accessibilityAddTraits(['isButton']),
                ]}
              />
            </HStack>
          </ZStack>
        </ZStack>
      </Host>
      <Animated.View pointerEvents="none" style={[styles.circleIcon, circleIcon]}>
        <TemporaryChatIcon size={28} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: W, height: H },
  circleIcon: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: H,
    height: H,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
