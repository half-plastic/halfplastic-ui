import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, type ComponentProps, type ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { Faces } from '../faces';
import { cf, co } from '../theme';
import type { Place } from './data';
import { CARD } from './layout';

const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

export type Mark = 'saved' | 'visited';

type Props = {
  place: Place;
  width: number;
  height: number;
  saved: boolean;
  visited: boolean;
  dragged: { get: () => boolean };
  onMark: (id: string, mark: Mark) => void;
};

/** One place: its photo, going soft and dark at the bottom where the words are. */
export const PlaceCard = memo(function PlaceCard({ place, width, height, saved, visited, dragged, onMark }: Props) {
  const mark = (what: Mark) => () => {
    if (!dragged.get()) onMark(place.id, what);
  };
  return (
    <View style={[styles.card, { width, height }]}>
      <Image source={place.photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} accessibilityLabel={place.name} />
      <MaskedView
        style={styles.soft}
        maskElement={<LinearGradient colors={['transparent', '#000']} locations={[0.12, 0.8]} style={StyleSheet.absoluteFill} />}>
        <Image source={place.photo} style={{ position: 'absolute', bottom: 0, width, height }} contentFit="cover" blurRadius={34} transition={0} />
        <View style={[StyleSheet.absoluteFill, styles.dim]} />
      </MaskedView>
      <View style={styles.line}>
        <View style={styles.first} />
      </View>
      <Text style={styles.name} numberOfLines={1} allowFontScaling={false} accessibilityRole="header">
        {place.name}
      </Text>
      <View style={styles.tags}>
        {place.tags.map((tag) => (
          <View key={tag} style={styles.tag}>
            <Text style={styles.tagText} allowFontScaling={false}>
              {tag}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Faces names={place.faces} count={place.count + (visited ? 1 : 0)} />
        <MarkButton on={saved} label="want to try" sf={saved ? 'bookmark.fill' : 'bookmark'} ion={saved ? 'bookmark' : 'bookmark-outline'} onPress={mark('saved')} style={styles.want} />
        <MarkButton on={visited} label="visited" sf={visited ? 'checkmark.circle.fill' : 'plus.circle'} ion={visited ? 'checkmark-circle' : 'add-circle-outline'} onPress={mark('visited')} style={styles.been} />
      </View>
    </View>
  );
});

type MarkProps = Pick<ComponentProps<typeof Icon>, 'sf' | 'ion'> & { on: boolean; label: string; onPress: () => void; style: object };

function MarkButton({ on, label, sf, ion, onPress, style }: MarkProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      style={({ pressed }) => [styles.button, style, on && styles.on, pressed && styles.pressed]}>
      <Icon sf={sf} ion={ion} size={17} color={on ? co.ink : co.paper} />
      <Text style={[styles.buttonText, on && { color: co.ink }]} allowFontScaling={false}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: CARD.radius, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#8C8580' },
  soft: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 170 },
  dim: { backgroundColor: 'rgba(44,32,28,0.3)' },
  // Which of the place's photos this is.
  line: { position: 'absolute', left: 12.5, right: 12.5, bottom: 121, height: 1, backgroundColor: 'rgba(255,255,255,0.8)' },
  first: { position: 'absolute', left: 0, top: -0.75, width: 12, height: 2.5, borderRadius: 1, backgroundColor: co.paper },
  name: { position: 'absolute', left: 12, right: 12, bottom: 84, fontFamily: cf.wide, fontSize: 21, lineHeight: 28, letterSpacing: -1, color: co.paper },
  tags: { position: 'absolute', left: 12.5, right: 0, bottom: 55, flexDirection: 'row', gap: 8.5 },
  tag: { height: 24, borderRadius: 12, paddingHorizontal: 6.5, justifyContent: 'center', backgroundColor: co.shade },
  tagText: { fontFamily: cf.text, fontSize: 14, color: co.paper },
  actions: { position: 'absolute', left: 12.5, right: 14, bottom: 12, height: 35.5, flexDirection: 'row' },
  button: { height: 35.5, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: co.shade },
  want: { flex: 1.02, marginLeft: 1.5 },
  been: { flex: 1, marginLeft: 12.5 },
  on: { backgroundColor: 'rgba(255,255,255,0.92)' },
  pressed: { opacity: 0.6 },
  buttonText: { fontFamily: cf.text, fontSize: 13, color: co.paper },
});
