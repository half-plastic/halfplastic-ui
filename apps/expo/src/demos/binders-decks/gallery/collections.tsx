import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type ViewInstance } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { ALL_CARDS, BINDERS, binderValue, COLLECTION, DECKS, money, type Binder } from '../data';
import { GlassButton, GlassSurface } from '../glass';
import { bd, RARITY_DOT } from '../theme';
import { CardBoxes } from './box';
import { CLOSE, OPEN } from './motion';
import { TAB_BAR_HEIGHT } from './tab-bar';
import { BinderThumb, CardCount, DeckThumb, InkRow, type Rect } from './thumbs';

export const PAD = 13;
const HEADER = 66;
const ALL_CARDS_H = 175;
/** Where the boxes sit on the All Cards card, from its top-left. */
const BOX_AT = { x: 110, y: 94 };
const BINDER_W = 150;
const ROW_H = 40;
const PINNED = 'pinned';

function Diamond({ color, size = 15 }: { color: string; size?: number }) {
  return <View style={{ width: size * 0.74, height: size * 0.74, backgroundColor: color, borderRadius: 2, transform: [{ rotate: '45deg' }] }} />;
}

function Pin() {
  return <Icon sf="pin.fill" ion="pin" size={12} color="#E8A33A" />;
}

type BinderCellProps = {
  binder: Binder;
  /** Which of the page's cells this is: a pinned binder is on it twice. */
  slot: string;
  emptied: boolean;
  onPress: (binder: Binder, view: ViewInstance | null, slot: string) => void;
};

function BinderCell({ binder, slot, emptied, onPress }: BinderCellProps) {
  const thumb = useRef<ViewInstance>(null);
  return (
    <Pressable style={styles.cell} onPress={() => onPress(binder, thumb.current, slot)} accessibilityRole="button" accessibilityLabel={binder.name}>
      <View ref={thumb} collapsable={false}>
        <BinderThumb cards={binder.cards} width={BINDER_W} emptied={emptied} />
      </View>
      <View style={styles.nameRow}>
        {binder.pinned ? <Pin /> : null}
        <Text style={styles.name} numberOfLines={1}>
          {binder.name}
        </Text>
      </View>
      <Text style={styles.value}>{money(binderValue(binder))}</Text>
      <CardCount text={binder.count} color={bd.label} />
    </Pressable>
  );
}

type Props = {
  onOpenBinder: (binder: Binder, from: Rect | null, slot: string) => void;
  /** The cell whose cards are out on the grid right now. */
  emptied: string | null;
  /** 0 → 1 while the box is open, for whoever else needs to dim. */
  boxOpen: SharedValue<number>;
};

/** The collection: a box of everything, what's pinned, and the binders. */
export function Collections({ onOpenBinder, emptied, boxOpen }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const scrollY = useSharedValue(0);
  const contentTop = insets.top + HEADER;
  const pinnedDeck = DECKS.find((d) => d.pinned) ?? DECKS[0];
  const pinnedBinder = BINDERS.find((b) => b.pinned) ?? BINDERS[0];

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const openBox = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOpen(true);
    boxOpen.set(withSpring(1, OPEN));
  };
  const closeBox = () => {
    setOpen(false);
    boxOpen.set(withSpring(0, CLOSE));
  };

  const pressBinder = (binder: Binder, view: ViewInstance | null, slot: string) => {
    if (!view) return onOpenBinder(binder, null, slot);
    view.measureInWindow((x, y, w, h) => onOpenBinder(binder, w > 0 ? { x, y, width: w, height: h } : null, slot));
  };
  const viewAll = () => {
    closeBox();
    onOpenBinder(ALL_CARDS, null, ALL_CARDS.id);
  };

  // The large title scrolls away with the page; the small one takes its place.
  const bigTitle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, 36], [1, 0], 'clamp'),
    transform: [{ translateY: -Math.max(0, scrollY.get()) * 0.6 }],
  }));
  const smallTitle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [28, 58], [0, 1], 'clamp'),
  }));
  const headerFade = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, 40], [0, 1], 'clamp'),
  }));
  const dim = useAnimatedStyle(() => ({ opacity: boxOpen.get() * 0.72 }));

  // The box that opens: it starts exactly over the one drawn on the card.
  const flying = useAnimatedStyle(() => {
    const p = boxOpen.get();
    const fromX = PAD + BOX_AT.x;
    const fromY = contentTop + BOX_AT.y - scrollY.get();
    return {
      opacity: p > 0.001 ? 1 : 0,
      transform: [
        { translateX: interpolate(p, [0, 1], [fromX, width / 2]) },
        { translateY: interpolate(p, [0, 1], [fromY, insets.top + 205]) },
      ],
    };
  });
  const resting = useAnimatedStyle(() => ({ opacity: boxOpen.get() > 0.001 ? 0 : 1 }));
  const still = useSharedValue(0);
  const sheet = useAnimatedStyle(() => ({
    opacity: interpolate(boxOpen.get(), [0.25, 0.8], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(boxOpen.get(), [0, 1], [26, 0]) }],
  }));

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollEnabled={!open}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: contentTop, paddingHorizontal: PAD, paddingBottom: TAB_BAR_HEIGHT + 70 }}>
        <Pressable style={[styles.panel, styles.allCards]} onPress={openBox} accessibilityRole="button" accessibilityLabel="All Cards">
          <Animated.View style={[styles.boxAnchor, resting]}>
            <CardBoxes open={still} />
          </Animated.View>
          <View style={styles.allCardsText}>
            <Text style={styles.name}>All Cards</Text>
            <Text style={styles.value}>{money(COLLECTION.value)}</Text>
            <View style={styles.trend}>
              <Icon sf="arrow.down.right" ion="trending-down" size={10} color="#8B3A45" weight="semibold" />
              <Text style={styles.trendText}>{`${COLLECTION.change}%`}</Text>
              <Svg width={34} height={12} viewBox="0 0 34 12">
                <Path d="M1 3 L6 2 L9 5 L13 3 L17 6 L21 4 L25 8 L29 7 L33 10" stroke="#8B3A45" strokeWidth={1.2} fill="none" strokeLinejoin="round" />
              </Svg>
            </View>
            <CardCount text={String(COLLECTION.total)} color={bd.label} />
          </View>
        </Pressable>

        <Text style={styles.section}>Pinned</Text>
        <View style={[styles.panel, styles.grid]}>
          <Pressable style={styles.cell} accessibilityRole="button" accessibilityLabel={pinnedDeck.name}>
            <View style={styles.deckSlot}>
              <DeckThumb card={pinnedDeck.cover} width={103} />
            </View>
            <View style={styles.nameRow}>
              <Pin />
              <Text style={styles.name} numberOfLines={1}>
                {pinnedDeck.name}
              </Text>
            </View>
            <InkRow inks={pinnedDeck.inks} />
            <Text style={styles.format}>{pinnedDeck.format}</Text>
          </Pressable>
          <BinderCell binder={pinnedBinder} slot={PINNED} emptied={emptied === PINNED} onPress={pressBinder} />
        </View>

        <Text style={styles.section}>Binders</Text>
        <View style={[styles.panel, styles.grid]}>
          {BINDERS.map((binder) => (
            <BinderCell key={binder.id} binder={binder} slot={binder.id} emptied={emptied === binder.id} onPress={pressBinder} />
          ))}
        </View>
      </Animated.ScrollView>

      {/* header */}
      <Animated.View pointerEvents="none" style={[styles.headerFade, { height: insets.top + HEADER + 24 }, headerFade]}>
        <LinearGradient colors={[bd.page, 'rgba(16,16,17,0.92)', 'rgba(16,16,17,0)']} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={[styles.header, { top: insets.top }]} pointerEvents="box-none">
        <Animated.Text style={[styles.bigTitle, bigTitle]}>Collections</Animated.Text>
        <Animated.Text style={[styles.smallTitle, smallTitle]}>Collections</Animated.Text>
        <View style={styles.headerButtons}>
          <GlassButton label="Share" size={44}>
            <Icon sf="square.and.arrow.up" ion="share-outline" size={19} color="#FFFFFF" />
          </GlassButton>
          <GlassButton label="New binder" size={44}>
            <Icon sf="plus" ion="add" size={20} color="#FFFFFF" />
          </GlassButton>
        </View>
      </View>

      {/* the box, opened */}
      <Animated.View pointerEvents="none" style={[styles.dim, dim]} />
      {open ? <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={closeBox} accessibilityLabel="Close" /> : null}
      <Animated.View pointerEvents="none" style={[styles.boxAnchor, styles.flying, flying]}>
        <CardBoxes open={boxOpen} />
      </Animated.View>

      <View style={[styles.breakdown, { top: insets.top + 301, maxHeight: height }]} pointerEvents={open ? 'box-none' : 'none'}>
        <Animated.View style={sheet} pointerEvents="none">
          <Text style={styles.breakdownTitle}>All Cards</Text>
          <Text style={styles.breakdownLabel}>Rarity</Text>
        </Animated.View>
        <GlassSurface shown={open} style={styles.rows}>
          {COLLECTION.rows.map((row) => (
            <View key={row.rarity} style={styles.row}>
              <View style={styles.rowIcon}>
                <Diamond color={RARITY_DOT[row.rarity]} />
              </View>
              <Text style={styles.rowName}>{row.rarity}</Text>
              <Text style={styles.rowValue}>{money(row.value)}</Text>
              <Text style={styles.rowCount}>{row.count}</Text>
            </View>
          ))}
          <View style={[styles.row, styles.totalRow]}>
            <Text style={[styles.rowName, styles.total]}>Total</Text>
            <Text style={styles.rowValue}>{money(COLLECTION.value)}</Text>
            <Text style={[styles.rowCount, styles.total]}>{COLLECTION.total}</Text>
          </View>
        </GlassSurface>
        <Pressable onPress={viewAll} disabled={!open} accessibilityRole="button" accessibilityLabel="View All Cards">
          <GlassSurface shown={open} interactive style={styles.viewAll}>
            <View style={styles.viewAllRow}>
              <Icon sf="square.on.square" ion="copy-outline" size={18} color="#FFFFFF" />
              <Text style={styles.viewAllText}>View All Cards</Text>
            </View>
          </GlassSurface>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: bd.page,
  },
  panel: {
    backgroundColor: bd.panel,
    borderRadius: 24,
    borderCurve: 'continuous',
  },
  allCards: {
    height: ALL_CARDS_H,
    justifyContent: 'center',
  },
  boxAnchor: {
    position: 'absolute',
    left: BOX_AT.x,
    top: BOX_AT.y,
    width: 0,
    height: 0,
  },
  flying: {
    left: 0,
    top: 0,
  },
  allCardsText: {
    marginLeft: 216,
    gap: 3,
  },
  trend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  trendText: {
    color: '#8B3A45',
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginTop: 20,
    marginBottom: 11,
    marginLeft: 12,
    color: bd.label,
    fontSize: 17,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 12,
    paddingBottom: 2,
  },
  cell: {
    width: '50%',
    alignItems: 'center',
    gap: 2,
    marginBottom: 16,
  },
  deckSlot: {
    height: BINDER_W * 1.1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingHorizontal: 6,
  },
  name: {
    color: '#F2F2F4',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  value: {
    color: '#DADADF',
    fontSize: 16,
  },
  format: {
    color: bd.label,
    fontSize: 15,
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
    justifyContent: 'center',
  },
  bigTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  smallTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  headerButtons: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    gap: 12,
  },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000',
  },
  breakdown: {
    position: 'absolute',
    left: PAD,
    right: PAD,
  },
  breakdownTitle: {
    marginLeft: 16,
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  breakdownLabel: {
    marginLeft: 16,
    marginTop: 12,
    marginBottom: 7,
    color: bd.label,
    fontSize: 13,
    lineHeight: 16,
  },
  rows: {
    borderRadius: 24,
    paddingHorizontal: 16,
  },
  row: {
    height: ROW_H,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  totalRow: {
    borderBottomWidth: 0,
  },
  rowIcon: {
    width: 30,
    alignItems: 'flex-start',
    paddingLeft: 3,
  },
  rowName: {
    flex: 1,
    color: '#F2F2F4',
    fontSize: 17,
    fontWeight: '500',
  },
  rowValue: {
    color: 'rgba(235,235,245,0.42)',
    fontSize: 17,
  },
  rowCount: {
    width: 62,
    textAlign: 'right',
    color: '#F2F2F4',
    fontSize: 17,
  },
  total: {
    fontWeight: '600',
  },
  viewAll: {
    marginTop: 22,
    height: 44,
    borderRadius: 22,
  },
  viewAllRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  viewAllText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '500',
  },
});
