import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion, useReducedMotion } from 'react-native-reanimated';

import { AppIcon } from '@/components/app-icon';
import { Pressable } from '@/components/pressable';
import { demos } from '@/data/demos';
import { demosIn, filterKinds, type FilterGroup, type FilterKind } from '@/data/filters';
import { colors, fonts, spacing } from '@/theme';
import { count as countUse } from '@/utils/usage';
import { CHIPS_HEIGHT, KINDS_HEIGHT, MAX_FONT_SCALE, SIDE } from './layout';

const CHIP_GAP = 8;
/** One kind's chips fade into the next's, which is all reduced motion asks for too. */
const ENTER = FadeIn.duration(200).reduceMotion(ReduceMotion.Never);
const EXIT = FadeOut.duration(140).reduceMotion(ReduceMotion.Never);

type FiltersProps = {
  /** The chosen group; none of them is all of the animations. */
  selected: string | null;
  onSelect: (id: string | null) => void;
};

/** What to narrow the gallery down by, and under it that kind's groups. */
export function Filters({ selected, onSelect }: FiltersProps) {
  const [kind, setKind] = useState(filterKinds[0]);

  return (
    <>
      <View style={styles.kinds} accessibilityRole="tablist">
        {filterKinds.map((k) => {
          const on = k.id === kind.id;
          return (
            <Pressable
              key={k.id}
              onPress={() => {
                if (on) return;
                setKind(k);
                // The chosen chip goes out of sight with its row.
                onSelect(null);
              }}
              hitSlop={{ top: 44 - KINDS_HEIGHT }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Filter by ${k.label.toLowerCase()}`}
              style={styles.kind}>
              <Text style={[styles.kindLabel, on && styles.kindLabelOn]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                {k.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.rows}>
        {/* A row of its own for each kind, so it starts at its beginning. */}
        <Chips key={kind.id} kind={kind.id} groups={kind.groups} selected={selected} onSelect={onSelect} />
      </View>
    </>
  );
}

type ChipsProps = FiltersProps & { kind: FilterKind; groups: readonly FilterGroup[] };

/** One row, edge to edge. Tapping the chosen one goes back to all of them. */
function Chips({ kind, groups, selected, onSelect }: ChipsProps) {
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const row = useRef<ScrollViewInstance>(null);
  const places = useRef(new Map<string | null, { x: number; width: number }>());

  const choose = (id: string | null) => {
    const next = id === selected ? null : id;
    if (next === selected) return;
    onSelect(next);
    const group = groups.find((g) => g.id === next);
    if (group) countUse('filter used', { kind, filter: group.label });
    // In the middle, so that the ones on either side show there is more.
    const place = places.current.get(next);
    if (place) {
      row.current?.scrollTo({ x: Math.max(0, place.x + place.width / 2 - width / 2), animated: !reducedMotion });
    }
  };

  const chip = (id: string | null, label: string, count: number, icon?: FilterGroup['icon']) => {
    const on = id === selected;
    return (
      <Pressable
        key={id ?? 'all'}
        onPress={() => choose(id)}
        onLayout={(e) => places.current.set(id, e.nativeEvent.layout)}
        // No dead gaps between them.
        hitSlop={{ top: 2, bottom: 6, left: CHIP_GAP / 2, right: CHIP_GAP / 2 }}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${label}, ${count} ${count === 1 ? 'animation' : 'animations'}`}>
        <Animated.View
          style={[
            styles.chip,
            icon && styles.chipWithIcon,
            {
              backgroundColor: on ? colors.accent : colors.surface,
              transitionProperty: 'backgroundColor',
              transitionDuration: 150,
            },
          ]}>
          {icon ? <AppIcon icon={icon} size={24} /> : null}
          <Text style={[styles.label, on && styles.labelOn]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {label}
          </Text>
          {/* Most apps have one, which needs no number. */}
          {count > 1 ? (
            <Text style={[styles.count, on && styles.countOn]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {count}
            </Text>
          ) : null}
        </Animated.View>
      </Pressable>
    );
  };

  return (
    <Animated.View entering={ENTER} exiting={EXIT} style={StyleSheet.absoluteFill}>
      <ScrollView
        ref={row}
        horizontal
        showsHorizontalScrollIndicator={false}
        // Leaves a tap on the status bar to the list.
        scrollsToTop={false}
        style={styles.row}
        contentContainerStyle={styles.content}>
        {chip(null, 'All', demos.length)}
        {groups.map((g) => chip(g.id, g.label, demosIn(g.id).length, g.icon))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  kinds: {
    height: KINDS_HEIGHT,
    flexDirection: 'row',
    paddingHorizontal: SIDE - spacing.sm,
  },
  kind: {
    height: KINDS_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  kindLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  kindLabelOn: {
    color: colors.text,
  },
  rows: {
    height: CHIPS_HEIGHT,
  },
  row: {
    height: CHIPS_HEIGHT,
    flexGrow: 0,
  },
  content: {
    // Close under the switch they belong to; the rest of the height keeps them off the cards.
    alignItems: 'flex-start',
    paddingTop: 1,
    gap: CHIP_GAP,
    paddingHorizontal: SIDE,
  },
  chip: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderCurve: 'continuous',
  },
  chipWithIcon: {
    gap: 7,
    paddingLeft: 7,
  },
  label: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
  labelOn: {
    color: colors.onAccent,
  },
  count: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  countOn: {
    color: colors.onAccent,
    opacity: 0.7,
  },
});
