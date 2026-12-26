import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';

import { cf, co } from '../theme';
import { PERSON, type Recent } from './data';
import { PAGE } from './layout';
import { grey, lift, wide } from './type';

/** Somewhere they have just been, and what they thought of it. */
export function RecentCard({ place }: { place: Recent }) {
  return (
    <PressableScale scale={0.985} accessibilityRole="button" accessibilityLabel={`${place.name}, ${place.kind}, ${place.area}. ${place.said}`} style={[styles.card, lift.low]}>
      <View style={styles.row}>
        <View style={[styles.frame, lift.high]}>
          <Image source={place.photo} style={styles.photo} contentFit="cover" transition={0} />
        </View>
        <View style={styles.words}>
          <Text style={styles.name} numberOfLines={1} allowFontScaling={false}>
            {place.name}
          </Text>
          <Text style={styles.kind} numberOfLines={1} allowFontScaling={false}>
            {place.kind} • {place.area}
          </Text>
          <View style={styles.marks}>
            <Icon sf={place.loved ? 'star.fill' : 'star'} ion={place.loved ? 'star' : 'star-outline'} size={15} color="#39373C" />
            <Image source={PERSON.face} style={styles.face} contentFit="cover" contentPosition="top" transition={0} />
          </View>
        </View>
      </View>
      <Text style={styles.said} allowFontScaling={false}>
        {place.said}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: PAGE.side, marginBottom: 16, minHeight: 190, borderRadius: 18, borderCurve: 'continuous', backgroundColor: '#FDFDFE', padding: 13, paddingBottom: 16 },
  row: { flexDirection: 'row' },
  frame: { width: 83, height: 110, borderRadius: 9, borderCurve: 'continuous', backgroundColor: '#FFFFFF' },
  photo: { flex: 1, borderRadius: 9, borderCurve: 'continuous' },
  words: { flex: 1, marginLeft: 14, paddingTop: 22.5 },
  name: { lineHeight: 22, ...wide(16.7) },
  kind: { marginTop: 1.5, lineHeight: 20, fontFamily: cf.text, fontSize: 15.2, letterSpacing: -0.45, color: grey.soft },
  marks: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  face: { width: 16, height: 16, borderRadius: 8, backgroundColor: co.ground },
  said: { marginTop: 14.5, lineHeight: 18.2, fontFamily: cf.text, fontSize: 16.1, letterSpacing: -0.45, color: '#5B595F' },
});
