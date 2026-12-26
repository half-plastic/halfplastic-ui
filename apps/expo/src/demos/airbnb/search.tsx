import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Haze, RoundButton, T } from './bits';
import { guestsText, stayText, whereText, type GuestKind, type RegionId, type Trip } from './data';
import { ab, at, clamp, mix, OPEN, ramp, rubber } from './theme';
import type { Search as Motion, Section } from './use-search';
import { When, WHEN_FOOT, WHEN_HEAD } from './when';
import { Where, type Recent } from './where';
import { Who } from './who';

/** Pull the cards down this far, or this fast, and they fold up. */
const DROP = 90;
const FLICK = 700;

interface Props {
  motion: Motion;
  /** What the pill says, and what is being picked. */
  trip: Trip;
  draft: Trip;
  recents: Recent[];
  onRegion: (id: RegionId) => void;
  onPlace: (name: string, region: RegionId) => void;
  onRecent: (recent: Recent) => void;
  onDay: (day: number) => void;
  onGuests: (kind: GuestKind, by: 1 | -1) => void;
  onClear: () => void;
  onSearch: () => void;
  onClose: (velocity?: number) => void;
}

/**
 * The pill, the three cards it opens into and everything around them. The pill
 * is the first card, folded up: there is only ever one white box on the way
 * from the one to the other.
 */
export function Search({ motion, trip, draft, recents, onRegion, onPlace, onRecent, onDay, onGuests, onClear, onSearch, onClose }: Props) {
  const { screen, stage, open, drag, pulling, tap, frames, heights, unfold, shares } = motion;
  const [kind, setKind] = useState<'Stays' | 'Experiences'>('Stays');
  const up = stage !== 'pill';

  /* Behind the cards: the home goes out of focus and turns pale, a little less while the cards are pulled down. */
  const cover = useDerivedValue(() => clamp(open.get(), 0, 1) * (1 - 0.45 * ramp(drag.get(), 0, 260)));
  const haze = useDerivedValue(() => cover.get() * 62);
  const veil = useAnimatedStyle(() => ({ opacity: cover.get() * 0.76 }));
  const tabs = useAnimatedStyle(() => ({ opacity: ramp(open.get(), 0.08, 0.5), transform: [{ translateY: (open.get() - 1) * 41 }] }));
  const footerHeight = screen.bottom + at.footer;
  const footer = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.get()) * footerHeight }] }));

  /* Pulling the cards down. */
  const scroll = useNativeGesture({});
  const scrollY = useSharedValue(0);
  const onList = useSharedValue(false);
  const from = useSharedValue(0);
  const held = useSharedValue(0);
  const pull = usePanGesture({
    enabled: stage === 'card',
    simultaneousWith: scroll,
    activeOffsetY: [-8, 8],
    failOffsetX: [-14, 14],
    onBegin: (e) => {
      'worklet';
      pulling.set(false);
      const f = frames.get()[1];
      onList.set(shares[1].get() > 0.5 && e.absoluteY > f.y + WHEN_HEAD && e.absoluteY < f.y + f.h - WHEN_FOOT);
    },
    onActivate: (e) => {
      'worklet';
      pulling.set(true);
      from.set(e.translationY);
      held.set(drag.get());
    },
    onUpdate: (e) => {
      'worklet';
      // Over the calendar the finger scrolls first; at its top the pull goes to the cards.
      if (onList.get() && (scrollY.get() > 0.5 || (e.translationY < from.get() && held.get() === 0))) {
        from.set(e.translationY);
        return;
      }
      const y = held.get() + e.translationY - from.get();
      drag.set(rubber(y, y > 0 ? 340 : 60));
    },
    onDeactivate: (e) => {
      'worklet';
      const y = drag.get();
      const away = y > 4 && e.velocityY > -FLICK && (y > DROP || e.velocityY > FLICK);
      if (away) scheduleOnRN(onClose, Math.min(e.velocityY, 1200) * 0.3);
      else drag.set(withSpring(0, { ...OPEN, velocity: y > 0 ? e.velocityY * 0.3 : 0 }));
    },
  });
  const pulled = useAnimatedStyle(() => {
    const y = drag.get();
    return { transform: [{ translateY: y }, { scale: 1 - 0.05 * ramp(y, 0, 260) }] };
  });

  // These two keep their identity, so that the calendar isn't drawn again for every guest.
  const day = useCallback((d: number) => !pulling.get() && onDay(d), [onDay, pulling]);
  const guest = useCallback((kind: GuestKind, by: 1 | -1) => !pulling.get() && onGuests(kind, by), [onGuests, pulling]);

  const stay = stayText(draft.stay);
  const guests = guestsText(draft.guests);
  const chosen = trip.region !== 'flexible' || trip.place !== null;
  const details = `${chosen ? '' : 'Anywhere · '}${stayText(trip.stay) ?? 'Any week'} · ${guestsText(trip.guests) ?? 'Add guests'}`;
  const wide = screen.width - at.cardInset * 2;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View style={StyleSheet.absoluteFill} pointerEvents={up ? 'auto' : 'none'}>
        <Haze amount={haze} />
        <Animated.View style={[StyleSheet.absoluteFill, styles.veil, veil]} />
        <Pressable haptic={false} accessible={false} onPress={() => onClose()} style={StyleSheet.absoluteFill} />
      </View>

      <Animated.View style={[styles.tabs, { top: screen.top + at.tabs }, tabs]} pointerEvents={stage === 'card' ? 'box-none' : 'none'} accessibilityElementsHidden={stage !== 'card'}>
        {(['Stays', 'Experiences'] as const).map((k) => (
          <Pressable key={k} onPress={() => setKind(k)} hitSlop={8} accessibilityRole="tab" accessibilityState={{ selected: k === kind }}>
            <T size={16} weight="semibold" line={22} color={k === kind ? ab.text : ab.soft}>
              {k}
            </T>
            {k === kind ? <View style={styles.under} /> : null}
          </Pressable>
        ))}
        <RoundButton label="Close" size={32} icon={{ sf: 'xmark', ion: 'close', size: 12, weight: 'semibold' }} onPress={() => onClose()} style={styles.close} />
      </Animated.View>

      <Animated.View style={[styles.footer, { height: footerHeight }, footer]} pointerEvents={stage === 'card' ? 'auto' : 'none'} accessibilityElementsHidden={stage !== 'card'}>
        <Pressable onPress={onClear} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear all">
          <T size={16} weight="semibold" style={styles.clear}>
            Clear all
          </T>
        </Pressable>
        <Pressable onPress={onSearch} style={({ pressed }) => [styles.search, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Search">
          <LinearGradient colors={ab.search} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={StyleSheet.absoluteFill} />
          <Icon sf="magnifyingglass" ion="search" size={19} weight="semibold" color="#FFFFFF" />
          <T size={16} weight="semibold" color="#FFFFFF">
            Search
          </T>
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={pull}>
        <Animated.View style={[StyleSheet.absoluteFill, pulled]} pointerEvents="box-none" collapsable={false}>
          <Card index={0} motion={motion} row={{ label: 'Where', value: whereText(draft) }}>
            <PillWords motion={motion} title={chosen ? whereText(trip) : 'Where to?'} details={details} onPress={unfold} />
            <Where search={motion} region={draft.region} place={draft.place} recents={recents} onRegion={tap(onRegion)} onPlace={onPlace} onRecent={onRecent} />
          </Card>
          <Card index={1} motion={motion} row={{ label: 'When', value: stay ?? (kind === 'Stays' ? 'Any week' : 'Add dates') }}>
            <Body motion={motion} index={1}>
              <When width={wide} height={heights[1]} stay={draft.stay} onDay={day} scroll={scroll} scrollY={scrollY} />
            </Body>
          </Card>
          <Card index={2} motion={motion} row={{ label: 'Who', value: guests ?? 'Add guests' }}>
            <Body motion={motion} index={2}>
              <Who width={wide} height={heights[2]} guests={draft.guests} onGuests={guest} />
            </Body>
          </Card>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/** One white box: a row while another card is open, a page when it is. */
function Card({ index, motion, row, children }: { index: Section; motion: Motion; row: { label: string; value: string }; children: ReactNode }) {
  const { frames, full, open, shares, fades, stage, section, show, tap } = motion;
  const share = shares[index];
  const arrive = index === 1 ? fades.when : fades.who;
  const box = useAnimatedStyle(() => {
    const f = frames.get()[index];
    const lift = ramp(open.get(), 0, 0.35);
    const e = share.get();
    return {
      left: f.x,
      top: f.y,
      width: f.w,
      height: f.h,
      borderRadius: f.r,
      opacity: index === 0 ? 1 : arrive.get(),
      // Filling the screen it covers the other two; folding up, they come along on top.
      zIndex: index === 0 && full.get() > 0.001 ? 3 : index === 0 ? 1 : 2,
      shadowOpacity: mix(lift, 0.1, mix(e, 0.1, 0.24)),
      shadowRadius: mix(lift, 10, mix(e, 8, 13)),
      shadowOffset: { width: 0, height: mix(lift, 3, mix(e, 3, 7)) },
    };
  });
  const clip = useAnimatedStyle(() => ({ borderRadius: frames.get()[index].r }));
  const words = useAnimatedStyle(() => ({ opacity: (index === 0 ? fades.body.get() : 1) * (1 - ramp(share.get(), 0, 0.4)) }));
  const row_ = stage === 'card' && section !== index;
  return (
    <Animated.View style={[styles.card, box]} pointerEvents={index === 0 || stage === 'card' ? 'auto' : 'none'} accessibilityElementsHidden={index !== 0 && stage !== 'card'}>
      <Animated.View style={[styles.clip, clip]}>
        {children}
        <Animated.View style={[styles.row, words]} pointerEvents={row_ ? 'auto' : 'none'} accessibilityElementsHidden={!row_}>
          <Pressable onPress={tap(() => show(index))} style={styles.rowIn} accessibilityRole="button" accessibilityLabel={`${row.label}: ${row.value}`}>
            <T weight="medium" color={ab.soft}>
              {row.label}
            </T>
            <T weight="semibold" style={styles.value}>
              {row.value}
            </T>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

/** What a card shows once it is the open one. */
function Body({ motion, index, children }: { motion: Motion; index: 1 | 2; children: ReactNode }) {
  const share = motion.shares[index];
  const style = useAnimatedStyle(() => ({ opacity: ramp(share.get(), 0.3, 0.95) }));
  const on = motion.stage === 'card' && motion.section === index;
  return (
    <Animated.View style={[styles.body, style]} pointerEvents={on ? 'auto' : 'none'} accessibilityElementsHidden={!on}>
      {children}
    </Animated.View>
  );
}

function PillWords({ motion, title, details, onPress }: { motion: Motion; title: string; details: string; onPress: () => void }) {
  const on = motion.stage === 'pill';
  const style = useAnimatedStyle(() => ({ opacity: motion.fades.pill.get() }));
  return (
    <Animated.View style={[styles.pill, { width: motion.screen.width - at.margin - at.pillRight }, style]} pointerEvents={on ? 'auto' : 'none'} accessibilityElementsHidden={!on}>
      <Pressable onPress={onPress} style={styles.pillIn} accessibilityRole="search" accessibilityLabel={`${title} ${details}`}>
        <Icon sf="magnifyingglass" ion="search" size={22} weight="semibold" color={ab.text} />
        <View style={styles.pillText}>
          <T weight="medium" line={18}>
            {title}
          </T>
          <T size={12} line={16} color={ab.soft}>
            {details}
          </T>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  veil: { backgroundColor: ab.veil },
  tabs: { position: 'absolute', left: 0, right: 0, height: 34, flexDirection: 'row', justifyContent: 'center', gap: 24 },
  under: { height: 2, marginTop: 1, backgroundColor: ab.text },
  close: { position: 'absolute', left: 20, top: -3.5 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: at.margin,
    paddingTop: 16,
    backgroundColor: ab.page,
    borderTopWidth: 1,
    borderTopColor: ab.hair,
  },
  clear: { textDecorationLine: 'underline', marginTop: 13.5 },
  search: { height: 48, width: 117, borderRadius: 8, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pressed: { opacity: 0.88 },
  card: { position: 'absolute', backgroundColor: ab.page, borderCurve: 'continuous', shadowColor: '#000000' },
  clip: { flex: 1, overflow: 'hidden', borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.07)' },
  row: { position: 'absolute', left: 0, right: 0, top: 0, height: at.row },
  rowIn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingHorizontal: 20 },
  value: { flexShrink: 1 },
  body: { position: 'absolute', left: 0, top: 0 },
  pill: { position: 'absolute', left: 0, top: 0, height: at.pillHeight },
  pillIn: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 19, gap: 15 },
  pillText: { flex: 1, paddingRight: 16 },
});
