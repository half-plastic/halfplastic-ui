import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentType } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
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

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { GlassPanel } from './glass/glass-panel';
import { EFFORTS, gpt, metrics, type Effort } from './theme';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);
// The package's class typings predate React 19's JSX types; the runtime component is fine.
const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

const SIDE = 28;
const TRACK_H = 72;
const PAD = 12; // track edge → fill edge
const FILL_H = TRACK_H - PAD * 2;
const KNOB = 40;
const KNOB_GAP = (FILL_H - KNOB) / 2; // fill hugs the knob by this much
const DOT = 11;
const DOT_INSET = PAD + FILL_H / 2; // first/last dot centre from the track edge
const GLOW = 70;
/** How far the blur band reaches down over the keyboard: past the suggestion bar, fading out around the middle of the first row of keys. */
const KEY_OVERLAP = 116;
const BAND_H = TRACK_H + 150 + KEY_OVERLAP;
const BAND_FADE_TOP = 80;
const BAND_FADE_BOTTOM = 56;
/**
 * Mask stops for the band: a quick linear fade in at the top, then a long eased
 * (smoothstep) fade out at the bottom so the blur melts into the keys with no
 * visible edge.
 */
const BAND_MASK = (() => {
  const colors: string[] = ['rgba(0,0,0,0)', '#000000'];
  const locations: number[] = [0, BAND_FADE_TOP / BAND_H];
  const steps = 8;
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const alpha = 1 - t * t * (3 - 2 * t);
    colors.push(`rgba(0,0,0,${alpha.toFixed(3)})`);
    locations.push(1 - (BAND_FADE_BOTTOM * (1 - t)) / BAND_H);
  }
  return { colors: colors as [string, string, ...string[]], locations: locations as [number, number, ...number[]] };
})();
/** Soft enough that the keys stay readable as shapes, like the original. */
const BLUR_INTENSITY = 24;
/**
 * Liquid glass touch: while a finger is on the slider the whole thing swells ~2%
 * (measured off ChatGPT: 216pt-tall glass → 220), then settles back on release.
 */
const HELD_SCALE = 1.02;
/** Seconds of finger travel to look ahead when placing the detent haptic (covers the hop to JS). */
const HAPTIC_LEAD = 0.03;
const SWELL = { duration: 170, easing: Easing.out(Easing.quad) };

type Props = {
  open: boolean;
  effort: Effort;
  onChange: (effort: Effort) => void;
  onClose: () => void;
  /** The close animation has finished (the over-keyboard window can go). */
  onClosed: () => void;
  keyboardHeight: SharedValue<number>;
  /** 0 → 1 as the slider opens; the composer reads it to melt away. */
  shown: SharedValue<number>;
};

/** One crisp detent tick per stop crossed (UISelectionFeedbackGenerator). No extra thud on release. */
function stepHaptic() {
  Haptics.selectionAsync();
}

/**
 * Thinking-effort picker. Tapping the gauge grows a liquid-glass track out of
 * it; the blue fill runs up to a white knob that follows your finger, the
 * label flips and a selection tick fires as you cross each midpoint, and on
 * release the knob springs onto the nearest stop.
 */
export function EffortSlider({
  open,
  effort,
  onChange,
  onClose,
  onClosed,
  keyboardHeight,
  shown,
}: Props) {
  const { width: W } = useWindowDimensions();
  const trackW = W - SIDE * 2;
  const stops = [DOT_INSET, trackW / 2, trackW - DOT_INSET];
  const index = EFFORTS.indexOf(effort);

  // While dragging, the label follows the knob; otherwise it shows the committed effort.
  const [dragLabel, setDragLabel] = useState<Effort | null>(null);
  const label = dragLabel ?? effort;
  const pos = useSharedValue(stops[index]);
  const current = useSharedValue(index);
  const swell = useSharedValue(1);

  useEffect(() => {
    if (open) {
      pos.set(stops[EFFORTS.indexOf(effort)]);
      current.set(EFFORTS.indexOf(effort));
      shown.set(withSpring(1, { duration: 460, dampingRatio: 0.78 }));
    } else {
      shown.set(
        withTiming(0, { duration: 220 }, (finished) => {
          if (finished) scheduleOnRN(onClosed);
        }),
      );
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
      swell.set(withTiming(HELD_SCALE, SWELL));
    },
    onUpdate: (e) => {
      'worklet';
      const x = Math.min(stops[2], Math.max(stops[0], e.x));
      pos.set(withSpring(x, { duration: 110, dampingRatio: 1 }));
      // Detents sit halfway between stops: Instant --x-- Medium --x-- High.
      // The haptic has to hop to JS, so judge the crossing by where the finger
      // will be a moment from now; on a quick flick that keeps the tick on the
      // midpoint instead of landing late, near the next stop.
      const ahead = Math.min(stops[2], Math.max(stops[0], x + e.velocityX * HAPTIC_LEAD));
      const half = (stops[2] - stops[0]) / 2;
      const i = Math.round((ahead - stops[0]) / half);
      if (i !== current.get()) {
        current.set(i);
        scheduleOnRN(stepHaptic);
        scheduleOnRN(setStep, i);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const x = Math.min(stops[2], Math.max(stops[0], e.x));
      const half = (stops[2] - stops[0]) / 2;
      const i = Math.round((x - stops[0]) / half);
      if (i !== current.get()) {
        current.set(i);
        scheduleOnRN(stepHaptic);
        scheduleOnRN(setStep, i);
      }
      pos.set(withSpring(stops[i], { duration: 380, dampingRatio: 0.72 }));
      scheduleOnRN(commit, i);
    },
    onFinalize: () => {
      'worklet';
      swell.set(withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }));
    },
  });

  // Where the gauge sits, so the track can grow out of it and shrink back in.
  const gaugeDX = W - metrics.composer.expandedInset - metrics.composer.gaugeFromRight - W / 2;

  const placement = useAnimatedStyle(() => ({
    bottom: keyboardHeight.get() + 1,
  }));
  // The blur reaches down over the suggestion bar and the top row of keys.
  const bandPlacement = useAnimatedStyle(() => ({
    bottom: keyboardHeight.get() - KEY_OVERLAP,
  }));

  // No opacity here: this view holds the glass, and glass under a fading
  // parent switches off and sometimes stays off. The glass comes and goes by
  // its own means (GlassPanel's `shown`); only what is drawn around and on
  // it fades, in wrappers of its own.
  const track = useAnimatedStyle(() => {
    const s = shown.get();
    return {
      transform: [
        { translateX: gaugeDX * (1 - s) },
        { translateY: -12 * (1 - s) },
        { scale: interpolate(s, [0, 1], [0.12, 1]) * swell.get() },
      ],
    };
  });

  const contents = useAnimatedStyle(() => ({
    opacity: interpolate(shown.get(), [0, 0.25], [0, 1], 'clamp'),
  }));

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
    intensity: interpolate(shown.get(), [0, 1], [0, BLUR_INTENSITY]),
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
      <Pressable haptic={false} accessibilityLabel="Close effort picker" onPress={onClose} style={StyleSheet.absoluteFill} />

      <Animated.View pointerEvents="none" style={[styles.blurBand, bandPlacement, blurStyle]}>
        {/* Feathered at both ends, so the blur melts into the black above and the keys below. */}
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient
              colors={BAND_MASK.colors}
              locations={BAND_MASK.locations}
              style={StyleSheet.absoluteFill}
            />
          }>
          <AnimatedBlur animatedProps={blurProps} tint="dark" style={StyleSheet.absoluteFill} />
        </MaskedView>
      </Animated.View>

      <Animated.View pointerEvents="box-none" style={[styles.anchor, placement]}>
        <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>

        <Animated.View style={[{ width: trackW, height: TRACK_H }, track]}>
          {/* Blue light spilling out around the glass. */}
          <Animated.View pointerEvents="none" style={[styles.glow, contents]}>
            <Svg width={trackW + GLOW * 2} height={TRACK_H + GLOW * 2}>
              <Defs>
                <RadialGradient id="glowR" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop offset="0" stopColor={gpt.blue} stopOpacity={0.38} />
                  <Stop offset="1" stopColor={gpt.blue} stopOpacity={0} />
                </RadialGradient>
                <RadialGradient id="glowL" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop offset="0" stopColor={gpt.blue} stopOpacity={0.1} />
                  <Stop offset="1" stopColor={gpt.blue} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Ellipse cx={GLOW + trackW - 6} cy={GLOW + TRACK_H / 2} rx={50} ry={38} fill="url(#glowR)" />
              <Ellipse cx={GLOW + 6} cy={GLOW + TRACK_H / 2} rx={44} ry={44} fill="url(#glowL)" />
            </Svg>
          </Animated.View>

          <GestureDetector gesture={pan}>
            <View style={StyleSheet.absoluteFill}>
              {/*
                A faint pane under the glass. With the glass over it it makes
                no visible difference; should the glass ever fail to appear,
                the slider is still sitting on something.
              */}
              <Animated.View pointerEvents="none" style={[styles.track, styles.backing, contents]} />
              <GlassPanel style={styles.track} shown={open} />
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, contents]}>
                <Animated.View style={[styles.fill, fill]} />
                {stops.map((x, i) => (
                  <View
                    key={EFFORTS[i]}
                    style={[styles.dot, { left: x - DOT / 2 }]}
                    accessibilityElementsHidden
                  />
                ))}
                <Animated.View style={[styles.knob, knob]} />
              </Animated.View>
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
    height: BAND_H,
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
  backing: {
    borderCurve: 'continuous',
    backgroundColor: 'rgba(118,118,128,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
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
