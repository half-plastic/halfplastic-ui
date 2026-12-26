import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { radius, spacing } from '@/theme';
import { CARD_GAP, CARD_TITLE_ROW, SIDE, TILE, tileSizes, useHomeLayout, type HomeLayout } from './layout';
import { rowsOf, type Contents, type Reveal } from './use-contents';

/** A shade above the page. */
const SHAPE = '#272727';
/** Slow and shallow: it should look alive, not loading. */
const PULSE = { '0%': { opacity: 1 }, '50%': { opacity: 0.6 }, '100%': { opacity: 1 } };

type SkeletonProps = { contents: Contents; reveal: Reveal; scrollY: SharedValue<number> };

/** The shapes of the cards on their way, each exactly where its card will be. Lies under the list. */
export function Skeleton({ contents, reveal, scrollY }: SkeletonProps) {
  const layout = useHomeLayout(contents.large);
  const { from, to, at } = contents;
  const { landed } = reveal;
  // Until the list has caught up it stands where the list will be; from then on they scroll together.
  const place = useAnimatedStyle(() => ({ transform: [{ translateY: landed.get() ? -scrollY.get() : -at }] }));

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, place]}>
      <Animated.View
        style={{ animationName: PULSE, animationDuration: 1600, animationIterationCount: 'infinite' }}>
        {rowsOf(contents)
          .slice(from, to)
          .map((demos, i) => (
            <Row
              key={i}
              count={demos.length}
              top={layout.start + (from + i) * layout.row.height}
              layout={layout}
              list={reveal.list}
              own={reveal.rows[i]}
            />
          ))}
      </Animated.View>
    </Animated.View>
  );
}

type RowProps = {
  count: number;
  top: number;
  layout: HomeLayout;
  list: SharedValue<number>;
  own: SharedValue<number>;
};

function Row({ count, top, layout, list, own }: RowProps) {
  const { columns, itemWidth } = layout.row;
  // Whatever the cards above it don't show yet.
  const rest = useAnimatedStyle(() => ({ opacity: 1 - list.get() * own.get() }));

  return (
    <Animated.View style={[styles.row, { top }, rest]}>
      {Array.from({ length: count }, (_, i) =>
        columns === 1 ? <Card key={i} width={itemWidth} /> : <Tile key={i} width={itemWidth} fontScale={layout.fontScale} />,
      )}
    </Animated.View>
  );
}

function Tile({ width, fontScale }: { width: number; fontScale: number }) {
  const { stage, app, line } = tileSizes(width, fontScale);
  return (
    <View style={{ width }}>
      <View style={[styles.shape, { height: stage, borderRadius: TILE.radius }]} />
      <View style={styles.tileRow}>
        <View style={[styles.shape, { width: TILE.icon, height: TILE.icon, borderRadius: TILE.icon * 0.31 }]} />
        <View style={styles.tileLines}>
          <View style={{ height: app, justifyContent: 'center' }}>
            <View style={[styles.shape, styles.line, { width: '40%' }]} />
          </View>
          <View style={{ height: line, justifyContent: 'center' }}>
            <View style={[styles.shape, styles.line, { width: '80%' }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

function Card({ width }: { width: number }) {
  return (
    <View style={{ width }}>
      <View style={styles.cardRow}>
        <View style={[styles.shape, { width: 46, height: 46, borderRadius: 46 * 0.31 }]} />
        <View style={styles.cardLines}>
          <View style={[styles.shape, styles.line, { width: '24%' }]} />
          <View style={[styles.shape, styles.line, { width: '52%' }]} />
        </View>
      </View>
      <View style={[styles.shape, { height: width, borderRadius: radius.card }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shape: {
    backgroundColor: SHAPE,
    borderCurve: 'continuous',
  },
  line: {
    height: 10,
    borderRadius: 5,
  },
  tileRow: {
    marginTop: TILE.top,
    paddingLeft: TILE.inset,
    flexDirection: 'row',
    gap: TILE.gap,
  },
  tileLines: {
    flex: 1,
  },
  cardRow: {
    height: CARD_TITLE_ROW,
    marginBottom: CARD_GAP,
    paddingLeft: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md + 2,
  },
  cardLines: {
    flex: 1,
    gap: 12,
  },
});
