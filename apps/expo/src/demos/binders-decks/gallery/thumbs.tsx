import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import type { Card, Ink } from '../data';
import { InkGem } from '../ink';
import { CARD_ASPECT } from '../theme';

export type Rect = { x: number; y: number; width: number; height: number };

/** A binder page is a touch taller than it is wide. */
export const BINDER_ASPECT = 1.1;

/**
 * Where the four pockets sit on a binder page `width` wide, relative to the
 * page's top-left. Shared with the grid, which flies its first four cards out
 * of exactly these rectangles.
 */
export function pocketRects(width: number): Rect[] {
  const height = width * BINDER_ASPECT;
  const spine = width * 0.1;
  const pad = width * 0.045;
  const gap = width * 0.035;
  const cellW = (width - spine - 2 * pad - gap) / 2;
  const cellH = Math.min(cellW * CARD_ASPECT, (height - 2 * pad - gap) / 2);
  const w = cellH / CARD_ASPECT;
  const top = (height - 2 * cellH - gap) / 2;
  return [0, 1, 2, 3].map((i) => ({
    x: spine + pad + (i % 2) * (cellW + gap) + (cellW - w) / 2,
    y: top + Math.floor(i / 2) * (cellH + gap),
    width: w,
    height: cellH,
  }));
}

type BinderProps = {
  cards: Card[];
  width: number;
  /** Empties the pockets: their cards are mid-flight to the grid. */
  emptied?: boolean;
  /** "49" in the corner, as the add sheet shows it. */
  badge?: string;
};

/** A binder page: a dark sheet with ring holes and four pockets. */
export function BinderThumb({ cards, width, emptied, badge }: BinderProps) {
  const height = width * BINDER_ASPECT;
  const pockets = pocketRects(width);
  return (
    <View style={[styles.page, { width, height, borderRadius: width * 0.02 }]}>
      <View style={[styles.spine, { width: width * 0.1 }]}>
        {[0.2, 0.5, 0.8].map((at) => (
          <View key={at} style={[styles.ring, { top: height * at - 1, width: width * 0.07 }]} />
        ))}
        <View style={[styles.hole, { width: width * 0.035, height: width * 0.035, top: height * 0.07 }]} />
        <View style={[styles.hole, { width: width * 0.035, height: width * 0.035, bottom: height * 0.07 }]} />
      </View>
      {pockets.map((r, i) => (
        <View key={i} style={[styles.pocket, { left: r.x, top: r.y, width: r.width, height: r.height }]}>
          {/* Emptied, the pictures are only hidden: mounted afresh they would blink as the cards come home. */}
          {cards[i] ? (
            <Image source={cards[i].thumb} style={[styles.pocketCard, emptied && styles.gone]} contentFit="cover" transition={0} />
          ) : null}
        </View>
      ))}
      {/* the plastic over the pockets */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.09)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.05)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {badge ? <CountBadge text={badge} /> : null}
    </View>
  );
}

/** A deck: its cover card in a sleeve, a little worn, signed across the art. */
export function DeckThumb({ card, width, badge }: { card: Card; width: number; badge?: string }) {
  const height = width * 1.29;
  return (
    <View style={[styles.sleeve, { width, height }]}>
      <Image source={card.thumb} style={styles.sleeveCard} contentFit="cover" transition={0} />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0)']}
        locations={[0.1, 0.3, 0.45, 0.7, 0.9]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 129" pointerEvents="none">
        <Path
          d="M58 28 C40 52 52 60 62 50 C72 40 60 34 50 58 C44 74 40 92 34 104 M46 70 C58 62 66 70 54 82 C48 88 44 84 60 78"
          stroke="#E7B84B"
          strokeWidth={1.8}
          strokeLinecap="round"
          fill="none"
          opacity={0.9}
        />
      </Svg>
      {badge ? <CountBadge text={badge} /> : null}
    </View>
  );
}

export function CountBadge({ text }: { text: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{text}</Text>
      <Icon sf="square.fill.on.square.fill" ion="copy" size={9} color="#FFFFFF" />
    </View>
  );
}

/** "50/100 ▣": a count with the stacked-cards glyph. */
export function CardCount({ text, size = 16, color }: { text: string; size?: number; color: string }) {
  return (
    <View style={styles.count}>
      <Text style={{ color, fontSize: size }}>{text}</Text>
      <Icon sf="square.fill.on.square.fill" ion="copy" size={size * 0.82} color={color} />
    </View>
  );
}

export function InkRow({ inks, size = 15 }: { inks: Ink[]; size?: number }) {
  return (
    <View style={styles.inks}>
      {inks.map((ink) => (
        <InkGem key={ink} ink={ink} size={size} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#2A2A2D',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  spine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#333336',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    left: 0,
    height: 2,
    backgroundColor: '#6B6B70',
  },
  hole: {
    position: 'absolute',
    borderRadius: 99,
    backgroundColor: '#1B1B1D',
  },
  pocket: {
    position: 'absolute',
    borderRadius: 2,
    backgroundColor: '#1E1E20',
    overflow: 'hidden',
  },
  gone: { opacity: 0 },
  pocketCard: {
    ...StyleSheet.absoluteFill,
    opacity: 0.66,
  },
  sleeve: {
    backgroundColor: '#3A2326',
    padding: 5,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  sleeveCard: {
    flex: 1,
    borderRadius: 3,
    opacity: 0.6,
  },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2.5,
    paddingHorizontal: 6,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: 'rgba(20,20,22,0.82)',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  count: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inks: {
    flexDirection: 'row',
    gap: 2,
  },
});
