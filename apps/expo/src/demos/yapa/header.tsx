import { Share, StyleSheet, Text, useWindowDimensions, View, ActionSheetIOS } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { tapHaptic } from '@/utils/haptics';
import { cards, dollars, priceOf, subtitle, type Card } from './data';
import { Glass } from './glass';
import { colors } from './theme';

const ROUND = 44.5;
const WIDE = 85;
const AnimatedGlass = Animated.createAnimatedComponent(Glass);

type Props = {
  /** 0 on the grid, 1 on a card's page. */
  shown: SharedValue<number>;
  shares: SharedValue<number[]>;
  open: boolean;
  card: Card;
  onClose: () => void;
  /** Back from the grid, out of the demo. */
  onLeave: () => void;
};

/**
 * One bar for both screens, above everything. Its glass never leaves: only
 * the symbols on it and the words between dissolve, and the round button on
 * the right stretches to hold two.
 */
export function Header({ shown, shares, open, card, onClose, onLeave }: Props) {
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const inn = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const out = useAnimatedStyle(() => ({ opacity: 1 - shown.get() }));
  const stretch = useAnimatedStyle(() => ({ width: interpolate(shown.get(), [0, 0.8], [ROUND, WIDE], 'clamp') }));

  const more = () => {
    if (process.env.EXPO_OS !== 'ios') return;
    ActionSheetIOS.showActionSheetWithOptions(
      { title: card.name, message: subtitle(card), options: ['Add to Collection', 'Like', 'Watch Price', 'Cancel'], cancelButtonIndex: 3 },
      () => tapHaptic(),
    );
  };

  return (
    <View style={[styles.bar, { top: insets.top }]} pointerEvents="box-none">
      <Animated.View style={[styles.gridTitle, out]} pointerEvents="none" accessibilityElementsHidden={open}>
        <Text style={styles.name}>Jirachi</Text>
      </Animated.View>
      <Animated.View style={[styles.words, { width: W - 72 - 104 }, inn]} pointerEvents="none" accessible={open} accessibilityElementsHidden={!open} accessibilityLabel={`${card.name}, ${subtitle(card)}`}>
        {cards.map((c, i) => (
          <Words key={c.id} card={c} index={i} shares={shares} />
        ))}
      </Animated.View>

      <Glass interactive style={styles.left}>
        <Pressable style={styles.fill} accessibilityRole="button" accessibilityLabel={open ? 'Close' : 'Back'} onPress={open ? onClose : onLeave}>
          <Animated.View style={[styles.symbol, out]}>
            <Icon sf="chevron.left" ion="chevron-back" size={20} color={colors.ink} weight="medium" />
          </Animated.View>
          <Animated.View style={[styles.symbol, inn]}>
            <Icon sf="xmark" ion="close" size={18.5} color={colors.ink} weight="medium" />
          </Animated.View>
        </Pressable>
      </Glass>

      <AnimatedGlass interactive style={[styles.right, stretch]}>
        <View style={styles.pair}>
          <Pressable
            style={styles.half}
            disabled={!open}
            accessibilityRole="button"
            accessibilityLabel="Share"
            onPress={() => Share.share({ message: `${card.name}, ${subtitle(card)}: ${dollars(priceOf(card))}` }).catch(() => {})}>
            <Animated.View style={inn}>
              <Icon sf="square.and.arrow.up" ion="share-outline" size={23} color={colors.ink} weight="medium" />
            </Animated.View>
          </Pressable>
          <Pressable style={styles.half} accessibilityRole="button" accessibilityLabel={open ? 'More' : 'About Jirachi'} onPress={open ? more : undefined}>
            <Animated.View style={[styles.symbol, inn]}>
              <Icon sf="ellipsis" ion="ellipsis-horizontal" size={18.5} color={colors.ink} weight="semibold" />
            </Animated.View>
            <Animated.View style={[styles.symbol, out]}>
              <Icon sf="info.circle" ion="information-circle-outline" size={22} color={colors.blue} />
            </Animated.View>
          </Pressable>
        </View>
      </AnimatedGlass>
    </View>
  );
}

function Words({ card, index, shares }: { card: Card; index: number; shares: SharedValue<number[]> }) {
  const style = useAnimatedStyle(() => ({ opacity: shares.get()[index] }));
  return (
    <Animated.View style={[styles.stack, style]}>
      <Text style={styles.name} numberOfLines={1}>
        {card.name}
      </Text>
      <Text style={[styles.set, subtitle(card).length > 24 && styles.setLong]} numberOfLines={1}>
        {subtitle(card)}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, height: ROUND },
  left: { position: 'absolute', left: 15.5, width: ROUND, height: ROUND, borderRadius: ROUND / 2, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(40,30,60,0.13)' },
  right: { position: 'absolute', right: 15, width: ROUND, height: ROUND, borderRadius: ROUND / 2, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(40,30,60,0.13)', alignItems: 'flex-end' },
  fill: { flex: 1 },
  symbol: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  pair: { width: WIDE, height: ROUND, flexDirection: 'row', position: 'absolute', right: 0 },
  half: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  gridTitle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  words: { position: 'absolute', left: 72, height: ROUND },
  stack: { ...StyleSheet.absoluteFill, justifyContent: 'center', gap: 1 },
  name: { fontSize: 17, lineHeight: 21, fontWeight: '600', color: colors.ink },
  set: { fontSize: 15, lineHeight: 19, color: colors.soft },
  setLong: { fontSize: 11.9, lineHeight: 15, width: 152 },
});
