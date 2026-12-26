import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import type { Place } from './data';
import type { Camera } from './map';
import { CurvedLabel } from './sticker';
import { PIN, PIN_TIP, pinAt, pl, type Screen } from './theme';

type PinProps = {
  place: Place;
  camera: Camera;
  screen: Screen;
  /** The id of the place whose card is up, and how far up it is. */
  lifted: SharedValue<string>;
  open: SharedValue<number>;
  onOpen: () => void;
};

export const Pin = memo(function Pin({ place, camera, screen, lifted, open, onOpen }: PinProps) {
  const { id, x, y, kind, tilt } = place;
  const style = useAnimatedStyle(() => {
    const p = pinAt(x, y, camera.x.get(), camera.y.get(), camera.zoom.get(), screen);
    // The card starts out as this very pin, so the pin steps aside for it.
    const away = lifted.get() === id && open.get() > 0.02;
    return {
      opacity: away ? 0 : 1 - 0.45 * p.far,
      transform: [{ translateX: p.x - PIN / 2 }, { translateY: p.y - PIN / 2 }, { scale: p.scale }],
    };
  });
  // The label is on or off, and quick about it, so that it never comes to rest half faded.
  const on = useDerivedValue(() => {
    if (lifted.get() === id && open.get() > 0.02) return 0;
    return pinAt(x, y, camera.x.get(), camera.y.get(), camera.zoom.get(), screen).label > 0.5 ? 1 : 0;
  });
  const shown = useDerivedValue(() => withTiming(on.get(), { duration: 150 }));
  const label = useAnimatedStyle(() => {
    const t = shown.get();
    return { opacity: t, transform: [{ translateY: 5 * (1 - t) }, { scale: 0.86 + 0.14 * t }] };
  });
  const point = useAnimatedStyle(() => {
    const p = pinAt(x, y, camera.x.get(), camera.y.get(), camera.zoom.get(), screen);
    return { transform: [{ translateY: -8 * (1 - p.point) }] };
  });

  return (
    <Animated.View
      style={[styles.pin, style]}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${place.name}, ${kind}`}
      onAccessibilityTap={onOpen}>
      <Animated.View style={[styles.point, point]}>
        <Svg width={18} height={14}>
          <Path d="M0 0H18Q13 2 10.4 11.4Q9 14.4 7.6 11.4Q5 2 0 0Z" fill={pl.card} />
        </Svg>
      </Animated.View>
      <View style={styles.disc}>
        <Image source={place.thumb} style={styles.photo} contentFit="cover" transition={0} />
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, label]}>
        <CurvedLabel kind={kind} id={id} tilt={tilt} />
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  pin: { position: 'absolute', left: 0, top: 0, width: PIN, height: PIN },
  disc: {
    width: PIN,
    height: PIN,
    borderRadius: PIN / 2,
    backgroundColor: pl.card,
    padding: 4,
    boxShadow: '0px 3px 8px rgba(0,0,0,0.35)',
  },
  photo: { width: PIN - 8, height: PIN - 8, borderRadius: (PIN - 8) / 2 },
  point: { position: 'absolute', left: PIN / 2 - 9, top: PIN - 14 + PIN_TIP },
});
