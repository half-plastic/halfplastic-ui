import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import type { Todo } from './cards';
import type { Room } from './room';
import { am, fonts, metrics } from './theme';

const { card } = metrics;

type Props = {
  todo: Todo;
  index: number;
  done: boolean;
  room: Pick<Room, 'poses' | 'order' | 'measured'>;
  onToggle: (index: number) => void;
};

/** One to-do. The room moves it and catches its touches; it only knows whether it is ticked. */
export const Card = memo(function Card({ todo, index, done, room, onToggle }: Props) {
  const { poses, order, measured } = room;
  const place = useAnimatedStyle(() => {
    const all = poses.get();
    const at = index * 3;
    if (at >= all.length) return { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0rad' }] };
    return { opacity: 1, transform: [{ translateX: all[at] }, { translateY: all[at + 1] }, { rotate: `${all[at + 2]}rad` }] };
  });
  // Apart from the moves, which skip layout: this one only changes when a card is picked up.
  const lift = useAnimatedStyle(() => ({ zIndex: order.get()[index] }));

  return (
    <Animated.View style={[styles.place, lift, place]}>
      <View
        style={styles.card}
        onLayout={(e) => measured(index, e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel={`${todo.title}, ${todo.time}`}
        accessibilityState={{ checked: done }}
        onAccessibilityTap={() => onToggle(index)}>
        <View style={styles.box}>
          <Animated.View style={[styles.tick, { opacity: done ? 1 : 0, transform: [{ scale: done ? 1 : 0.6 }] }]}>
            <Icon sf="checkmark" ion="checkmark" size={11} weight="bold" color="#FFFFFF" />
          </Animated.View>
        </View>
        <View>
          <Text style={styles.title} numberOfLines={1} allowFontScaling={false}>
            {todo.title}
          </Text>
          <Text style={styles.time} allowFontScaling={false}>
            {todo.time}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  // Wider than any card, centred on the corner of the screen: the card turns about its own middle.
  place: { position: 'absolute', left: -200, top: -card.height / 2, width: 400, height: card.height, alignItems: 'center' },
  card: {
    height: card.height,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: card.padding,
    paddingTop: 11.5,
    borderRadius: card.radius,
    borderCurve: 'continuous',
    backgroundColor: am.card,
    boxShadow: '0 1px 9px rgba(60,40,70,0.055)',
  },
  box: {
    width: card.box,
    height: card.box,
    marginTop: -1,
    marginRight: card.gap,
    borderRadius: 6.5,
    borderCurve: 'continuous',
    borderWidth: 1.6,
    borderColor: am.box,
  },
  tick: {
    position: 'absolute',
    left: -1.6,
    top: -1.6,
    width: card.box,
    height: card.box,
    borderRadius: 6.5,
    borderCurve: 'continuous',
    backgroundColor: am.ink,
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: ['opacity', 'transform'],
    transitionDuration: 110,
  } as object,
  title: { color: am.ink, fontFamily: fonts.semibold, fontSize: 15.4, lineHeight: 19 },
  time: { color: am.time, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16 },
});
