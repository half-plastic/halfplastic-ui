import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedReaction, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { PressableScale } from '@/components/pressable-scale';

import { me, type Player } from './data';
import { Meter } from './meter';
import { Heading, PlaylistCard } from './playlists';
import { layout, ramp, rounded, spring, tr } from './theme';
import { Tile } from './tile';

/** When things happen, in seconds after the tap. */
const RING = 0.03;
const HOLE = 0.17;
const FACE = 0.307;
const DETAILS = 0.55;

const PAD = 10.8;
const RING_SIZE = 98;
/** The middle of the ring, below the top of the box. */
const RING_Y = 55.5;

type Props = {
  player: Player;
  /** Seconds since it was opened. */
  clock: SharedValue<number>;
  /** 0 while it is up, 1 once it is away. */
  gone: SharedValue<number>;
  open: boolean;
  top: number;
  bottom: number;
  width: number;
  onClose: () => void;
};

/**
 * Somebody's profile over the darkened page. Its parts don't come in one
 * after another by delays: each is a function of the one clock.
 */
export function Profile({ player, clock, gone, open, top, bottom, width, onClose }: Props) {
  const box = width - 2 * layout.gutter;
  const inner = box - 2 * PAD;

  const veil = useAnimatedStyle(() => ({ opacity: ramp(clock.value, 0, 0.13) * (1 - gone.value) }));
  const card = useAnimatedStyle(() => ({
    opacity: ramp(clock.value, 0, 0.13) * (1 - gone.value),
    transform: [{ scale: (0.8 + 0.2 * spring(clock.value, 14.5, 0.85)) * (0.48 + 0.52 * (1 - gone.value) ** 2) }],
  }));
  const tiles = useAnimatedStyle(() => ({
    opacity: ramp(clock.value, 0, 0.13) * (1 - gone.value),
    transform: [{ scale: 1 + 0.2 * Math.exp(-17 * clock.value) + 0.06 * gone.value }],
  }));
  const ring = useAnimatedStyle(() => ({ opacity: 1 - gone.value, transform: [{ scale: spring(clock.value - RING, 12.6, 1) }] }));
  const hole = useAnimatedStyle(() => ({ transform: [{ scale: spring(clock.value - HOLE, 13.5, 1) }] }));
  const face = useAnimatedStyle(() => ({ opacity: ramp(clock.value, FACE, FACE + 0.1), transform: [{ scale: spring(clock.value - FACE, 12.5, 1) }] }));
  // The strip of numbers slides out from behind the ring to both sides.
  const strip = useAnimatedStyle(() => {
    const out = spring(clock.value - DETAILS, 20, 1);
    return { opacity: clock.value > DETAILS ? 1 : 0, left: (1 - out) * (inner / 2 - 45) + 10, right: (1 - out) * (inner / 2 - 45) + 10 };
  });
  const numbers = useAnimatedStyle(() => ({ opacity: ramp(clock.value, DETAILS + 0.05, DETAILS + 0.45) }));
  const late = useAnimatedStyle(() => ({ opacity: ramp(clock.value, DETAILS + 0.03, DETAILS + 0.28) * (1 - gone.value), transform: [{ translateY: 12 * gone.value }] }));
  const basis = useAnimatedStyle(() => ({ opacity: ramp(clock.value, DETAILS + 0.03, DETAILS + 0.28) }));

  const [scrollable, setScrollable] = useState(false);
  const release = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (e.nativeEvent.contentOffset.y < -64) onClose();
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'} accessibilityViewIsModal={open} accessibilityElementsHidden={!open} importantForAccessibility={open ? 'yes' : 'no-hide-descendants'}>
      <Animated.View style={[StyleSheet.absoluteFill, veil]}>
        <View style={[StyleSheet.absoluteFill, styles.veil]} />
      </Animated.View>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical
        onScrollEndDrag={release}
        contentContainerStyle={{ paddingTop: top + layout.top, minHeight: '100%', paddingBottom: bottom + 30 }}
        style={StyleSheet.absoluteFill}>
        <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close profile" />
        <View style={[styles.box, { width: box }]} pointerEvents="box-none">
          <Animated.View style={[StyleSheet.absoluteFill, styles.ground, veil]}>
            <LinearGradient colors={['#141416', '#1B1718', '#1E1716']} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={['rgba(24,24,26,0)', 'rgba(24,24,26,0.9)']} start={{ x: 0.2, y: 0 }} end={{ x: 1, y: 0.3 }} style={StyleSheet.absoluteFill} />
          </Animated.View>

          <Animated.View style={[styles.card, { width: inner }, card]}>
            <LinearGradient colors={['#2A3035', '#2E2B2F', '#312B2F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.25 }} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={['rgba(43,43,45,0)', '#2B2B2D', '#28282A']} locations={[0.2, 0.55, 1]} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={['#2B2E38', '#2D2A32', '#352D33']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.band} />
            <Animated.View style={[styles.strip, strip]}>
              <Animated.View style={[styles.stat, { left: 10 }, numbers]} accessible accessibilityLabel={`Longest streak ${player.streak}`}>
                <View style={styles.max}>
                  <Text style={styles.maxTop}>MAX</Text>
                  <Text style={styles.maxLow} numberOfLines={1}>STREAK</Text>
                </View>
                <Text style={styles.number}>{player.streak}</Text>
              </Animated.View>
              <Animated.View style={[styles.stat, { right: 12 }, numbers]} accessible accessibilityLabel={`${player.points} points`}>
                <Icon sf="bolt.fill" ion="flash" size={21} color="#8E8E92" />
                <Text style={[styles.number, { marginLeft: -1 }]}>{player.points}</Text>
              </Animated.View>
            </Animated.View>
            <Text style={styles.name} numberOfLines={1}>
              {player.name}
            </Text>
            <View style={styles.bioLine}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} scrollEnabled={scrollable} onContentSizeChange={(w) => setScrollable(w > inner - 22)} contentContainerStyle={styles.bioInner}>
                <Text style={styles.bio}>
                  @{player.handle} • {player.bio}
                </Text>
              </ScrollView>
              <LinearGradient colors={['rgba(42,42,44,0)', '#2A2A2C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bioFade} pointerEvents="none" />
            </View>
            <View style={styles.meter}>
              <Meter match={player.match} width={inner - 21.6} clock={clock} />
            </View>
            <Animated.Text style={[styles.basis, basis]}>
              Based on <Text style={{ fontWeight: '700' }}>{player.shared} shared votes</Text>
            </Animated.Text>
            <View style={[StyleSheet.absoluteFill, styles.cardRim]} pointerEvents="none" />
          </Animated.View>

          <Animated.View style={[styles.ring, { left: box / 2 - RING_SIZE / 2 }, ring]} pointerEvents="none">
            <Animated.View style={[styles.hole, hole]} />
            <Animated.View style={[styles.face, face]}>
              <Image source={player.face} style={StyleSheet.absoluteFill} contentFit="cover" />
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.tiles, { width: inner }, tiles]}>
            <Tile kind="votes" value={player.votes} width={(inner - 9) / 2} clock={clock} />
            <Tile kind="treeos" value={player.treeos} width={(inner - 9) / 2} clock={clock} />
          </Animated.View>

          <Animated.View style={[styles.actions, { width: inner }, late]}>
            {player === me ? (
              <View style={styles.followSlot}>
                <PressableScale scale={0.94} accessibilityRole="button" accessibilityLabel="Edit profile" style={[styles.follow, styles.following]}>
                  <Text style={styles.followText}>Edit Profile</Text>
                </PressableScale>
              </View>
            ) : (
              <Actions key={player.handle} open={open} />
            )}
          </Animated.View>
        </View>

        <Late clock={clock} gone={gone} order={0}>
          <View style={styles.heading}>
            <Heading size={31.2}>COMPLETED PLAYLISTS</Heading>
          </View>
        </Late>
        <View style={styles.lists}>
          {player.completed.map((list, i) => (
            <Late key={list.id} clock={clock} gone={gone} order={i + 1}>
              <PlaylistCard list={list} />
            </Late>
          ))}
        </View>
      </ScrollView>
      <Animated.View style={[styles.foot, { height: bottom + 26 }, veil]} pointerEvents="none">
        <LinearGradient colors={['rgba(15,15,15,0)', 'rgba(15,15,15,0.9)', tr.bg]} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

/** Comes up from below the screen, and drops back out faster than anything else leaves. */
function Late({ clock, gone, order, children }: { clock: SharedValue<number>; gone: SharedValue<number>; order: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => ({
    opacity: 1 - gone.value ** 2,
    transform: [{ translateY: 180 * (1 - spring(clock.value - DETAILS + 0.02 - order * 0.05, 13.5, 1)) + 620 * gone.value }],
  }));
  return (
    <Animated.View style={style} pointerEvents="box-none">
      {children}
    </Animated.View>
  );
}

function Actions({ open }: { open: boolean }) {
  const [following, setFollowing] = useState(false);
  const [bell, setBell] = useState(false);
  const breath = useSharedValue(0);
  // Follow glows in and out for as long as it is waiting to be pressed.
  const breathing = open && !following;
  useAnimatedReaction(
    () => breathing,
    (now, before) => {
      if (now === before) return;
      if (now) breath.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true));
      else {
        cancelAnimation(breath);
        breath.set(withTiming(0, { duration: 200 }));
      }
    },
    [breathing],
  );
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.055 * breath.value }] }));
  const light = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * breath.value }));
  const bright = useAnimatedStyle(() => ({ opacity: breath.value }));
  return (
    <>
      <PressableScale scale={0.93} onPress={() => setBell(!bell)} accessibilityRole="switch" accessibilityState={{ checked: bell }} accessibilityLabel="Notify me" style={styles.bell}>
        <Icon sf={bell ? 'bell.fill' : 'bell'} ion={bell ? 'notifications' : 'notifications-outline'} size={24} color={bell ? '#FFFFFF' : '#A7A2A3'} />
      </PressableScale>
      <Animated.View style={[styles.followSlot, pulse]}>
        <PressableScale scale={0.94} onPress={() => setFollowing(!following)} accessibilityRole="button" accessibilityLabel={following ? 'Following' : 'Follow'} accessibilityState={{ selected: following }}>
          <View style={[styles.follow, following && styles.following]}>
            {following ? null : (
              <>
                <Animated.View style={[StyleSheet.absoluteFill, styles.halo, light]} />
                <LinearGradient colors={['#1FA6FF', '#0E86FF']} style={[StyleSheet.absoluteFill, styles.pill]} />
                <Animated.View style={[StyleSheet.absoluteFill, bright]}>
                  <LinearGradient colors={['#12C6FF', '#1FA6FF']} style={[StyleSheet.absoluteFill, styles.pill]} />
                </Animated.View>
              </>
            )}
            <Text style={styles.followText}>{following ? 'Following' : 'Follow'}</Text>
          </View>
        </PressableScale>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  veil: { backgroundColor: tr.bg, opacity: 0.94 },
  box: { alignSelf: 'center', height: 461 },
  ground: { borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden' },
  card: { position: 'absolute', left: PAD, top: 25.5, height: 261, borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden' },
  cardRim: { borderRadius: 24, borderCurve: 'continuous', borderWidth: 1, borderColor: 'rgba(255,255,255,0.055)' },
  band: { position: 'absolute', left: 0, right: 0, top: 0, height: 61, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.18)' },
  strip: { position: 'absolute', top: 11, height: 40, borderRadius: 9, borderCurve: 'continuous', backgroundColor: '#19191C', overflow: 'hidden' },
  stat: { position: 'absolute', top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center' },
  max: { width: 44, marginLeft: -2, marginRight: 7, alignItems: 'center' },
  maxTop: { fontSize: 13.4, lineHeight: 13.5, fontWeight: '900', letterSpacing: 0.4, color: '#A3A3A8', transform: [{ scaleX: 1.12 }] },
  maxLow: { fontSize: 9.1, lineHeight: 10.5, fontWeight: '700', letterSpacing: 0.1, color: '#8C8C91' },
  number: { fontFamily: rounded, fontSize: 24.5, lineHeight: 30, fontWeight: '800', color: '#FFFFFF' },
  name: { position: 'absolute', left: 16, right: 16, top: 94, fontSize: 25, lineHeight: 30, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' },
  bioLine: { position: 'absolute', left: 10.8, right: 10.8, top: 128, height: 24 },
  bioInner: { flexGrow: 1, justifyContent: 'center' },
  bio: { fontSize: 17, lineHeight: 23, color: '#707073' },
  bioFade: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 34 },
  meter: { position: 'absolute', left: 10.8, top: 168.5 },
  basis: { position: 'absolute', left: 0, right: 0, top: 240.5, fontSize: 13.4, lineHeight: 17, color: '#6F6F73', textAlign: 'center' },
  ring: { position: 'absolute', top: RING_Y - RING_SIZE / 2, width: RING_SIZE, height: RING_SIZE, borderRadius: RING_SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#464647' },
  hole: { position: 'absolute', width: 87.5, height: 87.5, borderRadius: 44, backgroundColor: '#0D0D0D' },
  face: { width: 77, height: 77, borderRadius: 38.5, overflow: 'hidden' },
  tiles: { position: 'absolute', left: PAD, top: 296.5, flexDirection: 'row', justifyContent: 'space-between' },
  actions: { position: 'absolute', left: PAD, top: 409, height: 43 },
  bell: { width: 57, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#292020' },
  followSlot: { position: 'absolute', alignSelf: 'center' },
  follow: { minWidth: 98, height: 43, borderRadius: 21.5, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  following: { backgroundColor: '#38383B' },
  pill: { borderRadius: 21.5 },
  halo: { borderRadius: 21.5, boxShadow: '0 0 17px 3px rgba(18,130,240,0.55)' },
  followText: { fontSize: 18, lineHeight: 23, fontWeight: '600', color: '#FFFFFF' },
  heading: { marginTop: 20, marginHorizontal: layout.gutter - 8 },
  lists: { marginTop: 22.3, marginHorizontal: layout.gutter, gap: layout.gap },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
