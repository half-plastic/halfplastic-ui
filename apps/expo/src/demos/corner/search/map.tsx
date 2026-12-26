import { Image } from 'expo-image';
import { memo, useMemo, type RefObject } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import MapView, { Marker, Polygon } from 'react-native-maps';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { withTap } from '@/utils/haptics';

import { cf, co } from '../theme';
import { HOME, YOU, type Place } from './data';
import { PARKS } from './parks';
import type { Shared, StageMotion } from './use-stage';

/** The map reaches past the screen, so that a drag past the end shows no edge. */
const OVER = 60;

export const homeFor = (width: number, height: number) => ({
  latitude: HOME.latitude,
  longitude: HOME.longitude,
  latitudeDelta: (height + OVER * 2) * HOME.latPerPt,
  longitudeDelta: width * HOME.lngPerPt,
});

/** Takes the yellow out of Apple's map. It lies on the map itself, under the pins. */
const WASH = 'rgba(235,232,241,0.58)';
const LAWN = 'rgba(178,222,146,0.72)';
const EVERYWHERE = [
  { latitude: 38.4, longitude: -123.2 },
  { latitude: 38.4, longitude: -121.6 },
  { latitude: 37.1, longitude: -121.6 },
  { latitude: 37.1, longitude: -123.2 },
];
const LAWNS = PARKS.map(({ edge }) => edge.map(([latitude, longitude]) => ({ latitude, longitude })));

type Props = Pick<StageMotion, 'mapShift' | 'pins' | 'names' | 'places' | 'show'> & {
  map: RefObject<MapView | null>;
  /** How far above the bottom of the screen Apple's logo and the legal link sit. */
  logo: number;
  /** The pins are up. Before that they are there, but not to be seen, felt or read out. */
  found: boolean;
};

/** Apple Maps, muted, with the found places on it. It moves as one piece; the pins are part of it. */
export const CityMap = memo(function CityMap({ map, mapShift, pins, names, places, show, logo, found }: Props) {
  const { width, height } = useWindowDimensions();
  const region = useMemo(() => homeFor(width, height), [width, height]);
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: mapShift.get() }] }));
  // An empty map draws a grid, so it is given a moment to fetch its streets before it shows.
  const cover = useSharedValue(1);
  const covered = useAnimatedStyle(() => ({ opacity: cover.get() }));

  return (
    <Animated.View style={[styles.box, moved]}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={region}
        mapType={process.env.EXPO_OS === 'ios' ? 'mutedStandard' : 'standard'}
        userInterfaceStyle="light"
        loadingBackgroundColor={co.ground}
        showsPointsOfInterests={false}
        showsBuildings={false}
        showsCompass={false}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
        moveOnMarkerPress={false}
        appleLogoInsets={{ top: 0, left: 0, right: 58, bottom: logo + OVER }}
        legalLabelInsets={{ top: 0, left: 0, right: 14, bottom: logo + OVER }}
        onMapReady={() => cover.set(withDelay(450, withTiming(0, { duration: 350 })))}>
        <Polygon coordinates={EVERYWHERE} fillColor={WASH} strokeWidth={0} strokeColor="transparent" />
        {LAWNS.map((edge, i) => (
          <Polygon key={i} coordinates={edge} fillColor={LAWN} strokeWidth={0} strokeColor="transparent" />
        ))}
        <Marker coordinate={YOU} zIndex={1} anchor={MIDDLE}>
          <View style={styles.you} accessible accessibilityLabel="You are here" />
        </Marker>
        {places.map((place) => (
          <Pin key={place.id} place={place} pins={pins} names={names} found={found} onPress={show} />
        ))}
      </MapView>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.cover, covered]} />
    </Animated.View>
  );
});

const MIDDLE = { x: 0.5, y: 0.5 };
const PIN = 23;

type PinProps = { place: Place; pins: Shared; names: Shared; found: boolean; onPress: (id: string) => void };

const Pin = memo(function Pin({ place, pins, names, found, onPress }: PinProps) {
  // A speck first, then the whole photo.
  const pop = useAnimatedStyle(() => {
    const t = pins.get();
    return { opacity: Math.min(1, t * 12), transform: [{ scale: 0.12 + 0.88 * t }] };
  });
  const named = useAnimatedStyle(() => ({ opacity: names.get() }));
  return (
    <Marker
      coordinate={place}
      anchor={MIDDLE}
      zIndex={2}
      onPress={found ? withTap(() => onPress(place.id)) : undefined}>
      <View style={styles.spot} accessible={found} accessibilityElementsHidden={!found} accessibilityRole="button" accessibilityLabel={`${place.name}, ${place.kind}`}>
        <Animated.View style={[styles.disc, pop]}>
          <Image source={place.pin} style={styles.photo} contentFit="cover" transition={0} />
        </Animated.View>
        <Animated.View style={[styles.name, named]} pointerEvents="none">
          <Text allowFontScaling={false} numberOfLines={1} style={styles.nameText}>
            {place.name.toUpperCase()}
          </Text>
        </Animated.View>
      </View>
    </Marker>
  );
});

const NAME = 180;

const styles = StyleSheet.create({
  box: { position: 'absolute', left: 0, right: 0, top: -OVER, bottom: -OVER },
  cover: { backgroundColor: co.ground },
  you: { width: 21, height: 21, borderRadius: 10.5, borderWidth: 2, borderColor: co.paper, backgroundColor: co.dot },
  spot: { width: PIN, height: PIN },
  disc: { width: PIN, height: PIN, borderRadius: PIN / 2, padding: 0.75, backgroundColor: co.paper },
  photo: { flex: 1, borderRadius: PIN / 2 },
  name: { position: 'absolute', left: (PIN - NAME) / 2, width: NAME, top: PIN + 3.5, alignItems: 'center' },
  nameText: {
    fontFamily: cf.map,
    fontSize: 12.3,
    lineHeight: 15,
    color: '#38373C',
    textShadowColor: co.ground,
    textShadowRadius: 2.5,
  },
});
