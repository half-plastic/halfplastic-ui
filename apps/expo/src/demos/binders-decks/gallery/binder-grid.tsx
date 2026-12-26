import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useImperativeHandle, useState, type Ref } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import type { Binder, Card, Ink } from '../data';
import { GlassButton, GlassSurface } from '../glass';
import { InkGem } from '../ink';
import { bd, CARD_ASPECT } from '../theme';
import { PAD } from './collections';
import { CLOSE, OPEN } from './motion';
import { TAB_BAR_HEIGHT } from './tab-bar';
import { BinderThumb, pocketRects, type Rect } from './thumbs';

const GAP = 9;
const ROW_GAP = 7;
const TILE_RADIUS = 10;
const HEADER = 111;
const INKS: Ink[] = ['Amber', 'Amethyst', 'Emerald', 'Ruby', 'Sapphire', 'Steel'];

export type BinderGridHandle = {
  /** Where a card's tile is on screen, scrolling it into view first if it isn't. */
  tileRect: (index: number) => Rect;
};

/**
 * How the grid sits on the binder page before it opens: the first tile's
 * centre, the size of a tile relative to its real size, and the distance
 * between neighbouring pockets. Null when there is no page to come out of.
 */
type Nest = { x: number; y: number; scale: number; dx: number; dy: number };

type TileProps = {
  card: Card;
  index: number;
  rect: Rect;
  nest: Nest | null;
  progress: SharedValue<number>;
  /** 1 while the grid should grow out of the page, 0 when it should only fade. */
  flying: SharedValue<number>;
  /** Index of the card that is up on the card screen right now; its tile is left empty. */
  lifted: SharedValue<number>;
  onPress: () => void;
};

function Tile({ card, index, rect, nest, progress, flying, lifted, onPress }: TileProps) {
  const col = index % 2;
  const row = Math.floor(index / 2);

  const style = useAnimatedStyle(() => {
    const p = progress.get();
    if (nest && flying.get() === 1) {
      // Every tile starts where it would be if the grid carried on at the
      // page's scale: the first four in their pockets, the rest in rows
      // below them, unseen until the grid has grown a little.
      const dx = nest.x + col * nest.dx - (rect.x + rect.width / 2);
      const dy = nest.y + row * nest.dy - (rect.y + rect.height / 2);
      return {
        opacity: index < 4 ? 1 : interpolate(p, [0.12, 0.6], [0, 1], 'clamp'),
        transform: [
          { translateX: dx * (1 - p) },
          { translateY: dy * (1 - p) },
          { scale: interpolate(p, [0, 1], [nest.scale, 1]) },
        ],
      };
    }
    return {
      opacity: interpolate(p, [0.1, 0.7], [0, 1], 'clamp'),
      transform: [{ translateX: 0 }, { translateY: interpolate(p, [0, 1], [24, 0]) }, { scale: interpolate(p, [0, 1], [0.94, 1]) }],
    };
  });

  const art = useAnimatedStyle(() => ({ opacity: lifted.get() === index ? 0 : 1 }));

  return (
    <Animated.View style={[styles.tile, { left: rect.x, top: rect.y, width: rect.width, height: rect.height }, style]}>
      <Pressable style={styles.fill} onPress={onPress} accessibilityRole="button" accessibilityLabel={card.name}>
        <Animated.View style={[styles.fill, art]}>
          <Image source={card.image} style={styles.fill} contentFit="cover" transition={0} recyclingKey={card.id} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

type Props = {
  binder: Binder;
  /** The binder page it opens out of, in window coordinates. Null: just fade in. */
  from: Rect | null;
  onClosed: () => void;
  onOpenCard: (index: number, from: Rect) => void;
  /** Index of the card that is up on the card screen, or -1. */
  lifted: SharedValue<number>;
  ref?: Ref<BinderGridHandle>;
};

/**
 * A binder, opened. The grid starts out shrunk onto the binder's page, its
 * first four tiles lying exactly in the four pockets, and grows from there;
 * the page comes along underneath and fades away as it does.
 */
export function BinderGrid({ binder, from, onClosed, onOpenCard, lifted, ref }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [shown, setShown] = useState(true);
  // The glass comes in once the page behind has gone dark. Any sooner and its
  // empty pills sit over the Collections title for a few frames.
  const [glass, setGlass] = useState(false);
  const progress = useSharedValue(0);
  const flying = useSharedValue(from ? 1 : 0);
  const scrollY = useSharedValue(0);
  const scroll = useAnimatedRef<Animated.ScrollView>();

  const tileW = (width - 2 * PAD - GAP) / 2;
  const tileH = tileW * CARD_ASPECT;
  const top = insets.top + HEADER;
  const rows = Math.ceil(binder.cards.length / 2);
  const contentH = rows * (tileH + ROW_GAP);
  const bottomPad = TAB_BAR_HEIGHT + 56;
  const maxScroll = Math.max(0, top + contentH + bottomPad - height);

  /** A tile's place in the list (not counting scroll). */
  const slot = (i: number): Rect => ({
    x: PAD + (i % 2) * (tileW + GAP),
    y: Math.floor(i / 2) * (tileH + ROW_GAP),
    width: tileW,
    height: tileH,
  });
  // Pockets, in the scrolling content's coordinates.
  const pockets = from ? pocketRects(from.width).map((r) => ({ ...r, x: r.x + from.x, y: r.y + from.y - top })) : null;
  const nest: Nest | null = pockets
    ? {
        x: pockets[0].x + pockets[0].width / 2,
        y: pockets[0].y + pockets[0].height / 2,
        scale: pockets[0].width / tileW,
        dx: pockets[1].x - pockets[0].x,
        dy: pockets[2].y - pockets[0].y,
      }
    : null;

  useEffect(() => {
    progress.set(withSpring(1, OPEN));
    const t = setTimeout(() => setGlass(true), 130);
    return () => clearTimeout(t);
  }, [progress]);

  const close = () => {
    setShown(false);
    setGlass(false);
    // Scrolled away from the top, the pockets no longer line up: fade instead.
    if (scrollY.get() > 8) flying.set(0);
    progress.set(
      withSpring(0, CLOSE, (done) => {
        if (done) scheduleOnRN(onClosed);
      }),
    );
  };

  const onScreen = (i: number, offset: number): Rect => {
    const r = slot(i);
    return { ...r, y: top + r.y - offset };
  };

  useImperativeHandle(ref, () => ({
    tileRect: (i) => {
      let offset = scrollY.get();
      const r = onScreen(i, offset);
      const lowest = height - TAB_BAR_HEIGHT - 40;
      if (r.y < top || r.y + r.height > lowest) {
        offset = Math.min(maxScroll, Math.max(0, slot(i).y - (height - top - tileH) / 2 + 40));
        scroll.current?.scrollTo({ y: offset, animated: false });
      }
      return onScreen(i, offset);
    },
  }));

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  // The page behind goes dark early, so the two headers never share the screen.
  const backdrop = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.32], [0, 1], 'clamp'),
  }));
  const chrome = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.3, 0.8], [0, 1], 'clamp'),
  }));
  // The binder page, growing in step with the tiles so its pockets stay under them.
  const first = slot(0);
  const page = useAnimatedStyle(() => {
    if (!nest || !pockets || !from) return { opacity: 0 };
    const p = progress.get();
    const g = interpolate(p, [0, 1], [1, 1 / nest.scale]);
    const cx = interpolate(p, [0, 1], [nest.x, first.x + first.width / 2]);
    const cy = interpolate(p, [0, 1], [nest.y, first.y + first.height / 2]);
    const left = from.x;
    const pageTop = from.y - top;
    return {
      opacity: flying.get() === 1 ? interpolate(p, [0.05, 0.5], [1, 0], 'clamp') : 0,
      transform: [
        { translateX: cx - (nest.x - left) * g - left },
        { translateY: cy - (nest.y - pageTop) * g - pageTop },
        { scale: g },
      ],
    };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={shown ? 'auto' : 'none'}>
      <Animated.View style={[styles.backdrop, backdrop]} />

      <Animated.ScrollView
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: top, paddingBottom: bottomPad }}>
        <View style={{ height: contentH }}>
          {from ? (
            <Animated.View pointerEvents="none" style={[styles.page, { left: from.x, top: from.y - top }, page]}>
              <BinderThumb cards={binder.cards} width={from.width} emptied />
            </Animated.View>
          ) : null}
          {binder.cards.map((card, i) => (
            <Tile
              key={card.id}
              card={card}
              index={i}
              rect={slot(i)}
              nest={nest}
              progress={progress}
              flying={flying}
              lifted={lifted}
              onPress={() => onOpenCard(i, onScreen(i, scrollY.get()))}
            />
          ))}
        </View>
      </Animated.ScrollView>

      <Animated.View pointerEvents="none" style={[styles.headerFade, { height: top + 14 }, chrome]}>
        <LinearGradient colors={[bd.page, 'rgba(16,16,17,0.9)', 'rgba(16,16,17,0)']} locations={[0, 0.7, 1]} style={styles.fill} />
      </Animated.View>

      <View style={[styles.header, { top: insets.top }]} pointerEvents="box-none">
        <GlassButton label="Back" onPress={close} size={44} shown={glass}>
          <Icon sf="chevron.left" ion="chevron-back" size={18} color="#FFFFFF" weight="semibold" />
        </GlassButton>
        <Animated.Text style={[styles.title, chrome]} numberOfLines={1}>
          {binder.name}
        </Animated.Text>
        <GlassButton label="Add cards" size={44} shown={glass}>
          <Icon sf="plus" ion="add" size={20} color="#FFFFFF" />
        </GlassButton>
      </View>

      <View style={[styles.chips, { top: insets.top + 55 }]} pointerEvents="box-none">
        <GlassSurface shown={glass} interactive style={styles.chip}>
          <Pressable style={styles.chipRow} accessibilityRole="button" accessibilityLabel="Filter by ink">
            {INKS.map((ink, i) => (
              <View key={ink} style={i ? styles.overlap : null}>
                <InkGem ink={ink} size={19} />
              </View>
            ))}
          </Pressable>
        </GlassSurface>
        <GlassSurface shown={glass} interactive style={styles.chip}>
          <Pressable style={styles.chipRow} accessibilityRole="button" accessibilityLabel="Show all">
            <Icon sf="square.grid.2x2.fill" ion="grid" size={17} color="#FFFFFF" />
            <Text style={styles.chipText}>All</Text>
          </Pressable>
        </GlassSurface>
        <GlassSurface shown={glass} interactive style={styles.chip}>
          <Pressable style={styles.chipRow} accessibilityRole="button" accessibilityLabel="Sort by name">
            <Icon sf="arrow.up" ion="arrow-up" size={16} color="#FFFFFF" weight="medium" />
            <Text style={styles.chipText}>Name</Text>
          </Pressable>
        </GlassSurface>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: bd.page,
  },
  page: {
    position: 'absolute',
    transformOrigin: 'left top',
  },
  tile: {
    position: 'absolute',
    borderRadius: TILE_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1B1B1E',
  },
  headerFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  header: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  chips: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    flexDirection: 'row',
    gap: GAP,
  },
  chip: {
    flex: 1,
    height: 42,
    borderRadius: 21,
  },
  chipRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chipText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 16,
    fontWeight: '500',
  },
  overlap: {
    marginLeft: -12,
  },
});

export const GRID_TILE_RADIUS = TILE_RADIUS;
