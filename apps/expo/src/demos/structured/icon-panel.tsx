import { BottomSheet, RNHostView } from '@expo/ui';
import { useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { GesturePressable as Pressable } from '@/components/pressable';
import { GlyphIcon, T } from './bits';
import { glyphs, RECENT, SHELVES, type GlyphName } from './data';
import { Glass, HAS_GLASS } from './glass';
import { sheetModifiers } from './sheet-modifiers';
import { PALETTE, st } from './theme';

/**
 * A sheet that isn't full height floats: the system lays it out as wide as the
 * screen, then draws it a little smaller. Sizes in here are before that.
 */
const DRAWN = 0.96;
const k = (points: number) => points / DRAWN;
const HEIGHT = 437.4;

type Props = {
  open: boolean;
  onClose: () => void;
  color: string;
  glyph: GlyphName;
  onColor: (color: string) => void;
  onGlyph: (glyph: GlyphName) => void;
};

/** The system's own sheet, whose glass picks up the button it comes to lie over. */
export function IconPanel({ open, onClose, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  // The system adds the safe area at the bottom to the height it is asked for.
  const tall = Math.round(k(HEIGHT) - insets.bottom);
  return (
    <BottomSheet
      isPresented={open}
      onDismiss={onClose}
      showDragIndicator={false}
      snapPoints={[{ height: tall }]}
      contentPadding={0}
      modifiers={sheetModifiers}
      containerColor={HAS_GLASS ? undefined : '#F2F2F4'}>
      <RNHostView>
        <GestureHandlerRootView style={styles.fill}>
          <Panel height={Math.round(k(HEIGHT))} onClose={onClose} {...rest} />
        </GestureHandlerRootView>
      </RNHostView>
    </BottomSheet>
  );
}

function Panel({ height, onClose, color, glyph, onColor, onGlyph }: Omit<Props, 'open'> & { height: number }) {
  const { width } = useWindowDimensions();
  const [shelf, setShelf] = useState(0);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<GlyphName | null>(null);
  const words = query.trim().toLowerCase();
  const found = words ? SHELVES.flatMap((s) => s.icons).filter((i) => i.words.includes(words)) : null;
  // The shelf picked below comes first.
  const shelves = [SHELVES[shelf], ...SHELVES.filter((_, i) => i !== shelf)];
  const pick = (name: GlyphName) => {
    setPicked(name);
    onGlyph(name);
  };

  return (
    <View style={{ width, height }}>
      <T size={22} weight="bold" style={styles.title}>
        Color & Icon
      </T>
      <Pressable style={[styles.round, { right: k(72.4) }]} accessibilityRole="button" accessibilityLabel="More">
        <Glass style={styles.roundGlass} interactive>
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={23} color="#000000" weight="bold" />
        </Glass>
      </Pressable>
      <Pressable onPress={onClose} style={[styles.round, { right: k(15) }]} accessibilityRole="button" accessibilityLabel="Close">
        <Glass style={styles.roundGlass} interactive>
          <Icon sf="xmark" ion="close" size={21} color="#000000" weight="medium" />
        </Glass>
      </Pressable>

      <Glass style={styles.colors}>
        {PALETTE.map((c) => {
          const on = c.value === color;
          return (
            <Pressable key={c.value} onPress={() => onColor(c.value)} hitSlop={6} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={c.name}>
              <View style={styles.swatch}>
                <Animated.View style={[styles.halo, { opacity: on ? 1 : 0 }, SOFT]} />
                <Animated.View style={[styles.paint, { backgroundColor: c.value, transform: [{ scale: on ? 0.79 : 1 }] }, SOFT]} />
              </View>
            </Pressable>
          );
        })}
      </Glass>

      <ScrollView style={styles.fill} contentContainerStyle={{ paddingBottom: k(130) }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        {found ? (
          <>
            <Shelf name={found.length ? 'Results' : 'No icons found'} glyph="list" />
            <Icons names={found.map((i) => i.name)} picked={picked ?? glyph} onPick={pick} />
          </>
        ) : (
          <>
            <Shelf name="Recently Used" />
            <Icons names={RECENT} picked={picked ?? glyph} onPick={pick} />
            <T size={15.6} color={st.label} line={k(19.2)} style={styles.note}>
              {'Choose from over 500 icons by upgrading to\nStructured Pro.'}
            </T>
            <Pressable style={styles.unlock} accessibilityRole="button" accessibilityLabel="Unlock with Pro">
              <T size={17} weight="medium" color={st.accent}>
                Unlock with Pro
              </T>
              <Icon sf="star.fill" ion="star" size={15} color={st.accent} />
            </Pressable>
            {shelves.map((s) => (
              <View key={s.name}>
                <Shelf name={s.name} glyph={s.glyph} />
                <Icons names={s.icons.map((i) => i.name)} picked={picked ?? glyph} onPick={pick} />
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <Glass style={[styles.shelves, { width: width - k(54) }]}>
        {SHELVES.map((s, i) => (
          <Pressable key={s.name} onPress={() => setShelf(i)} style={[styles.shelfButton, i === shelf && styles.shelfOn]} accessibilityRole="button" accessibilityState={{ selected: i === shelf }} accessibilityLabel={s.name}>
            <GlyphIcon name={s.glyph} size={26} color={i === shelf ? '#FFFFFF' : '#000000'} weight="medium" />
          </Pressable>
        ))}
      </Glass>
      <Glass style={[styles.search, { width: width - k(54) }]}>
        <Icon sf="magnifyingglass" ion="search" size={18} color="#000000" weight="medium" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          placeholderTextColor="#8A7A7C"
          keyboardAppearance="light"
          selectionColor={st.accent}
          autoCorrect={false}
          allowFontScaling={false}
          style={styles.input}
        />
      </Glass>
    </View>
  );
}

/** A shelf's name on its own piece of glass. */
function Shelf({ name, glyph }: { name: string; glyph?: GlyphName }) {
  return (
    <Glass style={styles.shelf}>
      <Icon {...(glyph ? glyphs[glyph] : { sf: 'clock', ion: 'time-outline' })} size={18} color="#000000" weight="medium" />
      <T size={17} weight="semibold">
        {name}
      </T>
    </Glass>
  );
}

function Icons({ names, picked, onPick }: { names: GlyphName[]; picked: GlyphName; onPick: (name: GlyphName) => void }) {
  return (
    <View style={styles.icons}>
      {names.map((name) => {
        const on = name === picked;
        return (
          <Pressable key={name} onPress={() => onPick(name)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={name}>
            <Animated.View style={[styles.icon, { backgroundColor: on ? st.accent : '#F1F1F6' }, { transitionProperty: 'backgroundColor', transitionDuration: 220 }]}>
              <GlyphIcon name={name} size={27} color={on ? '#FFFFFF' : '#000000'} weight="medium" />
            </Animated.View>
          </Pressable>
        );
      })}
    </View>
  );
}

const SOFT = { transitionProperty: ['opacity', 'transform'] as ('opacity' | 'transform')[], transitionDuration: 260 };
const SWATCH = k(34.4);

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { position: 'absolute', left: k(23.2), top: k(35) - 14, lineHeight: 28 },
  round: { position: 'absolute', top: k(15.2) },
  roundGlass: { width: k(43), height: k(43), borderRadius: k(21.5), alignItems: 'center', justifyContent: 'center' },
  colors: {
    marginTop: k(70.6),
    marginLeft: k(15.2),
    marginRight: k(15),
    height: k(50),
    borderRadius: k(25),
    paddingLeft: k(8),
    paddingRight: k(13.6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swatch: { width: SWATCH, height: SWATCH },
  halo: { ...StyleSheet.absoluteFill, borderRadius: SWATCH / 2, borderWidth: k(2), borderColor: '#EE9A97' },
  paint: { width: SWATCH, height: SWATCH, borderRadius: SWATCH / 2, boxShadow: '0 1px 5px rgba(0,0,0,0.1)' },
  shelf: { alignSelf: 'flex-start', marginTop: k(15.2), marginLeft: k(15.2), height: k(39), borderRadius: k(19.5), paddingHorizontal: k(12.6), flexDirection: 'row', alignItems: 'center', gap: k(8.4) },
  icons: { marginTop: k(15.2), marginLeft: k(19.8), flexDirection: 'row', flexWrap: 'wrap', columnGap: k(23.8), rowGap: k(14) },
  icon: { width: k(48), height: k(48), borderRadius: k(24), alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 7px rgba(0,0,0,0.13)' },
  note: { marginTop: k(37), textAlign: 'center', letterSpacing: 0.1 },
  unlock: { alignSelf: 'center', marginTop: k(18), height: k(46), borderRadius: k(23), paddingHorizontal: k(20), borderWidth: 1, borderColor: st.accent, flexDirection: 'row', alignItems: 'center', gap: 9 },
  shelves: { position: 'absolute', left: k(27), top: k(310.6), height: k(43.6), borderRadius: k(21.8), paddingHorizontal: k(3.8), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shelfButton: { width: k(48), height: k(36), borderRadius: k(18), alignItems: 'center', justifyContent: 'center' },
  shelfOn: { backgroundColor: st.accent },
  search: { position: 'absolute', left: k(27), top: k(364.6), height: k(45.6), borderRadius: k(22.8), paddingLeft: k(13), flexDirection: 'row', alignItems: 'center', gap: k(9.6) },
  input: { flex: 1, height: k(45.6), fontSize: 17, color: '#000000', padding: 0 },
});
