import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { EVENT, PLAYERS, type Player } from './data';
import { Roll } from './roll';
import { colors, PANEL, type } from './theme';

/** How much smaller a player's line is on the Chat page. */
const SMALL = 0.93;

type RowProps = { player: Player; from: number; to: number; price: number; up: boolean; page: SharedValue<number> };

/** One player's line. Nothing in it is swapped but the ranking, which becomes the price half-way. */
function Row({ player, from, to, price, up, page }: RowProps) {
  const row = useAnimatedStyle(() => ({ transform: [{ translateY: from + (to - from) * page.get() }] }));
  const flag = useAnimatedStyle(() => ({ transform: [{ translateX: -3 * page.get() }, { scale: 1 - 0.23 * page.get() }] }));
  const name = useAnimatedStyle(() => ({ transform: [{ translateX: -2 * page.get() }, { scale: 1 - (1 - SMALL) * page.get() }] }));
  const score = useAnimatedStyle(() => ({ transform: [{ scale: 1 - (1 - SMALL) * page.get() }] }));
  const rank = useAnimatedStyle(() => ({
    opacity: interpolate(page.get(), [0.485, 0.505], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateX: -4.2 * page.get() }, { scale: 1 - (1 - SMALL) * page.get() }],
  }));
  const chance = useAnimatedStyle(() => ({
    opacity: interpolate(page.get(), [0.495, 0.515], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateX: -4.2 * page.get() }, { scale: 1 - (1 - SMALL) * page.get() }],
  }));
  const won = player.sets[0] > 5;
  return (
    <Animated.View
      style={[styles.row, row]}
      accessible
      accessibilityLabel={`${player.name}, ${player.country}, ranked ${player.rank}, sets ${player.sets.join(' and ')}, ${price} percent`}>
      <Animated.View style={[styles.flagBox, flag]}>
        <Image source={player.flag} style={player.round ? styles.round : styles.square} />
      </Animated.View>
      <Animated.View style={[styles.second, rank]}>
        <Text style={[styles.text, { color: colors.grey }]}>{player.rank}</Text>
      </Animated.View>
      <Animated.View style={[styles.second, chance]}>
        <Roll value={price} up={up} size={15.2} style={{ fontFamily: type.medium, color: player.color }} />
      </Animated.View>
      <Animated.View style={[styles.name, name]}>
        <Text style={styles.text}>{player.name}</Text>
      </Animated.View>
      <Animated.View style={[styles.score, { right: 47 }, score]}>
        <Text style={[styles.text, won ? styles.won : styles.lost]}>{player.sets[0]}</Text>
      </Animated.View>
      <Animated.View style={[styles.score, { right: 22.7 }, score]}>
        <Text style={[styles.text, styles.lost]}>{player.sets[1]}</Text>
      </Animated.View>
    </Animated.View>
  );
}

type Props = {
  /** Where the picture ends. */
  top: number;
  page: SharedValue<number>;
  /** 0 to 1 as the keyboard comes up: the panel then makes room by sliding under the picture. */
  typing: SharedValue<number>;
  price: number;
  against: number;
  up: boolean;
  current: 0 | 1;
};

/**
 * Title, players and scores. This one view serves both pages and doesn't
 * travel with either: every place and size in it is a function of `page`, so
 * the hand-over can be stopped anywhere.
 */
export function Panel({ top, page, typing, price, against, up, current }: Props) {
  const { game, chat } = PANEL;
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: (chat.bottom - game.bottom) * page.get() - chat.bottom * typing.get() * page.get() }],
  }));
  const inside = useAnimatedStyle(() => ({ transform: [{ translateY: -chat.bottom * typing.get() * page.get() }] }));
  const shade = useAnimatedStyle(() => ({ opacity: interpolate(page.get(), [0.3, 1], [0, 1], Extrapolation.CLAMP) }));
  // The heading goes first: gone by half-way, a little smaller and higher with every step.
  const head = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - 2 * page.get()),
    transform: [{ translateY: -48.5 * page.get() }, { scale: 1 - 0.3 * page.get() }],
  }));
  return (
    <View style={[styles.panel, { top, height: game.bottom }]} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, sheet]}>
        <Animated.View style={[styles.shade, shade]} />
        <View style={styles.white} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, inside]} pointerEvents="box-none">
        <Animated.View style={[styles.head, head]} pointerEvents={current === 0 ? 'box-none' : 'none'} accessibilityElementsHidden={current === 1}>
          <View style={styles.label}>
            <View style={styles.dot} />
            <Text style={[styles.labelText, { color: colors.live }]}>2nd Set</Text>
            <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="About this market" style={styles.info}>
              <Icon sf="info.circle" ion="information-circle-outline" size={12.6} color={colors.grey} />
            </Pressable>
            <Text style={styles.labelText}>
              {'·  '}
              {EVENT}
              {'  ·  '}Tennis
            </Text>
          </View>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
            {`${PLAYERS[0].name} vs ${PLAYERS[1].name}`.toUpperCase()}
          </Text>
        </Animated.View>
        <Row player={PLAYERS[0]} from={game.first} to={chat.first} price={against} up={!up} page={page} />
        <Row player={PLAYERS[1]} from={game.second} to={chat.second} price={price} up={up} page={page} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', left: 0, right: 0 },
  white: { ...StyleSheet.absoluteFill, backgroundColor: colors.paper },
  shade: { position: 'absolute', left: 10, right: 6, bottom: 0, height: 20, backgroundColor: colors.paper, boxShadow: '0px 1px 7px rgba(20,24,32,0.1)' },
  head: { position: 'absolute', left: 0, right: 0, top: 0, height: 90, transformOrigin: 'top left' },
  label: { position: 'absolute', left: 24.5, top: 22.4, height: 20, flexDirection: 'row', alignItems: 'center' },
  dot: { width: 3.7, height: 3.7, borderRadius: 2, backgroundColor: colors.live, marginRight: 9 },
  labelText: { fontFamily: type.medium, fontSize: 14, lineHeight: 20, color: colors.grey },
  info: { marginLeft: 5.5, marginRight: 7 },
  title: { position: 'absolute', left: 20.3, right: 20, top: 46.5, fontFamily: type.condensed, fontSize: 23.2, lineHeight: 30, color: colors.ink },
  row: { position: 'absolute', left: 0, right: 0, top: -15, height: 30 },
  flagBox: { position: 'absolute', left: 20.7, top: 1, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  round: { width: 28, height: 28, borderRadius: 14 },
  square: { width: 24.7, height: 24.7, borderRadius: 6, borderCurve: 'continuous' },
  second: { position: 'absolute', left: 48.5, width: 50, top: 0, height: 30, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: type.medium, fontSize: 15.1, lineHeight: 20, color: colors.ink },
  name: { position: 'absolute', left: 98, top: 5, transformOrigin: 'left' },
  score: { position: 'absolute', top: 5, width: 20, alignItems: 'center' },
  won: { fontFamily: type.semibold },
  lost: { color: colors.grey },
});
