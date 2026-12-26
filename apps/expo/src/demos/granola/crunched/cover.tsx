import { Image } from 'expo-image';
import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Lines, Stamp } from './bits';
import { COVER } from './data';
import type { Fit } from './fit';
import { colors, fonts, settle, SHEET, TEAR_COVER, TEAR_H } from './theme';

const strip = (fit: Fit) => ({ position: 'absolute' as const, left: 0, top: fit.y(TEAR_COVER), width: fit.width, height: TEAR_H * fit.k });

/** The blank half above the tear. It comes off by itself. */
export function CoverTop({ fit, clock }: { fit: Fit; clock: SharedValue<number> }) {
  const crack = useAnimatedStyle(() => ({ opacity: settle(clock.get(), 480, 90) }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: fit.y(TEAR_COVER) + 0.5, backgroundColor: colors.cream }} />
      <Image source={require('@/assets/granola-crunched/tear-upper.webp')} style={strip(fit)} contentFit="fill" />
      <Animated.Image source={require('@/assets/granola-crunched/crack.webp')} resizeMode="stretch" style={[strip(fit), crack]} />
    </View>
  );
}

/** The half with the words. `print` is everything inked on it: it shows through from behind once the paper is turned. */
export function CoverFoot({ fit, clock, print, onSticker, onPress }: { fit: Fit; clock: SharedValue<number>; print: Ref<ComponentRef<typeof View>>; onSticker: () => void; onPress: () => void }) {
  const { k, y } = fit;
  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: y(TEAR_COVER) + TEAR_H * k - 0.5, bottom: 0, backgroundColor: colors.cream }} />
      <Image source={require('@/assets/granola-crunched/tear-lower.webp')} style={strip(fit)} contentFit="fill" />
      <View ref={print} collapsable={false} style={StyleSheet.absoluteFill}>
        <Words fit={fit} onPress={onPress} />
        <Stamp clock={clock} at={165} tau={65} from={1.18} style={{ position: 'absolute', left: 112 * k, top: y(TEAR_COVER) - 9.8 * k, width: 177 * k, height: 100.7 * k }}>
          <Image source={require('@/assets/granola-crunched/sticker.webp')} onLoad={onSticker} contentFit="fill" style={{ flex: 1, transform: [{ rotate: '-3.4deg' }] }} accessibilityLabel="Granola Crunched 2026" />
        </Stamp>
      </View>
    </View>
  );
}

/**
 * The sticker belongs to the lower half but reaches over the upper one, so
 * while that is still coming off, this copy lies over everything.
 */
export function StickerOver({ fit, clock, top }: { fit: Fit; clock: SharedValue<number>; top: SharedValue<number> }) {
  const { k, y } = fit;
  const needed = useAnimatedStyle(() => ({ opacity: top.get() === SHEET.upper ? 1 : 0 }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, needed]}>
      <Stamp clock={clock} at={165} tau={65} from={1.18} style={{ position: 'absolute', left: 112 * k, top: y(TEAR_COVER) - 9.8 * k, width: 177 * k, height: 100.7 * k }}>
        <Image source={require('@/assets/granola-crunched/sticker.webp')} contentFit="fill" style={{ flex: 1, transform: [{ rotate: '-3.4deg' }] }} accessible={false} />
      </Stamp>
    </Animated.View>
  );
}

/** The blank cover under the last sheet: the cover before anything has happened to it. */
export function CoverBlank({ fit }: { fit: Fit }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.cream }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Words fit={fit} onPress={() => {}} />
    </View>
  );
}

function Words({ fit, onPress }: { fit: Fit; onPress: () => void }) {
  const { k, y } = fit;
  return (
    <>
      <View style={{ position: 'absolute', left: 0, right: 0, top: y(547.5) }}>
        <Lines lines={COVER.lines} style={{ textAlign: 'center', fontFamily: fonts.serif, fontSize: 28.4 * k, lineHeight: 32.9 * k, letterSpacing: -0.33 * k, color: colors.ink }} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Crunch me"
        onPress={onPress}
        style={({ pressed }) => [styles.button, { left: 75 * k, top: y(732), width: 252 * k, height: 68 * k, borderRadius: 34 * k, gap: 13 * k }, pressed && styles.pressed]}>
        <Text allowFontScaling={false} style={{ fontFamily: fonts.display, fontSize: 38.6 * k, lineHeight: 40 * k, letterSpacing: 1.1 * k, color: colors.ink }}>
          {COVER.button}
        </Text>
        <Icon sf="arrow.right" ion="arrow-forward" size={24 * k} weight="semibold" color={colors.ink} />
      </Pressable>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 0, right: 0, top: y(732) + 78 * k, textAlign: 'center', fontFamily: fonts.sans, fontSize: 12.2 * k, color: colors.faint }}>
        {COVER.small}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  button: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.blue },
  pressed: { opacity: 0.8 },
});
