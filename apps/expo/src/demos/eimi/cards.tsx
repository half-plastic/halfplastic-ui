import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { CARD_H, CARD_W, em, font, PITCH, shade, type Card } from './theme';

const RADIUS = 34;

/** A card in full colour: a slab with a darker rim, thickest along the bottom. */
export function CardFace({ card }: { card: Card }) {
  const rim = shade(card.color);
  return (
    <View style={[styles.card, { backgroundColor: rim }]}>
      <View style={[styles.slab, { backgroundColor: card.color }]}>
        {card.title ? (
          <>
            <View style={styles.head}>
              <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
                {card.title}
              </Text>
            </View>
            <View style={[styles.rule, { backgroundColor: rim }]} />
          </>
        ) : null}
        <View style={styles.main}>
          <Text style={styles.body}>{card.body}</Text>
          {card.tag ? <Text style={styles.tag}>{card.tag}</Text> : null}
        </View>
      </View>
    </View>
  );
}

/** The same card before it has a subject: an empty grey slot with a dashed edge. */
export function CardSlot({ label }: { label?: string }) {
  return (
    <View style={[styles.card, styles.slot]}>
      {label ? <Text style={styles.slotLabel}>{label}</Text> : null}
    </View>
  );
}

type RowProps = {
  cards: Card[];
  /** Which card starts centred on the screen. */
  centre: number;
  y: number;
  width: number;
  /** Points travelled since the cards came to life; +1 drifts right, -1 left. */
  drift: SharedValue<number>;
  direction: 1 | -1;
  speed: number;
  /** 0 = grey slots, 1 = full colour. */
  colour: SharedValue<number>;
  /** 0 → 1 as the grid assembles: the cards close in from further out. */
  gather: SharedValue<number>;
  /** Leave this one out: something else is standing in its place. */
  skip?: number;
};

/** One row of the wall of cards. */
export function Row({ cards, centre, y, width, drift, direction, speed, colour, gather, skip }: RowProps) {
  const row = useAnimatedStyle(() => ({
    transform: [{ translateX: direction * speed * drift.get() }],
  }));
  const faces = useAnimatedStyle(() => ({ opacity: colour.get() }));
  const slots = useAnimatedStyle(() => ({ opacity: 1 - colour.get() }));

  return (
    <Animated.View style={[styles.row, { top: y }, row]} pointerEvents="none">
      {cards.map((card, i) =>
        i === skip ? null : (
          <Spot key={card.id} offset={i - centre} width={width} gather={gather}>
            <Animated.View style={[StyleSheet.absoluteFill, slots]}>
              <CardSlot label={card.tag ?? card.title} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, faces]}>
              <CardFace card={card} />
            </Animated.View>
          </Spot>
        ),
      )}
    </Animated.View>
  );
}

function Spot({ offset, width, gather, children }: { offset: number; width: number; gather: SharedValue<number>; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const g = gather.get();
    return {
      opacity: interpolate(g, [0, 0.6], [0, 1], 'clamp'),
      transform: [{ translateX: offset * PITCH * (1 + 0.45 * (1 - g)) }, { scale: 0.86 + 0.14 * g }],
    };
  });
  return <Animated.View style={[styles.spot, { left: (width - CARD_W) / 2 }, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: CARD_H,
  },
  spot: {
    position: 'absolute',
    top: 0,
    width: CARD_W,
    height: CARD_H,
  },
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: RADIUS,
    borderCurve: 'continuous',
  },
  slab: {
    position: 'absolute',
    top: 1.5,
    left: 1.5,
    right: 1.5,
    bottom: 5,
    borderRadius: RADIUS - 1.5,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  head: {
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  title: {
    color: '#FFFFFF',
    fontFamily: font.display,
    fontSize: 30,
  },
  rule: {
    height: 2,
  },
  main: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 12,
  },
  body: {
    color: 'rgba(255,255,255,0.88)',
    fontFamily: font.body,
    fontSize: 17.5,
    lineHeight: 21,
    textAlign: 'center',
  },
  tag: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: font.body,
    fontSize: 12.5,
    textAlign: 'center',
  },
  slot: {
    backgroundColor: em.slot,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: em.slotEdge,
    alignItems: 'center',
    paddingTop: 22,
  },
  slotLabel: {
    color: em.slotText,
    fontFamily: font.display,
    fontSize: 22,
  },
});
