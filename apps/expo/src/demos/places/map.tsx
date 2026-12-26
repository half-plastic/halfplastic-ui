import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { MAP, pl, type Screen } from './theme';

export type Camera = {
  /** The spot on the map that is in the middle of the screen. */
  x: SharedValue<number>;
  y: SharedValue<number>;
  zoom: SharedValue<number>;
};

const TILES = [
  [require('@/assets/places/map-00.webp'), require('@/assets/places/map-01.webp'), require('@/assets/places/map-02.webp'), require('@/assets/places/map-03.webp')],
  [require('@/assets/places/map-10.webp'), require('@/assets/places/map-11.webp'), require('@/assets/places/map-12.webp'), require('@/assets/places/map-13.webp')],
  [require('@/assets/places/map-20.webp'), require('@/assets/places/map-21.webp'), require('@/assets/places/map-22.webp'), require('@/assets/places/map-23.webp')],
  [require('@/assets/places/map-30.webp'), require('@/assets/places/map-31.webp'), require('@/assets/places/map-32.webp'), require('@/assets/places/map-33.webp')],
  [require('@/assets/places/map-40.webp'), require('@/assets/places/map-41.webp'), require('@/assets/places/map-42.webp'), require('@/assets/places/map-43.webp')],
];

type Label = { text: string; x: number; y: number; look: 'area' | 'town' | 'water' };

/** Names of areas. They keep their size as you zoom, so they aren't part of the picture. */
const LABELS: Label[] = [
  { text: 'LINCOLN\nSQUARE', x: 590, y: 541, look: 'area' },
  { text: 'KIPS BAY', x: 676, y: 922, look: 'area' },
  { text: 'LOWER\nEAST SIDE', x: 618, y: 1239, look: 'area' },
  { text: 'EAST\nVILLAGE', x: 617, y: 1112, look: 'area' },
  { text: 'SOHO', x: 466, y: 1152, look: 'area' },
  { text: 'TRIBECA', x: 388, y: 1227, look: 'area' },
  { text: 'FINANCIAL\nDISTRICT', x: 382, y: 1330, look: 'area' },
  { text: 'CHELSEA', x: 444, y: 884, look: 'area' },
  { text: 'MIDTOWN', x: 662, y: 755, look: 'area' },
  { text: 'HELL’S\nKITCHEN', x: 520, y: 672, look: 'area' },
  { text: 'LENOX HILL', x: 846, y: 629, look: 'area' },
  { text: 'CARNEGIE\nHILL', x: 890, y: 413, look: 'area' },
  { text: 'HARLEM', x: 960, y: 150, look: 'area' },
  { text: 'GREENPOINT', x: 900, y: 1080, look: 'area' },
  { text: 'WILLIAMSBURG', x: 868, y: 1310, look: 'area' },
  { text: 'NAVY YARD', x: 744, y: 1428, look: 'area' },
  { text: 'DUMBO', x: 590, y: 1420, look: 'area' },
  { text: 'BROOKLYN\nHEIGHTS', x: 514, y: 1488, look: 'area' },
  { text: 'LONG ISLAND\nCITY', x: 985, y: 866, look: 'area' },
  { text: 'Union City', x: 212, y: 470, look: 'town' },
  { text: 'Hoboken', x: 170, y: 898, look: 'town' },
  { text: 'Guttenberg', x: 440, y: 300, look: 'town' },
  { text: 'West New\nYork', x: 335, y: 383, look: 'town' },
  { text: 'Hudson River', x: 352, y: 740, look: 'water' },
  { text: 'East River', x: 772, y: 1040, look: 'water' },
  { text: 'Roosevelt\nIsland', x: 925, y: 689, look: 'water' },
];

export const CityMap = memo(function CityMap({ camera, screen }: { camera: Camera; screen: Screen }) {
  const style = useAnimatedStyle(() => {
    const z = camera.zoom.get();
    return {
      transform: [
        { translateX: screen.width / 2 - camera.x.get() * z },
        { translateY: screen.height / 2 - camera.y.get() * z },
        { scale: z },
      ],
    };
  });
  return (
    <View style={[StyleSheet.absoluteFill, styles.box]} pointerEvents="none">
      <Animated.View style={[styles.map, style]}>
        {TILES.map((row, r) =>
          row.map((source, c) => (
            <Image key={`${r}-${c}`} source={source} style={[styles.tile, { left: c * MAP.tileW, top: r * MAP.tileH }]} contentFit="fill" transition={0} />
          )),
        )}
      </Animated.View>
      {LABELS.map((label) => (
        <AreaLabel key={label.text} label={label} camera={camera} screen={screen} />
      ))}
    </View>
  );
});

const LABEL_W = 120;
const LABEL_H = 40;

function AreaLabel({ label, camera, screen }: { label: Label; camera: Camera; screen: Screen }) {
  const { x, y } = label;
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: screen.width / 2 + (x - camera.x.get()) * camera.zoom.get() - LABEL_W / 2 },
      { translateY: screen.height / 2 + (y - camera.y.get()) * camera.zoom.get() - LABEL_H / 2 },
    ],
  }));
  return (
    <Animated.View style={[styles.label, style]}>
      <Text allowFontScaling={false} style={styles[label.look]}>
        {label.text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: pl.water, overflow: 'hidden' },
  map: { position: 'absolute', left: 0, top: 0, width: MAP.width, height: MAP.height, transformOrigin: 'top left' },
  // A point wider than its cell, over the next one, so that no seam shows between them.
  tile: { position: 'absolute', width: MAP.tileW + 1, height: MAP.tileH + 1 },
  label: { position: 'absolute', left: 0, top: 0, width: LABEL_W, height: LABEL_H, alignItems: 'center', justifyContent: 'center' },
  area: { textAlign: 'center', fontSize: 10, lineHeight: 11.5, fontWeight: '700', letterSpacing: 0.3, color: '#A6A6A6' },
  town: { textAlign: 'center', fontSize: 14, lineHeight: 16, fontWeight: '600', color: pl.onMap },
  water: { textAlign: 'center', fontSize: 10.5, lineHeight: 12, fontStyle: 'italic', fontWeight: '500', letterSpacing: 0.5, color: pl.onMapSoft },
});
