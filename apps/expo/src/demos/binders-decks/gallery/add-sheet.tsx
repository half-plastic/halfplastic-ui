import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View, type ViewInstance } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { BINDERS, DECKS, type Card } from '../data';
import { GlassButton } from '../glass';
import { bd } from '../theme';
import { CardBoxes } from './box';
import { smooth } from './motion';
import { BinderThumb, CountBadge, DeckThumb, InkRow, pocketRects, type Rect } from './thumbs';

const SIDE = 13;
const FINISHES = ['Regular', 'Foil', 'Cold Foil'];
const CONDITIONS = ['Near Mint', 'Lightly Played', 'Played'];
const LANGUAGES = ['English', 'French', 'German', 'Japanese'];
const SOURCES = ['Pack', 'Trade', 'Single'];
const BINDER_W = 83;
/** How much the binder you are adding to steps forward to take the card. */
const POP = 1.36;
const POP_OUT = smooth(300, 0.2);
const POP_BACK = smooth(360);

function next(list: string[], value: string) {
  return list[(list.indexOf(value) + 1) % list.length];
}

function Cell({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) {
  return (
    <View style={[styles.cell, !last && styles.cellRule]}>
      <Text style={styles.cellLabel}>{label}</Text>
      {children}
    </View>
  );
}

/** A value you tap to step through its options, like a pop-up button. */
function Choice({ label, value, onPress, last }: { label: string; value: string; onPress?: () => void; last?: boolean }) {
  return (
    <Cell label={label} last={last}>
      <Pressable style={styles.choice} onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`}>
        <Text style={styles.cellValue} numberOfLines={1}>
          {value}
        </Text>
        <Icon sf="chevron.up.chevron.down" ion="chevron-expand" size={10} color="rgba(235,235,245,0.6)" weight="semibold" />
      </Pressable>
    </Cell>
  );
}

function Tick() {
  return (
    <Animated.View entering={ZoomIn.springify().damping(14).stiffness(260)} exiting={ZoomOut.duration(140)} style={styles.tick}>
      <Icon sf="checkmark" ion="checkmark" size={10} color="#111112" weight="bold" />
    </Animated.View>
  );
}

function Copies({ n }: { n: number }) {
  return (
    <View style={styles.copies}>
      <Text style={styles.copiesText}>{`${n} ${n === 1 ? 'copy' : 'copies'}`}</Text>
    </View>
  );
}

/** Grey blocks in the shape of what is about to load, a little askew like things set down by hand. */
function Skeleton() {
  return (
    <Animated.View exiting={FadeOut.duration(260)} style={StyleSheet.absoluteFill} pointerEvents="none">
      {[0, 1].map((row) => (
        <View key={row} style={[styles.skeletonRow, { top: row === 0 ? 62 : 280 }]}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.skeletonItem}>
              <View
                style={[
                  styles.skeletonBlock,
                  { width: row === 0 ? 83 : 67, height: 88, transform: [{ rotate: `${row === 0 ? [-3, 2, 0][i] : 0}deg` }] },
                ]}
              />
              <View style={[styles.skeletonBlock, styles.skeletonLine, { width: 46 + i * 18 }]} />
            </View>
          ))}
        </View>
      ))}
    </Animated.View>
  );
}

/** Whatever is about to receive the card steps forward on a pale plate, then steps back. */
function Pop({ on, children }: { on: boolean; children: ReactNode }) {
  const lift = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(on ? POP : 1, on ? POP_OUT : POP_BACK) }],
  }));
  const plate = useAnimatedStyle(() => ({ opacity: withTiming(on ? 1 : 0, { duration: on ? 140 : 220 }) }));
  return (
    <Animated.View style={lift}>
      <Animated.View style={[styles.plate, plate]} />
      {children}
    </Animated.View>
  );
}

type Props = {
  card: Card;
  onClose: () => void;
  /**
   * "✓" pressed. `to` is where on screen the card should land: a pocket of
   * the binder being added to, or the middle of a box or deck. Null when
   * nothing is picked.
   */
  onConfirm: (to: Rect | null) => void;
  /** The card has arrived where `onConfirm` sent it. */
  landed: boolean;
};

/** Add a card to the collection: how many, which printing, and where it goes. */
export function AddSheet({ card, onClose, onConfirm, landed }: Props) {
  const [qty, setQty] = useState(1);
  const [finish, setFinish] = useState(card.rarity === 'Enchanted' ? 'Foil' : 'Regular');
  const [condition, setCondition] = useState(CONDITIONS[0]);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [source, setSource] = useState(SOURCES[0]);
  const [into, setInto] = useState<ReadonlySet<string>>(new Set(['all']));
  const [loaded, setLoaded] = useState(false);
  // The last thing picked is where "✓" sends the card.
  const [picked, setPicked] = useState('all');
  const [popped, setPopped] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const thumbs = useRef<Record<string, ViewInstance | null>>({});
  const boxPose = useSharedValue(0);

  // The binders and decks "load" a moment after the sheet is up.
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 640);
    return () => clearTimeout(t);
  }, []);

  // Once the card is in, the binder holds it up for a moment and steps back.
  useEffect(() => {
    if (!landed) return;
    const t = setTimeout(() => setPopped(null), 300);
    return () => clearTimeout(t);
  }, [landed]);

  const toggle = (id: string) => {
    if (sentTo) return;
    Haptics.selectionAsync();
    if (!into.has(id)) setPicked(id);
    setInto((prev) => {
      const set = new Set(prev);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return set;
    });
  };
  /** The pocket a new card goes into: the first free one, or the second if the page is full. */
  const pocketFor = (id: string) => {
    const binder = BINDERS.find((b) => b.id === id);
    if (!binder) return null;
    return binder.cards.length < 4 ? binder.cards.length : 1;
  };
  const step = (by: number) => {
    Haptics.selectionAsync();
    setQty((q) => Math.max(1, q + by));
  };
  const confirm = () => {
    if (sentTo) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = into.has(picked) ? picked : [...into][0];
    const view = id ? thumbs.current[id] : null;
    if (!id || !view) return onConfirm(null);
    view.measureInWindow((x, y, w, h) => {
      if (!(w > 0)) return onConfirm(null);
      setPopped(id);
      setSentTo(id);
      // Aim at where the pocket will be once the binder has stepped forward.
      const slot = pocketFor(id);
      const pocket = slot === null ? { x: w / 2 - 11, y: h / 2 - 15, width: 22, height: 30 } : pocketRects(BINDER_W)[slot];
      onConfirm({
        x: x + w / 2 + (pocket.x - w / 2) * POP,
        y: y + h / 2 + (pocket.y - h / 2) * POP,
        width: pocket.width * POP,
        height: pocket.height * POP,
      });
    });
  };
  /** A binder's first four cards, with the new one in its pocket once it has landed. */
  const pageOf = (id: string, cards: Card[]) => {
    const slot = pocketFor(id);
    if (!landed || sentTo !== id || slot === null) return cards;
    const page = cards.slice(0, 4);
    page[slot] = card;
    return page;
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <GlassButton label="Close" size={44} onPress={onClose}>
          <Icon sf="xmark" ion="close" size={16} color="#FFFFFF" weight="semibold" />
        </GlassButton>
        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={1}>
            {card.version ? `${card.name}, ${card.version}` : card.name}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>{`${card.setName} #${card.number}`}</Text>
        </View>
        <Pressable style={styles.done} onPress={confirm} accessibilityRole="button" accessibilityLabel="Add">
          <Icon sf="checkmark" ion="checkmark" size={19} color="#111112" weight="semibold" />
        </Pressable>
      </View>

      <View style={styles.options}>
        <View style={[styles.optionRow, styles.optionRule]}>
          <Cell label="Quantity">
            <View style={styles.stepper}>
              <Pressable onPress={() => step(-1)} hitSlop={10} accessibilityLabel="One fewer">
                <Icon sf="minus" ion="remove" size={15} color={qty > 1 ? '#FFFFFF' : 'rgba(235,235,245,0.3)'} weight="medium" />
              </Pressable>
              <Text style={[styles.cellValue, styles.qty]}>{qty}</Text>
              <Pressable onPress={() => step(1)} hitSlop={10} accessibilityLabel="One more">
                <Icon sf="plus" ion="add" size={15} color="#FFFFFF" weight="medium" />
              </Pressable>
            </View>
          </Cell>
          <Choice label="Finish" value={finish} onPress={() => setFinish(next(FINISHES, finish))} />
          <Choice label="Condition" value={condition} onPress={() => setCondition(next(CONDITIONS, condition))} last />
        </View>
        <View style={styles.optionRow}>
          <Choice label="Language" value={language} onPress={() => setLanguage(next(LANGUAGES, language))} />
          <Choice label="Acquired" value={source} onPress={() => setSource(next(SOURCES, source))} />
          <Choice label="Printing" value={`Set ${card.setCode}`} last />
        </View>
      </View>

      <View style={styles.lists}>
        <Text style={styles.section}>Add To Binder</Text>
        <View style={styles.listSlot}>
          {loaded ? (
            <Animated.View entering={FadeIn.duration(280)}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
                {[{ id: 'all', name: 'All Cards', cards: BINDERS[2].cards, count: '558' }, ...BINDERS].map((b) => (
                  <Pressable
                    key={b.id}
                    style={[styles.item, popped === b.id && styles.forward]}
                    onPress={() => toggle(b.id)}
                    accessibilityRole="button"
                    accessibilityLabel={b.name}>
                    <Pop on={popped === b.id}>
                      <View
                        collapsable={false}
                        ref={(v) => {
                          thumbs.current[b.id] = v;
                        }}>
                        {b.id === 'all' ? (
                          <View style={styles.boxThumb}>
                            <View style={styles.boxAnchor}>
                              <CardBoxes open={boxPose} />
                            </View>
                            <CountBadge text={b.count} />
                          </View>
                        ) : (
                          <BinderThumb cards={pageOf(b.id, b.cards)} width={BINDER_W} badge={b.count.split('/')[0]} />
                        )}
                      </View>
                      {into.has(b.id) ? <Tick /> : null}
                    </Pop>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {b.name}
                    </Text>
                    {into.has(b.id) ? <Copies n={b.id === 'all' ? qty + 2 : qty} /> : null}
                  </Pressable>
                ))}
              </ScrollView>
            </Animated.View>
          ) : null}
        </View>

        <Text style={styles.section}>Play in Decks</Text>
        <View style={styles.listSlot}>
          {loaded ? (
            <Animated.View entering={FadeIn.duration(280)}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
                {DECKS.map((d, i) => (
                  <Pressable
                    key={d.id}
                    style={[styles.item, popped === d.id && styles.forward]}
                    onPress={() => toggle(d.id)}
                    accessibilityRole="button"
                    accessibilityLabel={d.name}>
                    <Pop on={popped === d.id}>
                      <View
                        collapsable={false}
                        ref={(v) => {
                          thumbs.current[d.id] = v;
                        }}>
                        <DeckThumb card={d.cover} width={67} badge={String(d.size)} />
                      </View>
                      {into.has(d.id) ? <Tick /> : null}
                    </Pop>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {d.name}
                    </Text>
                    <InkRow inks={d.inks} size={14} />
                    {into.has(d.id) || i === 2 ? <Copies n={i === 2 ? 4 : qty} /> : null}
                  </Pressable>
                ))}
              </ScrollView>
            </Animated.View>
          ) : null}
        </View>
        {loaded ? null : <Skeleton />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIDE,
    paddingTop: 10,
    gap: 10,
  },
  titles: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  subtitle: {
    marginTop: 1,
    color: bd.label,
    fontSize: 15,
  },
  done: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: {
    marginTop: 18,
    marginHorizontal: SIDE,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: bd.panel,
  },
  optionRow: {
    flexDirection: 'row',
    height: 61,
  },
  optionRule: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.09)',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 6,
  },
  cellRule: {
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(255,255,255,0.09)',
  },
  cellLabel: {
    color: bd.label,
    fontSize: 12,
  },
  cellValue: {
    flexShrink: 1,
    color: '#F2F2F4',
    fontSize: 16,
    fontWeight: '500',
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  qty: {
    minWidth: 14,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  lists: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    marginLeft: 26,
    color: bd.label,
    fontSize: 17,
    fontWeight: '600',
  },
  listSlot: {
    height: 172,
  },
  list: {
    paddingHorizontal: 14,
    paddingTop: 16,
  },
  item: {
    width: 126,
    alignItems: 'center',
    gap: 4,
  },
  itemName: {
    marginTop: 6,
    maxWidth: 118,
    color: '#F2F2F4',
    fontSize: 15,
    fontWeight: '500',
  },
  forward: {
    zIndex: 2,
  },
  plate: {
    position: 'absolute',
    top: -7,
    left: -9,
    right: -9,
    bottom: -7,
    borderRadius: 9,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.13)',
  },
  boxThumb: {
    width: BINDER_W,
    height: BINDER_W * 1.1,
  },
  boxAnchor: {
    position: 'absolute',
    left: 37,
    top: 52,
    transform: [{ scale: 0.62 }],
  },
  tick: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#111112',
    boxSizing: 'content-box',
  },
  copies: {
    paddingHorizontal: 8,
    height: 19,
    borderRadius: 6,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  copiesText: {
    color: bd.label,
    fontSize: 12,
    fontWeight: '500',
  },
  skeletonRow: {
    position: 'absolute',
    left: 14,
    right: 0,
    flexDirection: 'row',
  },
  skeletonItem: {
    width: 126,
    alignItems: 'center',
  },
  skeletonBlock: {
    borderRadius: 7,
    backgroundColor: '#1F1F22',
  },
  skeletonLine: {
    height: 10,
    marginTop: 12,
  },
});
