import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useMemo, useState } from 'react';
import { ActionSheetIOS, Alert, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable, type PressableProps } from '@/components/pressable';
import { withTap } from '@/utils/haptics';
import { describe, LIKED, type Playlist } from './data';
import { Row, shuffleRows } from './row';
import { colors, doneAt, headAt, searchAt, SHEET, type } from './theme';
import type { SheetMotion } from './use-sheet';

type Props = {
  sheet: SheetMotion;
  lists: Playlist[];
  saved: string[];
  onToggle: (id: string) => void;
  onCreate: (name: string) => void;
  onCancel: () => void;
};

/** "Saved in": peeks up from the bottom, and becomes the whole list of playlists when pulled up. */
export function Sheet({ sheet, lists, saved, onToggle, onCreate, onCancel }: Props) {
  const { H, full, stage, y, p, top, ink, leaving, scroller, onScroll, pan, scroll, dragged, go, bottom } = sheet;
  const { progress: typing } = useReanimatedKeyboardAnimation();
  const [query, setQuery] = useState('');
  const [byName, setByName] = useState(false);
  const up = stage !== 'away';
  // The field is out of sight in the peek, so what was typed must not go on hiding playlists there.
  if (stage === 'peek' && query) setQuery('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hits = q ? lists.filter((l) => `${l.name} ${l.by ?? ''}`.toLowerCase().includes(q)) : lists;
    return byName ? [...hits].sort((a, b) => a.name.localeCompare(b.name)) : hits;
  }, [lists, query, byName]);

  /** A drag that starts on a button isn't a press. */
  const tap = useCallback((then: () => void) => () => (dragged.get() ? undefined : then()), [dragged]);

  const newPlaylist = () => {
    const name = `My playlist #${lists.length + 1}`;
    if (Platform.OS !== 'ios') return onCreate(name);
    Alert.prompt(
      'New playlist',
      'Give your playlist a name',
      [
        { text: 'Cancel', style: 'cancel', onPress: withTap() },
        { text: 'Create', onPress: withTap((text?: string) => onCreate(text?.trim() || name)) },
      ],
      'plain-text',
      name,
    );
  };
  const sort = () => {
    if (Platform.OS !== 'ios') return setByName((b) => !b);
    ActionSheetIOS.showActionSheetWithOptions(
      { title: 'Sort by', options: ['Recents', 'Alphabetical', 'Cancel'], cancelButtonIndex: 2, userInterfaceStyle: 'dark' },
      withTap((i: number) => (i < 2 ? setByName(i === 1) : undefined)),
    );
  };

  const place = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() }] }));
  // Lying just under the bottom edge the sheet would still show its shadow.
  const shadow = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (H - top.get()) / 36)) }));
  const head = useAnimatedStyle(() => ({ opacity: ink.get() * headAt(p.get()) }));
  const body = useAnimatedStyle(() => ({ opacity: ink.get(), transform: [{ translateY: SHEET.head * headAt(p.get()) }] }));
  // The search field opens from its middle and pushes the rows down. Only transforms, so nothing is laid out again.
  const slot = useAnimatedStyle(() => ({ transform: [{ translateY: -SHEET.searchHeight * (1 - searchAt(p.get())) }] }));
  const field = useAnimatedStyle(() => ({ transform: [{ translateY: (SHEET.searchHeight / 2) * (1 - searchAt(p.get())) }] }));
  const line = useAnimatedStyle(() => ({ opacity: 1 - searchAt(p.get()) * 4 }));
  const sink = useAnimatedStyle(() => ({ opacity: leaving.get() }));
  const foot = useAnimatedStyle(() => {
    // Behind the keyboard it would glow through the keys.
    const k = doneAt(p.get()) * (1 - leaving.get()) * (1 - typing.get());
    return { opacity: k, transform: [{ translateY: k > 0.001 ? 0 : 400 }] };
  });
  const outside = useAnimatedStyle(() => ({ height: Math.max(0, Math.min(H, top.get())) }));
  const indicator = useAnimatedProps(() => ({ showsVerticalScrollIndicator: y.get() <= full + 1 }));

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={up ? 'auto' : 'none'}
      accessibilityElementsHidden={!up}
      importantForAccessibility={up ? 'auto' : 'no-hide-descendants'}
      accessibilityViewIsModal={up}
      onAccessibilityEscape={() => go('away')}>
      <Animated.View style={[styles.outside, outside]}>
        <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={() => go('away')} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>

      <GestureDetector gesture={pan}>
        {/* Longer than the screen, so a hard flick up never shows what is behind it. */}
        <Animated.View style={[styles.place, { height: H + 240 }, place]}>
          <Animated.View pointerEvents="none" style={[styles.sheet, styles.shadow, shadow]} />
          <View style={styles.sheet} />
          <Pressable
            haptic={false}
            style={styles.grab}
            onPress={tap(() => go(stage === 'full' ? 'peek' : 'full'))}
            accessibilityRole="button"
            accessibilityLabel={stage === 'full' ? 'Show less' : 'Show all playlists'}>
            <View style={styles.handle} />
          </Pressable>

          <Animated.View style={[styles.head, head]} pointerEvents={stage === 'full' ? 'box-none' : 'none'} accessibilityElementsHidden={stage !== 'full'}>
            <Word label="Cancel" onPress={tap(onCancel)} />
            <Word label="Done" onPress={tap(() => go('away'))} />
          </Animated.View>

          <Animated.View style={[styles.body, body]} pointerEvents="box-none">
            <View style={styles.title} pointerEvents="box-none">
              <Text style={styles.titleText} accessibilityRole="header" pointerEvents="none">
                Saved in
              </Text>
              <Word label="New playlist" color={colors.green} onPress={tap(newPlaylist)} />
            </View>
            <GestureDetector gesture={scroll}>
              <Animated.ScrollView
                ref={scroller}
                animatedProps={indicator}
                onScroll={onScroll}
                scrollEventThrottle={1}
                indicatorStyle="white"
                contentInsetAdjustmentBehavior="never"
                automaticallyAdjustsScrollIndicatorInsets={false}
                automaticallyAdjustKeyboardInsets
                scrollIndicatorInsets={{ bottom: bottom + 24 }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                style={{ height: H - full - SHEET.list, flexGrow: 0 }}
                contentContainerStyle={{ height: SHEET.rows + SHEET.searchHeight - SHEET.list + shown.length * SHEET.row + bottom + 84, minHeight: H - full - SHEET.list }}>
                <View style={styles.liked}>
                  <Row id={LIKED} name="Liked Songs" downloaded on={saved.includes(LIKED)} onToggle={onToggle} />
                </View>
                <Animated.View style={[styles.line, line]} />
                <View style={styles.window} pointerEvents="box-none">
                  <Animated.View style={[styles.window2, slot]} pointerEvents="box-none">
                    <Animated.View style={[styles.search, field]} pointerEvents={stage === 'full' ? 'auto' : 'none'}>
                      <View style={styles.field}>
                        <Icon sf="magnifyingglass" ion="search" size={19.5} color={colors.white} weight="medium" />
                        <TextInput
                          value={query}
                          onChangeText={setQuery}
                          placeholder="Find playlist"
                          placeholderTextColor={colors.white}
                          selectionColor={colors.green}
                          keyboardAppearance="dark"
                          autoCorrect={false}
                          returnKeyType="search"
                          clearButtonMode="while-editing"
                          style={styles.input}
                          accessibilityLabel="Find playlist"
                        />
                      </View>
                      <Pressable onPress={sort} style={({ pressed }) => [styles.sort, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Sort">
                        <Text style={styles.sortText}>Sort</Text>
                      </Pressable>
                    </Animated.View>
                  </Animated.View>
                </View>
                <Animated.View style={[styles.rows, slot]}>
                  {shown.map((l) => {
                    const on = saved.includes(l.id);
                    return (
                      <Animated.View key={l.id} layout={shuffleRows}>
                        <Row id={l.id} name={l.name} note={describe(l, on)} cover={l.cover} downloaded={l.downloaded} on={on} onToggle={onToggle} />
                      </Animated.View>
                    );
                  })}
                  {shown.length ? null : <Text style={styles.none}>No playlists by that name</Text>}
                </Animated.View>
              </Animated.ScrollView>
            </GestureDetector>
          </Animated.View>

          <Animated.View pointerEvents="none" style={[styles.sink, { height: H }, sink]}>
            <LinearGradient colors={[colors.sheetClear, colors.sheet]} locations={[0.02, 0.85]} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </Animated.View>
      </GestureDetector>

      <Animated.View pointerEvents="box-none" style={[styles.foot, { height: 79 + bottom }, foot]}>
        <LinearGradient pointerEvents="none" colors={[colors.sheetClear, colors.sheet]} style={StyleSheet.absoluteFill} />
        <Pressable
          onPress={() => go('away')}
          disabled={stage !== 'full'}
          style={({ pressed }) => [styles.done, { bottom: bottom + 16 }, pressed && styles.donePressed]}
          accessible={stage === 'full'}
          accessibilityRole="button"
          accessibilityLabel="Done">
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Word({ label, color = colors.white, ...rest }: PressableProps & { label: string; color?: string }) {
  return (
    <Pressable {...rest} hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }} style={({ pressed }) => pressed && styles.pressed} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={[styles.word, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outside: { position: 'absolute', top: 0, left: 0, right: 0 },
  place: { position: 'absolute', top: 0, left: 0, right: 0 },
  sheet: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: SHEET.radius,
    borderTopRightRadius: SHEET.radius,
    borderCurve: 'continuous',
  },
  shadow: { boxShadow: '0 -4px 20px #000000' },
  grab: { position: 'absolute', top: 0, left: 0, right: 0, height: SHEET.list, alignItems: 'center' },
  handle: { marginTop: 9.5, width: 36, height: 4, borderRadius: 2, backgroundColor: colors.handle },
  head: { position: 'absolute', top: 26, left: SHEET.margin, right: SHEET.margin, height: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  word: { fontFamily: type.heavy, fontSize: 14, lineHeight: 18 },
  body: { position: 'absolute', top: 0, left: 0, right: 0 },
  title: { height: SHEET.list, paddingTop: 24, paddingHorizontal: SHEET.margin, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleText: { fontFamily: type.heavy, fontSize: 18.5, lineHeight: 24, color: colors.white },
  liked: { position: 'absolute', left: 0, right: 0, top: SHEET.liked - SHEET.list - (SHEET.row - SHEET.cover) / 2 },
  line: { position: 'absolute', left: 0, right: 0, top: SHEET.search - SHEET.list - 0.5, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  window: { position: 'absolute', left: 0, right: 0, top: SHEET.search - SHEET.list, height: SHEET.searchHeight, overflow: 'hidden' },
  window2: { height: SHEET.searchHeight, overflow: 'hidden' },
  search: { height: SHEET.searchHeight, paddingHorizontal: SHEET.margin, flexDirection: 'row', gap: 8 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 8, gap: 7, borderRadius: 4, backgroundColor: colors.field },
  input: { flex: 1, height: SHEET.searchHeight, padding: 0, fontFamily: type.heavy, fontSize: 13.5, color: colors.white },
  sort: { width: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 4, backgroundColor: colors.field },
  sortText: { fontFamily: type.heavy, fontSize: 13.5, color: colors.white },
  rows: { position: 'absolute', left: 0, right: 0, top: SHEET.rows + SHEET.searchHeight - SHEET.list - (SHEET.row - SHEET.cover) / 2 },
  none: { marginTop: 28, textAlign: 'center', fontFamily: type.regular, fontSize: 14, color: colors.soft },
  sink: { position: 'absolute', top: 0, left: 0, right: 0 },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  done: { position: 'absolute', width: 104, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  donePressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  doneText: { fontFamily: type.heavy, fontSize: 16, color: '#000000' },
  pressed: { opacity: 0.6 },
});
