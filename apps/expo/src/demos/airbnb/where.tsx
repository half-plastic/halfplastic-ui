import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { DESTINATIONS, REGIONS, type RegionId } from './data';
import { ab, at, font, mix, ramp } from './theme';
import type { Search } from './use-search';

export interface Recent {
  name: string;
  note: string;
  region: RegionId;
}

interface Props {
  search: Search;
  region: RegionId;
  /** What the field says when it is not being typed in. */
  place: string | null;
  recents: Recent[];
  onRegion: (id: RegionId) => void;
  onPlace: (name: string, region: RegionId) => void;
  onRecent: (recent: Recent) => void;
}

/**
 * The inside of the first card, both ways it can be: a title, a field and maps,
 * or the field at the top of the screen with recent searches under it. There is
 * one field, and it travels.
 */
export function Where({ search, region, place, recents, onRegion, onPlace, onRecent }: Props) {
  const { stage, frames, full, fades, shares, input, grow, shrink, tap } = search;
  const [text, setText] = useState('');
  const card = stage === 'card';
  const typing = stage === 'full';

  const body = useAnimatedStyle(() => ({ opacity: fades.body.get() * ramp(shares[0].get(), 0.35, 1) }));
  const field = useAnimatedStyle(() => {
    const f = full.get();
    return {
      opacity: fades.field.get() * ramp(shares[0].get(), 0.35, 1),
      top: mix(f, at.field, at.fullField),
      // While the card is still the pill's width the field already has its own, and is cut off.
      width: Math.max(frames.get()[0].w, search.screen.width - at.cardInset * 2) - at.cardPad * 2,
      height: mix(f, at.fieldHeight, 60),
    };
  });
  const dark = useAnimatedStyle(() => ({ opacity: ramp(full.get(), 0, 0.5) }));
  const glass = useAnimatedStyle(() => ({ opacity: 1 - ramp(full.get(), 0.25, 0.75) }));
  const arrow = useAnimatedStyle(() => ({ opacity: ramp(full.get(), 0.25, 0.75) }));
  // The list slides out from under the field.
  const list = useAnimatedStyle(() => {
    const f = full.get();
    return { opacity: fades.recents.get(), transform: [{ translateY: mix(f, at.field, at.fullField) + mix(f, 14, 60) }] };
  });

  const back = () => {
    setText('');
    shrink();
  };
  const query = text.trim().toLowerCase();
  const found = query ? DESTINATIONS.filter((d) => d.name.toLowerCase().includes(query)).sort((a, b) => Number(b.name.toLowerCase().startsWith(query)) - Number(a.name.toLowerCase().startsWith(query))) : [];
  const choose = (d: (typeof DESTINATIONS)[number]) => {
    setText('');
    onPlace(d.name, d.region);
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={stage === 'pill' || search.section !== 0 ? 'none' : 'box-none'} accessibilityElementsHidden={stage === 'pill' || search.section !== 0}>
      <Animated.View style={[styles.body, body]} pointerEvents={card ? 'auto' : 'none'} accessibilityElementsHidden={!card}>
        <T size={26} weight="bold" line={32} accessibilityRole="header" style={styles.title}>
          Where to?
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tiles} contentContainerStyle={styles.tilesIn}>
          {REGIONS.map((r) => {
            const on = r.id === region;
            return (
              <Pressable key={r.id} onPress={() => onRegion(r.id)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={r.name}>
                <View style={styles.tile}>
                  <Image source={r.map} style={StyleSheet.absoluteFill} contentFit="cover" />
                  <View style={[styles.tileEdge, on && styles.tileOn]} />
                </View>
                <T weight={on ? 'semibold' : 'medium'} line={18} style={styles.tileName}>
                  {r.name}
                </T>
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      <Animated.View style={[styles.list, list]} pointerEvents={typing ? 'auto' : 'none'} accessibilityElementsHidden={!typing}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.listIn, query !== '' && styles.listFound]}>
          {query ? (
            found.length ? (
              found.map((d) => <Line key={d.name} icon={{ sf: 'mappin.circle', ion: 'location-outline' }} name={d.name} note={d.note} onPress={() => choose(d)} />)
            ) : (
              <T color={ab.soft} style={styles.heading}>
                No places called “{text.trim()}”
              </T>
            )
          ) : (
            <>
              <T weight="semibold" accessibilityRole="header" style={styles.heading}>
                Recent searches
              </T>
              {recents.map((r) => (
                <Line key={`${r.name}${r.note}`} icon={{ sf: 'clock', ion: 'time-outline' }} name={r.name} note={r.note} onPress={() => onRecent(r)} />
              ))}
            </>
          )}
        </ScrollView>
      </Animated.View>

      <Animated.View style={[styles.field, field]}>
        <View style={[StyleSheet.absoluteFill, styles.outline]} />
        <Animated.View style={[StyleSheet.absoluteFill, styles.outlineDark, dark]} />
        <Animated.View style={[styles.fieldIcon, glass]}>
          <Icon sf="magnifyingglass" ion="search" size={19} color={ab.text} weight="semibold" />
        </Animated.View>
        <Animated.View style={[styles.fieldIcon, arrow]}>
          <Icon sf="arrow.left" ion="arrow-back" size={19} color={ab.text} weight="medium" />
        </Animated.View>
        <TextInput
          ref={input}
          value={typing ? text : (place ?? '')}
          onChangeText={setText}
          placeholder="Search destinations"
          placeholderTextColor={ab.soft}
          selectionColor={ab.text}
          cursorColor={ab.text}
          keyboardAppearance="light"
          returnKeyType="search"
          enablesReturnKeyAutomatically
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          textContentType="none"
          submitBehavior="submit"
          onSubmitEditing={() => {
            if (found[0]) choose(found[0]);
          }}
          maxFontSizeMultiplier={1.15}
          style={styles.input}
          accessibilityLabel="Search destinations"
        />
        {typing ? (
          <Pressable onPress={back} style={styles.back} accessibilityRole="button" accessibilityLabel="Back" />
        ) : (
          <Pressable onPress={tap(grow)} disabled={!card} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Search destinations" />
        )}
      </Animated.View>
    </View>
  );
}

function Line({ icon, name, note, onPress }: { icon: Pick<React.ComponentProps<typeof Icon>, 'sf' | 'ion'>; name: string; note: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.line} accessibilityRole="button" accessibilityLabel={`${name}, ${note}`}>
      <View style={styles.lineIcon}>
        <Icon {...icon} size={28} color={ab.text} weight="light" />
      </View>
      <View style={styles.lineText}>
        <T size={16} line={20}>
          {name}
        </T>
        <T size={12} line={16} color={ab.soft}>
          {note}
        </T>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { position: 'absolute', left: 0, right: 0, top: 0, height: at.whereHeight },
  title: { position: 'absolute', left: at.cardPad + 1, top: 21.5 },
  tiles: { position: 'absolute', left: 0, right: 0, top: 156.5, height: 160 },
  tilesIn: { paddingHorizontal: at.cardPad, gap: 16 },
  tile: { width: at.tile, height: at.tile, borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden' },
  tileEdge: { ...StyleSheet.absoluteFill, borderRadius: 12, borderCurve: 'continuous', borderWidth: 1, borderColor: ab.line },
  tileOn: { borderWidth: 2, borderColor: ab.text },
  tileName: { marginTop: 9.5, marginLeft: 2 },
  field: { position: 'absolute', left: at.cardPad, borderRadius: 12, borderCurve: 'continuous', backgroundColor: ab.page },
  outline: { borderRadius: 12, borderCurve: 'continuous', borderWidth: 1, borderColor: ab.faint },
  outlineDark: { borderRadius: 12, borderCurve: 'continuous', borderWidth: 1.5, borderColor: ab.text },
  fieldIcon: { position: 'absolute', left: 17.5, top: 0, bottom: 0, justifyContent: 'center' },
  input: { flex: 1, marginLeft: 51, marginRight: 14, fontFamily: font.regular, fontSize: 14, color: ab.text, padding: 0 },
  back: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 48 },
  list: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  listIn: { paddingBottom: 420 },
  listFound: { paddingTop: 10 },
  heading: { marginLeft: at.margin, marginTop: 14, marginBottom: 10 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: at.margin, paddingVertical: 10 },
  lineIcon: { width: 56, height: 56, borderRadius: 8, borderCurve: 'continuous', backgroundColor: ab.tile, alignItems: 'center', justifyContent: 'center' },
  lineText: { flex: 1, gap: 1 },
});
