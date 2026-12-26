import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { Image, type ImageSource } from 'expo-image';
import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cf, co } from './theme';

const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

export const FACES = {
  me: require('@/assets/corner/faces/me.webp'),
  curly: require('@/assets/corner/faces/curly.webp'),
  field: require('@/assets/corner/faces/field.webp'),
  flowers: require('@/assets/corner/faces/flowers.webp'),
  lime: require('@/assets/corner/faces/lime.webp'),
  locs: require('@/assets/corner/faces/locs.webp'),
  red: require('@/assets/corner/faces/red.webp'),
  scarf: require('@/assets/corner/faces/scarf.webp'),
  street: require('@/assets/corner/faces/street.webp'),
} satisfies Record<string, ImageSource>;
export type FaceName = keyof typeof FACES;

/** Corner's faces are upright pills, not circles. */
export function Face({ name, width, height, outline }: { name: FaceName; width: number; height: number; outline?: boolean }) {
  const photo = <Image source={FACES[name]} style={{ flex: 1, borderRadius: width / 2 }} contentFit="cover" transition={0} />;
  return <View style={[{ width, height, borderRadius: width / 2 }, outline && styles.outline]}>{photo}</View>;
}

const W = 24.5;
const H = 35.5;
const STEP = 23;
const GAP = 1.5;
const REACH = W;

/** Who has been, side by side, and how many in all. Each is cut away where the next one comes. */
export function Faces({ names, count }: { names: FaceName[]; count: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${count} people`}>
      {names.map((name) => (
        <MaskedView key={name} style={styles.face} maskElement={<View style={styles.bite} />}>
          <Face name={name} width={W} height={H} />
        </MaskedView>
      ))}
      <View style={styles.count}>
        <Text style={styles.number} allowFontScaling={false}>
          {count}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outline: { borderWidth: 1.6, borderColor: co.ink, padding: 1.2 },
  row: { flexDirection: 'row' },
  face: { width: W, height: H, marginRight: STEP - W },
  // A thick ring whose hole is where the next one goes.
  bite: {
    position: 'absolute',
    left: STEP - GAP - REACH,
    top: -GAP - REACH,
    width: W + GAP * 2 + REACH * 2,
    height: H + GAP * 2 + REACH * 2,
    borderRadius: W / 2 + GAP + REACH,
    borderWidth: REACH,
    borderColor: '#000',
  },
  count: { minWidth: 25, height: H, paddingHorizontal: 4, borderRadius: W / 2, backgroundColor: co.shade, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: cf.text, fontSize: 13.5, color: co.paper },
});
