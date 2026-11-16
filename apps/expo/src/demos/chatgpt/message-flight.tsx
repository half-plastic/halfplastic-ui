import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { BUBBLE_PAD_X, BUBBLE_PAD_Y } from './messages';
import { gpt, metrics } from './theme';

export type Flight = {
  id: string;
  text: string;
  /** Window position of the composer's first line of text when it was sent. */
  from: { x: number; y: number };
};

type Props = {
  flight: Flight;
  /** Where the bubble's top edge comes to rest, in window coordinates. */
  top: number;
  onDone: () => void;
};

/**
 * The sent text leaving the composer. It's laid out once at its final spot
 * (so it wraps exactly like the real bubble), measured, then offset back to
 * where the composer's text was and released: x settles fast, y lags behind
 * so it arcs up and over, and the navy fill fades in as it lands. The real
 * bubble in the list stays hidden until this one has arrived.
 */
export function MessageFlight({ flight, top, onDone }: Props) {
  const { width } = useWindowDimensions();
  const [ready, setReady] = useState(false);
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const fill = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    opacity: ready ? 1 : 0,
    transform: [{ translateX: dx.get() }, { translateY: dy.get() }],
    backgroundColor: interpolateColor(fill.get(), [0, 1], ['rgba(2,5,87,0)', gpt.userBubble]),
  }));
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(fill.get(), [0, 1], [gpt.text, gpt.userText]),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      onLayout={(e) => {
        if (ready) return;
        const { x, y } = e.nativeEvent.layout;
        dx.set(flight.from.x - (x + BUBBLE_PAD_X));
        dy.set(flight.from.y - (y + BUBBLE_PAD_Y));
        dx.set(withSpring(0, { duration: 340, dampingRatio: 1 }));
        dy.set(
          withSpring(0, { duration: 560, dampingRatio: 1 }, (finished) => {
            if (finished) scheduleOnRN(onDone);
          }),
        );
        fill.set(withDelay(120, withTiming(1, { duration: 160 })));
        setReady(true);
      }}
      style={[styles.bubble, { top, maxWidth: (width - metrics.side * 2) * 0.78 }, style]}>
      <Animated.Text style={[styles.text, textStyle]}>
        {flight.text}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    right: metrics.side,
    borderRadius: 22.5,
    borderCurve: 'continuous',
    paddingHorizontal: BUBBLE_PAD_X,
    paddingVertical: BUBBLE_PAD_Y,
  },
  text: {
    fontSize: 17,
    lineHeight: 22,
  },
});
