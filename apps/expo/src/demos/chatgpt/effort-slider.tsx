import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { GlassPanel } from './glass/glass-panel';
import { EFFORTS, gpt, metrics, type Effort } from './theme';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

const SIDE = 28;
const TRACK_H = 72;
const PAD = 12; // track edge → fill edge
const FILL_H = TRACK_H - PAD * 2;
const KNOB = 40;
const KNOB_GAP = (FILL_H - KNOB) / 2; // fill hugs the knob by this much
const DOT = 11;
const DOT_INSET = PAD + FILL_H / 2; // first/last dot centre from the track edge
const GLOW = 70;

type Props = {
  open: boolean;
  effort: Effort;
  onChange: (effort: Effort) => void;
  onClose: () => void;
  keyboardHeight: SharedValue<number>;
  /** 0 → 1 as the slider opens; the composer reads it to melt away. */
  shown: SharedValue<number>;
};

function stepHaptic() {
  Haptics.selectionAsync();
}
function snapHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
}

/**
 * Thinking-effort picker. Tapping the gauge grows a liquid-glass track out of
 * it; the blue fill runs up to a white knob that follows your finger, the
 * label flips and a selection tick fires as you cross each midpoint, and on
 * release the knob springs onto the nearest stop.
 */
export function EffortSlider({ open, effort, onChange, onClose, keyboardHeight, shown }: Props) {
  const { width: W } = useWindowDimensions();
  const trackW = W - SIDE * 2;
  const stops = [DOT_INSET, trackW / 2, trackW - DOT_INSET];
  const index = EFFORTS.indexOf(effort);

  // While dragging, the label follows the knob; otherwise it shows the committed effort.
  const [dragLabel, setDragLabel] = useState<Effort | null>(null);
  const label = dragLabel ?? effort;
  const pos = useSharedValue(stops[index]);
  const current = useSharedValue(index);

  useEffect(() => {
    if (open) {
      pos.set(stops[EFFORTS.indexOf(effort)]);
      current.set(EFFORTS.indexOf(effort));
      shown.set(withSpring(1, { duration: 460, dampingRatio: 0.78 }));
    } else {
      shown.set(withTiming(0, { duration: 220 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const setStep = (i: number) => setDragLabel(EFFORTS[i]);
  const commit = (i: number) => {
    onChange(EFFORTS[i]);
    setDragLabel(null);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onActivate: (e) => {
      'worklet';
      const x = Math.min(stops[2], Math.max(stops[0], e.x));
      pos.set(withSpring(x, { duration: 160, dampingRatio: 1 }));
    },
    onUpdate: (e) => {
      'worklet';
      const x = Math.min(stops[2], Math.max(stops[0], e.x));
      pos.set(withSpring(x, { duration: 110, dampingRatio: 1 }));
      const half = (stops[2] - stops[0]) / 2;
      const i = Math.round((x - stops[0]) / half);
      if (i !== current.get()) {
        current.set(i);
        scheduleOnRN(setStep, i);
        scheduleOnRN(stepHaptic);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const x = Math.min(stops[2], Math.max(stops[0], e.x));
      const half = (stops[2] - stops[0]) / 2;
      const i = Math.round((x - stops[0]) / half);
      if (i !== current.get()) {
        current.set(i);
        scheduleOnRN(setStep, i);
        scheduleOnRN(stepHaptic);
      }
      pos.set(withSpring(stops[i], { duration: 380, dampingRatio: 0.72 }));
      scheduleOnRN(commit, i);
      scheduleOnRN(snapHaptic);
    },
  });

  // Where the gauge sits, so the track can grow out of it and shrink back in.
  const gaugeDX = W - metrics.composer.expandedInset - 119 - W / 2;

  const placement = useAnimatedStyle(() => ({
    bottom: keyboardHeight.get() + 1,
  }));

  const track = useAnimatedStyle(() => {
    const s = shown.get();
    return {
      opacity: interpolate(s, [0, 0.25], [0, 1], 'clamp'),
      transform: [
        { translateX: gaugeDX * (1 - s) },
        { translateY: -12 * (1 - s) },
        { scale: interpolate(s, [0, 1], [0.12, 1]) },
      ],
    };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shown.get(), [0.45, 1], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(shown.get(), [0, 1], [10, 0]) }],
  }));

  const fill = useAnimatedStyle(() => ({
    width: pos.get() + KNOB / 2 + KNOB_GAP - PAD,
  }));

  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: pos.get() - KNOB / 2 }],
  }));

  const blurProps = useAnimatedProps(() => ({
    intensity: interpolate(shown.get(), [0, 1], [0, 38]),
  }));
  const blurStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shown.get(), [0, 0.3], [0, 1], 'clamp'),
  }));

  return (
    <View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={StyleSheet.absoluteFill}>
      <Pressable accessibilityLabel="Close effort picker" onPress={onClose} style={StyleSheet.absoluteFill} />

      <Animated.View pointerEvents="none" style={[styles.blurBand, placement, blurStyle]}>
        <AnimatedBlur animatedProps={blurProps} tint="dark" style={StyleSheet.absoluteFill} />
        {/* Feather the band's top edge into the black so it has no seam. */}
        <LinearGradient colors={['#000000', 'rgba(0,0,0,0)']} style={styles.blurFeather} />
      </Animated.View>

      <Animated.View pointerEvents="box-none" style={[styles.anchor, placement]}>
        <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>

        <Animated.View style={[{ width: trackW, height: TRACK_H }, track]}>
          {/* Blue light spilling out around the glass. */}
          <Svg
            pointerEvents="none"
            width={trackW + GLOW * 2}
            height={TRACK_H + GLOW * 2}
            style={styles.glow}>
            <Defs>
              <RadialGradient id="glowR" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor={gpt.blue} stopOpacity={0.45} />
                <Stop offset="1" stopColor={gpt.blue} stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id="glowL" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor={gpt.blue} stopOpacity={0.1} />
                <Stop offset="1" stopColor={gpt.blue} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={GLOW + trackW - 6} cy={GLOW + TRACK_H / 2} rx={58} ry={52} fill="url(#glowR)" />
            <Ellipse cx={GLOW + 6} cy={GLOW + TRACK_H / 2} rx={44} ry={44} fill="url(#glowL)" />
          </Svg>

          <GestureDetector gesture={pan}>
            <View style={StyleSheet.absoluteFill}>
              <GlassPanel style={styles.track} />
              <Animated.View style={[styles.fill, fill]} />
              {stops.map((x, i) => (
                <View
                  key={EFFORTS[i]}
                  style={[styles.dot, { left: x - DOT / 2 }]}
                  accessibilityElementsHidden
                />
              ))}
              <Animated.View style={[styles.knob, knob]} />
            </View>
          </GestureDetector>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  blurBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TRACK_H + 150,
  },
  blurFeather: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  anchor: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    alignItems: 'center',
  },
  label: {
    color: gpt.text,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.3,
    marginBottom: 18,
  },
  glow: {
    position: 'absolute',
    left: -GLOW,
    top: -GLOW,
  },
  track: {
    ...StyleSheet.absoluteFill,
    borderRadius: TRACK_H / 2,
  },
  fill: {
    position: 'absolute',
    left: PAD,
    top: PAD,
    height: FILL_H,
    borderRadius: FILL_H / 2,
    backgroundColor: gpt.blue,
  },
  dot: {
    position: 'absolute',
    top: (TRACK_H - DOT) / 2,
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  knob: {
    position: 'absolute',
    left: 0,
    top: (TRACK_H - KNOB) / 2,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1px 6px rgba(0, 0, 0, 0.28)',
  },
});
