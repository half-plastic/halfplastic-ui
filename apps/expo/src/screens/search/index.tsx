import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useDeferredValue, useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, ScrollView, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import type { Demo } from '@/data/demos';
import { demosIn, type FilterGroup } from '@/data/filters';
import { searchDemos } from '@/data/search';
import { MAX_FONT_SCALE, SIDE, useHomeLayout } from '@/screens/home/layout';
import { colors, fonts } from '@/theme';
import { NothingFound } from './nothing-found';
import { RESULT_HEIGHT, ResultRow } from './result-row';
import { SearchField } from './search-field';
import { WaysIn } from './ways-in';

const COUNT_HEIGHT = 34;
const NO_SEARCH = { text: '', group: null };

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/');
};

export function Search() {
  const { top, barBottom, end } = useHomeLayout(false);
  const field = useRef<TextInputInstance>(null);
  const list = useRef<FlatList<Demo>>(null);
  // A tapped group puts its name in the field and shows exactly what is in it;
  // from the first change to the text on, it is a search like any other.
  const [search, setSearch] = useState<{ text: string; group: string | null }>(NO_SEARCH);
  // Typing never waits for the results.
  const settled = useDeferredValue(search);
  const shown = settled.text.trim();
  const results = settled.group ? demosIn(settled.group) : searchDemos(shown);

  // Every new search starts at its best match.
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [settled]);

  // A demo or a sheet on top gets the whole screen, and so does this one afterwards.
  useFocusEffect(useCallback(() => () => Keyboard.dismiss(), []));

  const pick = ({ id, label }: FilterGroup) => {
    Keyboard.dismiss();
    setSearch({ text: label, group: id });
  };
  const clear = () => {
    setSearch(NO_SEARCH);
    field.current?.focus();
  };

  const room = { paddingTop: top + 12, paddingBottom: end + 8 };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {shown && results.length ? (
        <FlatList
          ref={list}
          data={results}
          keyExtractor={(demo) => demo.slug}
          renderItem={({ item }) => <ResultRow demo={item} />}
          getItemLayout={(_, i) => ({ length: RESULT_HEIGHT, offset: top + 12 + COUNT_HEIGHT + RESULT_HEIGHT * i, index: i })}
          ListHeaderComponent={
            <Text style={styles.count} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {results.length} {results.length === 1 ? 'animation' : 'animations'}
            </Text>
          }
          initialNumToRender={6}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={room}
        />
      ) : (
        <ScrollView
          key={shown ? 'nothing' : 'ways in'}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={room}>
          {shown ? <NothingFound query={shown} onPick={pick} /> : <WaysIn onPick={pick} />}
        </ScrollView>
      )}

      <LinearGradient
        pointerEvents="none"
        colors={[colors.background, colors.background, 'rgba(22,22,22,0)']}
        locations={[0, top / (top + 14), 1]}
        style={[styles.edge, { height: top + 14 }]}
      />

      <SearchField
        ref={field}
        value={search.text}
        // A tapped group's name coming back from the field is not a change.
        onChange={(text) => setSearch((now) => (now.text === text ? now : { text, group: null }))}
        onClear={clear}
        onClose={close}
        bottom={barBottom}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  count: {
    height: COUNT_HEIGHT,
    paddingHorizontal: SIDE,
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  edge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
