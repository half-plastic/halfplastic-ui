import { LinearGradient } from 'expo-linear-gradient';
import { Linking, StyleSheet, Text, View } from 'react-native';
import MapView from 'react-native-maps';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import type { Spot } from './data';

/** Width to height of the tile. */
const SHAPE = 350 / 160;
/** How much of the world the tile is wide, in degrees: about four kilometres. */
const ACROSS = 0.04;

type Props = {
  width: number;
  spot: Spot;
  /** The map itself is only made once this is true; until then the tile is plain. */
  ready: boolean;
  /** What to call it: the venue once you know it, the neighbourhood until then. */
  label: string;
  /** Marks the venue. Until you register the app only shows roughly where it is. */
  pinned: boolean;
};

/**
 * The map tile on an event page: Apple Maps on iOS, which needs no key, and
 * Google's on Android. It is a picture of a place, not something to pan
 * around in, so it takes no touches and a tap opens the maps app. The spot is
 * always its middle, which is why the pin can simply be laid on top.
 */
export function AreaMap({ width, spot, ready, label, pinned }: Props) {
  const height = Math.round(width / SHAPE);
  const [latitude, longitude] = spot;
  const region = {
    latitude,
    longitude,
    longitudeDelta: ACROSS,
    latitudeDelta: (ACROSS / SHAPE) * Math.cos((latitude * Math.PI) / 180),
  };
  // An empty map draws a grid, so it is given a moment to fetch its streets before it shows.
  const cover = useSharedValue(1);
  const covered = useAnimatedStyle(() => ({ opacity: cover.get() }));

  const open = () => {
    const at = `${latitude},${longitude}`;
    const name = encodeURIComponent(label);
    const url =
      process.env.EXPO_OS === 'android'
        ? `geo:${at}?z=14${pinned ? `&q=${at}(${name})` : ''}`
        : `https://maps.apple.com/?ll=${at}&z=14${pinned ? `&q=${name}` : ''}`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`Map of ${label}`} style={[styles.box, { width, height }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {ready ? (
          <MapView
            style={StyleSheet.absoluteFill}
            initialRegion={region}
            userInterfaceStyle="dark"
            loadingBackgroundColor={GROUND}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
            toolbarEnabled={false}
            showsCompass={false}
            showsPointsOfInterests={!pinned}
            onMapReady={() => cover.set(withDelay(350, withTiming(0, { duration: 300 })))}
          />
        ) : null}
        <Animated.View style={[StyleSheet.absoluteFill, styles.cover, covered]} />
        {pinned ? (
          <View style={styles.pin}>
            <View style={styles.tip} />
            <LinearGradient colors={['#F9D667', '#C0771F']} style={styles.head}>
              <Icon sf="mappin" ion="location" size={16} color="#33260B" weight="bold" />
            </LinearGradient>
            <Text style={styles.label} numberOfLines={1}>
              {label}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const GROUND = '#2B3447';
const OUTLINE = '#1F2838';
const HEAD = 31;

const styles = StyleSheet.create({
  box: { borderRadius: 16, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: GROUND },
  cover: { backgroundColor: GROUND },
  // The tip of the pin is on the middle of the tile, and the name is under it.
  pin: { position: 'absolute', left: 0, right: 0, top: '50%', marginTop: -HEAD - 3, alignItems: 'center' },
  head: {
    width: HEAD,
    height: HEAD,
    borderRadius: HEAD / 2,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: {
    position: 'absolute',
    top: HEAD - 7,
    width: 7,
    height: 7,
    borderRadius: 1.5,
    backgroundColor: OUTLINE,
    transform: [{ rotate: '45deg' }],
  },
  label: {
    marginTop: 6,
    maxWidth: '80%',
    color: '#E6E8EE',
    fontSize: 12,
    fontWeight: '700',
    textShadowColor: OUTLINE,
    textShadowRadius: 3,
  },
});
