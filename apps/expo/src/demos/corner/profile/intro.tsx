import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageSource } from 'expo-image';
import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';

import { FACES, type FaceName } from '../faces';
import { cf } from '../theme';
import { PERSON } from './data';
import { grey, lift, wide } from './type';

const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

/** Who this is: the portrait, the numbers beside it, and where they have lived. */
export function Intro() {
  return (
    <View style={styles.intro}>
      <View style={[styles.portrait, lift.high]}>
        <Image source={PERSON.portrait} style={styles.photo} contentFit="cover" transition={0} accessibilityLabel={`Portrait of ${PERSON.name}`} />
      </View>
      <Text style={styles.name} allowFontScaling={false} accessibilityRole="header">
        {PERSON.name}
      </Text>
      <Text style={styles.handle} allowFontScaling={false}>
        @{PERSON.name}
      </Text>
      <Pressable accessibilityRole="button" hitSlop={5} style={[styles.count, { left: 144 }]}>
        <Count n={PERSON.following} what="following" />
      </Pressable>
      <Pressable accessibilityRole="button" hitSlop={5} style={[styles.count, { left: 263 }]}>
        <Count n={PERSON.followers} what="followers" />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${PERSON.mutual} mutual friends`} hitSlop={4} style={styles.mutual}>
        <Overlap photos={PERSON.friends.map((f: FaceName) => FACES[f])} width={19.5} height={19.5} step={16} gap={1.1} />
        <Text style={styles.mutualText} allowFontScaling={false}>
          {PERSON.mutual} mutual friends
        </Text>
      </Pressable>

      <View style={[styles.badge, styles.rank, lift.puffy]}>
        <Text style={styles.pixel} allowFontScaling={false}>
          {PERSON.rank}
        </Text>
      </View>
      <Text style={[styles.what, { left: 201 }]} allowFontScaling={false}>
        {'corner\nrank'}
      </Text>
      <View style={[styles.badge, styles.streak, lift.puffy]}>
        <Text style={styles.pixel} allowFontScaling={false}>
          {PERSON.streak}
        </Text>
      </View>
      <Text style={[styles.what, { left: 327 }]} allowFontScaling={false}>
        {'week\nstreak'}
      </Text>

      <View style={styles.links}>
        <Pressable accessibilityRole="link" accessibilityLabel="Twitter" hitSlop={8}>
          <Ionicons name="logo-twitter" size={16.5} color="#6F6D73" />
        </Pressable>
        <Pressable accessibilityRole="link" accessibilityLabel="Instagram" hitSlop={8} style={styles.second}>
          <FontAwesome6 name="square-instagram" brand size={16.5} color="#6F6D73" />
        </Pressable>
        <Ionicons name="location-outline" size={18} color="#7C7A80" />
        <Text style={styles.moves} allowFontScaling={false} accessibilityLabel={`Lives in ${PERSON.moves[0]}`}>
          {PERSON.moves.join(' ← ')}
        </Text>
      </View>
      <Text style={styles.bio} allowFontScaling={false}>
        {PERSON.bio}
      </Text>
    </View>
  );
}

function Count({ n, what }: { n: string; what: string }) {
  return (
    <Text style={styles.countText} allowFontScaling={false}>
      <Text style={styles.bold}>{n}</Text> {what}
    </Text>
  );
}

type OverlapProps = { photos: ImageSource[]; width: number; height: number; step: number; gap: number };

/** Faces laid over one another, each cut away where the next one comes. */
export function Overlap({ photos, width, height, step, gap }: OverlapProps) {
  // A thick ring whose hole is where the next one goes.
  const reach = width;
  const bite = {
    position: 'absolute' as const,
    left: step - gap - reach,
    top: -gap - reach,
    width: width + (gap + reach) * 2,
    height: height + (gap + reach) * 2,
    borderRadius: width / 2 + gap + reach,
    borderWidth: reach,
    borderColor: '#000',
  };
  const size = { width, height, borderRadius: width / 2 };
  return (
    <View style={{ flexDirection: 'row', height, width: width + step * (photos.length - 1) }}>
      {photos.map((photo, i) => {
        const picture = <Image source={photo} style={size} contentFit="cover" transition={0} />;
        const place = { position: 'absolute' as const, left: i * step, top: 0, width, height };
        return i === photos.length - 1 ? (
          <View key={i} style={place}>
            {picture}
          </View>
        ) : (
          <MaskedView key={i} style={place} maskElement={<View style={bite} />}>
            {picture}
          </MaskedView>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Everything in here is placed from the foot of the title row.
  intro: { height: 272 },
  portrait: { position: 'absolute', left: 13, top: 16, width: 121.5, height: 164.5, borderRadius: 60.75, borderCurve: 'continuous', backgroundColor: '#FBFAFC', padding: 1.6 },
  photo: { flex: 1, borderRadius: 59.2, borderCurve: 'continuous' },
  name: { position: 'absolute', left: 144, top: 15, lineHeight: 30, ...wide(23.3) },
  handle: { position: 'absolute', left: 144, top: 46.5, fontFamily: cf.text, fontSize: 16.4, letterSpacing: -0.45, lineHeight: 21, color: grey.mid },
  count: { position: 'absolute', top: 76 },
  countText: { fontFamily: cf.text, fontSize: 15.3, letterSpacing: -0.22, lineHeight: 20, color: '#58565C' },
  bold: { fontFamily: cf.bold, color: '#3A383D' },
  mutual: { position: 'absolute', left: 144, top: 106, flexDirection: 'row', alignItems: 'center', gap: 5 },
  mutualText: { fontFamily: cf.text, fontSize: 14.2, letterSpacing: -0.45, color: '#66646A' },
  badge: { position: 'absolute', top: 140, height: 38.5, borderRadius: 19, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDFCFE' },
  rank: { left: 143, width: 50 },
  streak: {
    left: 268,
    width: 52,
    experimental_backgroundImage:
      'radial-gradient(17px 14px at 48% 0%, #A9CDF6 0%, rgba(169,205,246,0) 100%), radial-gradient(22px 24px at 94% 34%, #F6A9B4 0%, rgba(246,169,180,0) 100%), radial-gradient(20px 18px at 80% 92%, #F9C6BF 0%, rgba(249,198,191,0) 100%), radial-gradient(22px 18px at 30% 96%, #9CCB86 0%, rgba(156,203,134,0) 100%), radial-gradient(18px 18px at 4% 66%, #F0EDB8 0%, rgba(240,237,184,0) 100%)',
  },
  pixel: { fontFamily: 'Corner-Pixel', fontSize: 15.5, lineHeight: 20, letterSpacing: 0.4, color: '#0F0F11', marginLeft: 2, marginTop: 0 },
  what: { position: 'absolute', top: 146.5, fontFamily: cf.text, fontSize: 11, letterSpacing: -0.15, lineHeight: 12.4, color: grey.mid },
  links: { position: 'absolute', left: 14.5, top: 196, height: 20, flexDirection: 'row', alignItems: 'center' },
  second: { marginLeft: 12.5, marginRight: 12.5 },
  moves: { fontFamily: cf.text, fontSize: 15.4, letterSpacing: -0.2, color: '#77757B', marginLeft: 4 },
  bio: { position: 'absolute', left: 13, top: 223.5, fontFamily: cf.text, fontSize: 15.5, letterSpacing: -0.25, lineHeight: 21, color: grey.text },
});
