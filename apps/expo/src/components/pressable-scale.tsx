import { useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';

import { Pressable, type PressableProps } from '@/components/pressable';
import { motion } from '@/theme';

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  scale?: number;
  children?: ReactNode;
};

/** Pressable that dips to 0.97 on press-in. Feedback on touch, commit on release. */
export function PressableScale({
  style,
  scale = motion.press.scale,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      {...rest}
      pressRetentionOffset={{ top: 20, left: 20, right: 20, bottom: 20 }}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}>
      <Animated.View
        style={[
          style,
          {
            transform: [{ scale: pressed ? scale : 1 }],
            transitionProperty: 'transform',
            transitionDuration: motion.press.duration,
            transitionTimingFunction: EASE_OUT,
          },
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
