import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Hint } from '@/components/hint';
import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { PressableScale } from '@/components/pressable-scale';
import { LYRICS, SONG } from './data';
import { Progress } from './progress';
import { colors, type } from './theme';
import { useSong } from './use-song';

const MARGIN = 24;
const CARD = 316;

type Props = { saved: boolean; onTick: () => void; onBack: () => void; hint: boolean };

/** The song that is on. Plays by itself, without a sound. */
export function Player({ saved, onTick, onBack, hint }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const song = useSong();
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const scroller = useRef<ScrollViewInstance>(null);

  // Everything under the cover hangs from the bottom edge, and the cover floats in what is left.
  const over = insets.top + 40;
  const under = H - 292;
  const art = Math.min(W - MARGIN * 2, under - over - 24);
  const end = H - 55 + CARD + insets.bottom + 16;
  const line = LYRICS.findLastIndex(([s]) => s <= song.second);

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={colors.wash} locations={[0, 0.52, 1]} style={StyleSheet.absoluteFill} />
      <ScrollView
        ref={scroller}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ height: end }}>
        <View style={[styles.bar, { top: insets.top + 2 }]}>
          <Tool sf="chevron.down" ion="chevron-down" size={24} label="Close" onPress={onBack} weight="medium" />
          <Text style={styles.album}>{SONG.album}</Text>
          <Tool sf="ellipsis" ion="ellipsis-horizontal" size={23} label="More options" weight="medium" />
        </View>

        <View style={[styles.art, { width: art, height: art, left: (W - art) / 2, top: over + (under - over - art) / 2 - 4 }]}>
          <Image source={SONG.cover} style={styles.cover} contentFit="cover" accessibilityLabel={`Cover of ${SONG.album}`} />
        </View>

        <View style={[styles.names, { top: H - 290 }]}>
          {/* The name opens the sheet too: the gallery's home button starts out on top of the tick. */}
          <Pressable style={({ pressed }) => [styles.words, pressed && styles.pressed]} onPress={onTick} accessibilityRole="button" accessibilityLabel={`${SONG.title}, ${SONG.artist}`}>
            <Text style={styles.song} numberOfLines={1}>
              {SONG.title}
            </Text>
            <View style={styles.by}>
              <Icon sf="e.square.fill" ion="information-circle" size={16} color="rgba(255,255,255,0.66)" />
              <Text style={styles.artist}>{SONG.artist}</Text>
            </View>
          </Pressable>
          <PressableScale scale={0.88} hitSlop={12} onPress={onTick} accessibilityRole="button" accessibilityLabel={saved ? 'Saved. Choose playlists' : 'Add to Liked Songs'}>
            <View style={styles.tick}>
              <Animated.View key={saved ? 'on' : 'off'} entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={styles.tickMark}>
                {saved ? (
                  <Icon sf="checkmark.circle.fill" ion="checkmark-circle" size={34.5} color={colors.green} />
                ) : (
                  <Icon sf="plus.circle" ion="add-circle-outline" size={34.5} color={colors.white} />
                )}
              </Animated.View>
            </View>
          </PressableScale>
        </View>

        <Hint show={hint} at={{ x: W - MARGIN - 23, y: H - 287 }} words={{ x: -92, y: -22 }} bend={-0.24} text="tap the tick" />

        <View style={[styles.progress, { top: H - 228 }]}>
          <Progress song={song} width={W - MARGIN * 2} />
        </View>

        <View style={[styles.controls, { top: H - 176 }]}>
          <Tool sf="shuffle" ion="shuffle" size={29} label="Shuffle" on={shuffle} onPress={() => setShuffle((s) => !s)} />
          <Tool sf="backward.end.fill" ion="play-skip-back" size={28} label="Previous" onPress={song.restart} />
          <PressableScale scale={0.94} onPress={song.toggle} style={styles.play} accessibilityRole="button" accessibilityLabel={song.playing ? 'Pause' : 'Play'}>
            <Icon sf={song.playing ? 'pause.fill' : 'play.fill'} ion={song.playing ? 'pause' : 'play'} size={song.playing ? 33 : 29} color="#4F4C45" />
          </PressableScale>
          <Tool sf="forward.end.fill" ion="play-skip-forward" size={28} label="Next" onPress={song.restart} />
          <Tool sf="arrow.rectanglepath" ion="repeat" size={27} turned label="Repeat" on={repeat} onPress={() => setRepeat((r) => !r)} />
        </View>

        <View style={[styles.tools, { top: H - 104 }]}>
          <Tool sf="hifispeaker.2" ion="tv-outline" size={24} label="Play on another device" />
          <View style={styles.right}>
            <Tool sf="square.and.arrow.up" ion="share-outline" size={24} label="Share" />
            <Tool sf="list.bullet.below.rectangle" ion="list" size={22} label="Queue" />
          </View>
        </View>

        <View style={[styles.card, { top: H - 55 }]}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Lyrics</Text>
            <View style={styles.cardTools}>
              <Pressable hitSlop={4} style={styles.round} accessibilityRole="button" accessibilityLabel="Share lyrics">
                <Icon sf="square.and.arrow.up" ion="share-outline" size={20} color={colors.white} weight="medium" />
              </Pressable>
              <Pressable hitSlop={4} style={styles.round} onPress={() => scroller.current?.scrollToEnd()} accessibilityRole="button" accessibilityLabel="Show lyrics">
                <Icon sf="arrow.down.left.and.arrow.up.right" ion="expand" size={17} color={colors.white} weight="semibold" />
              </Pressable>
            </View>
          </View>
          {LYRICS.map(([s, words], i) => (
            <Text key={s} numberOfLines={1} adjustsFontSizeToFit style={[styles.lyric, i <= line && styles.sung]}>
              {words}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Tool({ label, on, turned, onPress, ...icon }: Omit<IconProps, 'color'> & { label: string; on?: boolean; turned?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tool, pressed && styles.pressed]}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityState={on === undefined ? undefined : { selected: on }}
      accessibilityLabel={label}>
      <View style={turned && styles.turned}>
        <Icon {...icon} color={on ? colors.green : colors.white} />
      </View>
      {on ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: MARGIN - 8, right: MARGIN - 8, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  album: { fontFamily: type.heavy, fontSize: 12.5, color: colors.white },
  art: { position: 'absolute', borderRadius: 4, boxShadow: '0 6px 22px rgba(0,0,0,0.26)' },
  cover: { flex: 1, borderRadius: 4 },
  names: { position: 'absolute', left: MARGIN, right: MARGIN, height: 50, flexDirection: 'row', alignItems: 'center' },
  words: { flex: 1, marginRight: 16 },
  song: { fontFamily: type.heavy, fontSize: 24, lineHeight: 28, letterSpacing: -0.3, color: colors.white },
  by: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  artist: { fontFamily: type.regular, fontSize: 16, lineHeight: 21, color: 'rgba(255,255,255,0.72)' },
  tick: { width: 34.5, height: 34.5, marginRight: -2.5 },
  tickMark: { position: 'absolute' },
  progress: { position: 'absolute', left: MARGIN, right: MARGIN },
  controls: { position: 'absolute', left: MARGIN - 8, right: MARGIN - 8, height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  play: { width: 65, height: 65, borderRadius: 32.5, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  tools: { position: 'absolute', left: MARGIN - 8, right: MARGIN - 8, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  right: { flexDirection: 'row', gap: 8 },
  tool: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.green },
  turned: { transform: [{ rotate: '180deg' }] },
  pressed: { opacity: 0.55 },
  card: { position: 'absolute', left: 16, right: 16, height: CARD, borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 16, backgroundColor: colors.lyrics },
  cardHead: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: type.heavy, fontSize: 16, color: colors.white },
  cardTools: { flexDirection: 'row', gap: 12, marginRight: 6 },
  round: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.34)' },
  lyric: { marginTop: 8, fontFamily: type.bold, fontSize: 21, lineHeight: 26, letterSpacing: -0.2, color: 'rgba(0,0,0,0.72)' },
  sung: { color: colors.white },
});
