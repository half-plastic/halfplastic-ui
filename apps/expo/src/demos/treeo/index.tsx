import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { me, players, playlists, type Player } from './data';
import { Hint } from '@/components/hint';
import { Header } from './header';
import { Placeholder } from './panel';
import { PlayersPanel } from './players-panel';
import { Heading, PlaylistCard, Rising } from './playlists';
import { Profile } from './profile';
import { ReactionsPanel } from './reactions-panel';
import { StreakPanel } from './streak-panel';
import { TabBar } from './tab-bar';
import { LAUNCH, layout, tr } from './theme';

/** Long enough for the slowest part of a profile to have settled. */
const PROFILE_END = 2;
/** How far below the safe area the list's own edge is, out of sight behind the header. */
const TUCK = 70;
const linear = (seconds: number) => ({ duration: seconds * 1000, easing: Easing.linear });

/**
 * Treeo's first seconds. One clock runs from the black screen on, and
 * everything on the page reads its place off it: emoji rock in empty panels,
 * the panels fill, and the playlists spring up from below.
 */
export function TreeoScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const half = (width - 2 * layout.gutter - layout.gap) / 2;

  const [run, setRun] = useState(0);
  const clock = useSharedValue(0);
  const dark = useSharedValue(0);
  const scroll = useRef<Animated.ScrollView>(null);

  useEffect(() => {
    // The first time, the gallery's own push has to finish before anything is worth watching.
    clock.set(withDelay(run === 0 ? 380 : 0, withTiming(LAUNCH.end, linear(LAUNCH.end))));
    dark.set(0);
    return () => cancelAnimation(clock);
  }, [run, clock, dark]);

  const restart = useCallback(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    clock.set(0);
    setRun((r) => r + 1);
  }, [clock]);
  const replay = () => {
    dark.set(
      withTiming(1, linear(0.09), (done) => {
        if (done) scheduleOnRN(restart);
      }),
    );
  };

  const [player, setPlayer] = useState<Player>(players[4]);
  const [open, setOpen] = useState(false);
  const [met, setMet] = useState(false);
  const since = useSharedValue(0);
  const gone = useSharedValue(1);
  const pick = useCallback((next: Player) => {
    setPlayer(next);
    setMet(true);
    setOpen(true);
  }, []);
  useEffect(() => {
    if (!open) return;
    since.set(0);
    gone.set(0);
    since.set(withTiming(PROFILE_END, linear(PROFILE_END)));
  }, [open, since, gone]);
  const close = useCallback(() => {
    setOpen(false);
    gone.set(withTiming(1, linear(0.155)));
  }, [gone]);

  const page = useAnimatedStyle(() => ({ opacity: clock.value >= LAUNCH.head ? 1 - dark.value : 0 }));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Animated.View style={[StyleSheet.absoluteFill, page]} accessibilityElementsHidden={open} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>
        <Animated.ScrollView
          ref={scroll}
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          // It starts behind the header, below the status bar: reaching under that, iOS would blur the header's pattern.
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: insets.top + TUCK }}
          contentContainerStyle={{ paddingTop: layout.top - TUCK, paddingHorizontal: layout.gutter, paddingBottom: insets.bottom + 72 }}>
          <View style={styles.panels}>
            <PlayersPanel key={`players-${run}`} width={half} clock={clock} onPick={pick} />
            <ReactionsPanel key={`reactions-${run}`} width={half} clock={clock} />
          </View>
          <View style={styles.streak}>
            <StreakPanel width={width - 2 * layout.gutter} clock={clock} />
          </View>
          {/* The rows are full, so it comes from the room beside the streak, through the gap between the panels. */}
          <Hint show={!met} after={4200} on="dark" at={{ x: layout.gutter + half * 0.86, y: layout.top - TUCK + layout.panel + 2 }} words={{ x: width - 80 - layout.gutter - half * 0.86, y: 51 }} bend={0.34} text="tap here" />
          <View style={[styles.notes, { top: 453 - TUCK }]} pointerEvents="none">
            <Placeholder emoji="🎶" clock={clock} until={LAUNCH.content + 0.27} size={42} strength={0.62} />
          </View>
          <Rising clock={clock} order={0}>
            <View style={styles.heading}>
              <Heading size={34.1}>FEATURED PLAYLISTS</Heading>
            </View>
          </Rising>
          <View style={styles.lists}>
            {playlists.map((list, i) => (
              <Rising key={list.id} clock={clock} order={Math.min(i + 1, 4)}>
                <PlaylistCard list={list} />
              </Rising>
            ))}
          </View>
        </Animated.ScrollView>
        <Header run={run} top={insets.top} width={width} onReplay={replay} onMe={() => pick(me)} />
        <TabBar width={width} bottom={insets.bottom} onPlay={() => scroll.current?.scrollTo({ y: 0, animated: true })} />
      </Animated.View>
      <Profile player={player} clock={since} gone={gone} open={open} top={insets.top} bottom={insets.bottom} width={width} onClose={close} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tr.bg, overflow: 'hidden' },
  // The stickers hang over the panel below.
  panels: { flexDirection: 'row', gap: layout.gap, zIndex: 1 },
  streak: { marginTop: layout.gap - 0.3 },
  notes: { position: 'absolute', left: 0, right: 0, height: 50 },
  heading: { marginTop: 17.5, marginHorizontal: -8 },
  lists: { marginTop: 17, gap: layout.gap },
});
