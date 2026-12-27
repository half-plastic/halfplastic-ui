import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import { memo, useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { genreEmoji, hypeLabel, type Movie } from './data';
import { Glass, GlassCircle } from './glass';
import { ds, font } from './theme';

/** Scroll past this and the card snaps out to fill the screen... */
const EXPAND_AT = 36;
/** ...and back above this it snaps back into a card. */
const COLLAPSE_AT = 6;
/** Pull down this far from the top and let go to dismiss. */
const DISMISS_PULL = -80;
/** On-screen corner radius of a collapsed card. */
const CARD_RADIUS = 24;
const EXPAND_SPRING = { duration: 420, dampingRatio: 1 } as const;
/** How far the details sheet rides up over the bottom of the trailer. */
const OVERLAP = 26;

type Props = {
  movie: Movie;
  index: number;
  width: number;
  height: number;
  cardScale: number;
  cardY: number;
  push: number;
  active: SharedValue<number>;
  expand: SharedValue<number>;
  expanded: SharedValue<boolean>;
  loading: boolean;
  playing: boolean;
  muted: boolean;
  onToggleMute: () => void;
  hyped: boolean;
  onHype: () => void;
  onBook: () => void;
  onClose: () => void;
  onExpandedChange: (expanded: boolean) => void;
};

/**
 * One movie as a full-screen page, drawn scaled down into a card until you
 * scroll into it (see MoviePager). The hero is the trailer, muted and looping.
 */
export const MoviePage = memo(function MoviePage({
  movie,
  index,
  width,
  height,
  cardScale,
  cardY,
  push,
  active,
  expand,
  expanded,
  loading,
  playing,
  muted,
  onToggleMute,
  hyped,
  onHype,
  onBook,
  onClose,
  onExpandedChange,
}: Props) {
  const insets = useSafeAreaInsets();
  const heroH = Math.round(width * 1.28);
  const radiusCollapsed = CARD_RADIUS / cardScale;
  const [more, setMore] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);

  const player = useVideoPlayer(movie.trailer, (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers';
  });
  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [player, playing]);
  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      if (active.get() !== index) return;
      const y = e.contentOffset.y;
      if (!expanded.get() && y > EXPAND_AT) {
        expanded.set(true);
        expand.set(withSpring(1, EXPAND_SPRING));
        scheduleOnRN(onExpandedChange, true);
      } else if (expanded.get() && y < COLLAPSE_AT) {
        expanded.set(false);
        expand.set(withSpring(0, EXPAND_SPRING));
        scheduleOnRN(onExpandedChange, false);
      }
    },
    onEndDrag: (e) => {
      if (!expanded.get() && e.contentOffset.y < DISMISS_PULL) scheduleOnRN(onClose);
    },
  });

  const pageStyle = useAnimatedStyle(() => {
    const a = active.get();
    const e = expand.get();
    const mine = a === index ? e : 0;
    const s = cardScale + (1 - cardScale) * mine;
    return {
      borderRadius: radiusCollapsed + (DISPLAY_CORNER_RADIUS - radiusCollapsed) * mine,
      transform: [
        { translateX: a === index ? 0 : Math.sign(index - a) * e * push },
        { translateY: cardY * (1 - mine) },
        { scale: s },
      ],
    };
  });
  const buttonsStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return { transform: [{ translateY: interpolate(e, [0, 1], [16, insets.top + 2]) }] };
  });
  const headerBgStyle = useAnimatedStyle(() => ({ opacity: active.get() === index ? expand.get() : 0 }));
  const titleStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return { opacity: interpolate(e, [0.5, 1], [0, 1], 'clamp'), transform: [{ translateY: interpolate(e, [0, 1], [6, 0]) }] };
  });
  const langStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return { opacity: interpolate(e, [0, 0.4], [1, 0], 'clamp') };
  });
  const barStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return { bottom: interpolate(e, [0, 1], [14, insets.bottom + 4]) };
  });

  const date = movie.releasing ?? `${movie.year}`;
  const buzz = [
    { emoji: '🎬', title: `From ${movie.director}`, body: movie.tagline ?? `A ${movie.genres[0]?.toLowerCase()} film made for the biggest screen you can find.` },
    ...(movie.rating
      ? [{ emoji: '⭐', title: `Rated ${movie.rating}/10`, body: `${movie.votes.toLocaleString('en-IN')} viewers on TMDB have rated it so far.` }]
      : []),
    { emoji: '🍿', title: movie.tags[0], body: `${movie.runtime ?? 'A lot'} of ${movie.genres.slice(0, 2).join(' & ').toLowerCase()}. Grab the big popcorn.` },
  ];

  return (
    <Animated.View style={[styles.page, { width, height }, pageStyle]}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 + insets.bottom }}>
        {/* trailer */}
        <View style={{ height: heroH }}>
          <VideoView
            player={player}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            nativeControls={false}
            allowsPictureInPicture={false}
            onFirstFrameRender={() => setFirstFrame(true)}
          />
          {/* The poster sits over the video (a video layer ignores opacity)
              and dissolves once the trailer's first frame is up. */}
          {!firstFrame && (
            <Animated.View exiting={FadeOut.duration(350)} style={StyleSheet.absoluteFill} pointerEvents="none">
              <Image source={movie.poster} style={StyleSheet.absoluteFill} contentFit="cover" />
            </Animated.View>
          )}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0)']}
            style={styles.heroTopShade}
          />
          <View style={[styles.heroControls, { bottom: OVERLAP + 14 }]}>
            <GlassCircle size={36} onPress={onToggleMute} label={muted ? 'Unmute' : 'Mute'}>
              <Icon
                sf={muted ? 'speaker.slash.fill' : 'speaker.wave.2.fill'}
                ion={muted ? 'volume-mute' : 'volume-high'}
                size={15}
                color={ds.text}
              />
            </GlassCircle>
            <Glass
              style={styles.trailerBtn}
              label="Watch full trailer"
              onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${movie.youtube}`)}>
              <View style={styles.row}>
                <Icon sf="play.fill" ion="play" size={12} color={ds.text} />
                <Text style={styles.trailerText}>Watch full trailer</Text>
              </View>
            </Glass>
          </View>
        </View>

        {/* details sheet */}
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <Text style={styles.title}>{movie.title}</Text>
          <Text style={styles.meta}>
            {movie.certificate} | {movie.language}
            {movie.dubs.length ? ` +${movie.dubs.length} more` : ''}{movie.runtime ? ` | ${movie.runtime}` : ''}
          </Text>
          <Text style={styles.metaMuted}>
            {movie.releasing ? `Releasing on ${movie.releasing}` : `In cinemas · ${movie.genres.slice(0, 2).join(', ')}`}
          </Text>

          <View style={styles.hypeRow}>
            <Text style={styles.hypeText}>{hypeLabel(movie.hype + (hyped ? 1 : 0))} fans are hyped!</Text>
            <Pressable onPress={onHype} style={[styles.joinHype, hyped && styles.joinHypeOn]}>
              <Icon sf={hyped ? 'flame.fill' : 'flame'} ion={hyped ? 'flame' : 'flame-outline'} size={13} color={hyped ? ds.hype : ds.text} />
              <Text style={[styles.joinHypeText, hyped && { color: ds.hype }]}>{hyped ? 'Hyped!' : 'Join the Hype'}</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => setMore((v) => !v)}>
            <Text style={styles.overview} numberOfLines={more ? undefined : 3}>
              {movie.overview}
            </Text>
            <Text style={styles.viewMore}>{more ? 'View less' : 'View more'}</Text>
          </Pressable>

          <View style={styles.genres}>
            {movie.genres.map((g) => (
              <Pressable key={g} style={styles.genre} accessibilityRole="button" accessibilityLabel={g}>
                <Text style={styles.genreText}>
                  {genreEmoji[g] ?? '🎞️'} {g}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.h2}>Buzz around this movie</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
          {buzz.map((b) => (
            <View key={b.title} style={styles.buzz}>
              <Text style={styles.buzzEmoji}>{b.emoji}</Text>
              <Text style={styles.buzzTitle} numberOfLines={2}>
                {b.title}
              </Text>
              <Text style={styles.buzzBody} numberOfLines={4}>
                {b.body}
              </Text>
            </View>
          ))}
        </ScrollView>

        <Text style={styles.h2}>Cast and crew</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.hList, { gap: 22 }]}>
          {movie.cast.map((c) => (
            <Pressable key={c.name} style={styles.cast} accessibilityRole="button" accessibilityLabel={c.name}>
              <Image source={c.photo} style={styles.castPhoto} contentFit="cover" />
              <View style={{ width: 96 }}>
                <Text style={styles.castName} numberOfLines={2}>
                  {c.name}
                </Text>
                <Text style={styles.castRole} numberOfLines={1}>
                  {c.role}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.h2}>Posters and wallpapers</Text>
        <View style={styles.posters}>
          <Image source={movie.poster} style={[styles.posterBig, { height: (width - 40) * 1.12 }]} contentFit="cover" />
          <Image source={movie.backdrop} style={[styles.posterWide, { height: (width - 40) * 0.5 }]} contentFit="cover" />
        </View>
      </Animated.ScrollView>

      {loading && (
        <Animated.View exiting={FadeOut.duration(260)} style={[StyleSheet.absoluteFill, styles.skeleton]} pointerEvents="none">
          <Image source={movie.poster} style={{ width, height: heroH }} contentFit="cover" />
          <View style={styles.skeletonBody}>
            <View style={[styles.bone, { width: '60%', height: 22 }]} />
            <View style={[styles.bone, { width: '45%' }]} />
            <View style={[styles.bone, { width: '35%' }]} />
            <View style={[styles.bone, { width: '90%', marginTop: 18 }]} />
            <View style={[styles.bone, { width: '80%' }]} />
          </View>
        </Animated.View>
      )}

      {/* header: buttons over the trailer, then a title bar once it fills the screen */}
      <Animated.View pointerEvents="none" style={[styles.headerBg, { height: insets.top + 56 }, headerBgStyle]}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: ds.bg }]} />
      </Animated.View>
      <Animated.View style={[styles.buttons, buttonsStyle]} pointerEvents="box-none">
        <GlassCircle onPress={onClose} label="Close" appearDelay={loading ? 260 : -1}>
          <Icon sf="chevron.down" ion="chevron-down" size={17} color={ds.text} weight="semibold" />
        </GlassCircle>
        <View style={styles.headerMid} pointerEvents="box-none">
          <Animated.View style={langStyle}>
            <Glass style={styles.lang} label="Trailer language" appearDelay={loading ? 320 : -1}>
              <View style={styles.row}>
                <Icon sf="waveform" ion="pulse" size={13} color={ds.text} />
                <Text style={styles.langText}>{movie.language}</Text>
                <Icon sf="chevron.down" ion="chevron-down" size={9} color={ds.text} weight="semibold" />
              </View>
            </Glass>
          </Animated.View>
          <Animated.Text style={[styles.headerTitle, titleStyle]} numberOfLines={1} pointerEvents="none">
            {movie.title}
          </Animated.Text>
        </View>
        <GlassCircle label="Share" appearDelay={loading ? 380 : -1}>
          <Icon sf="square.and.arrow.up" ion="share-outline" size={16} color={ds.text} weight="medium" />
        </GlassCircle>
      </Animated.View>

      {/* book bar */}
      <Animated.View style={[styles.bar, !movie.releasing && styles.barSolo, barStyle]}>
        <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, styles.barTint]} />
        {movie.releasing && (
          <Animated.View entering={FadeIn} style={{ flex: 1 }}>
            <Text style={styles.barLabel}>Releasing on</Text>
            <Text style={styles.barDate}>{date}</Text>
          </Animated.View>
        )}
        <Pressable onPress={onBook} style={[styles.book, !movie.releasing && { flex: 1 }]}>
          <Text style={styles.bookText}>Book tickets</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  page: { backgroundColor: ds.bg, overflow: 'hidden', borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroTopShade: { position: 'absolute', left: 0, right: 0, top: 0, height: 140 },
  heroControls: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trailerBtn: { height: 36, borderRadius: 18, paddingHorizontal: 14 },
  trailerText: { color: ds.text, fontFamily: font.medium, fontSize: 13.5 },
  sheet: {
    marginTop: -OVERLAP,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: ds.bg,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  grabber: {
    position: 'absolute',
    top: 9,
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3A3940',
  },
  title: { color: ds.text, fontFamily: font.semibold, fontSize: 27, lineHeight: 32 },
  meta: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 15.5, marginTop: 6 },
  metaMuted: { color: ds.textMuted, fontFamily: font.regular, fontSize: 15, marginTop: 4 },
  hypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: ds.border,
  },
  hypeText: { color: ds.hype, fontFamily: font.regular, fontSize: 14.5 },
  joinHype: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: ds.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: ds.borderHi,
  },
  joinHypeOn: { backgroundColor: 'rgba(242,169,59,0.12)', borderColor: 'rgba(242,169,59,0.5)' },
  joinHypeText: { color: ds.text, fontFamily: font.medium, fontSize: 13.5 },
  overview: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 15.5, lineHeight: 22, marginTop: 16 },
  viewMore: { color: ds.text, fontFamily: font.medium, fontSize: 15, marginTop: 2 },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  genre: { height: 28, paddingHorizontal: 10, borderRadius: 8, backgroundColor: ds.surface, justifyContent: 'center' },
  genreText: { color: ds.text, fontFamily: font.regular, fontSize: 12.5 },
  h2: { color: ds.text, fontFamily: font.semibold, fontSize: 19, marginLeft: 20, marginTop: 34, marginBottom: 14 },
  hList: { paddingHorizontal: 20, gap: 12 },
  buzz: {
    width: 196,
    minHeight: 190,
    padding: 16,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: ds.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: ds.border,
  },
  buzzEmoji: { fontSize: 28 },
  buzzTitle: { color: ds.text, fontFamily: font.semibold, fontSize: 15.5, lineHeight: 19, marginTop: 14 },
  buzzBody: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 13, lineHeight: 17, marginTop: 6 },
  cast: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  castPhoto: { width: 50, height: 50, borderRadius: 25, backgroundColor: ds.surface },
  castName: { color: ds.text, fontFamily: font.medium, fontSize: 14, lineHeight: 17 },
  castRole: { color: ds.textMuted, fontFamily: font.regular, fontSize: 12, marginTop: 2 },
  posters: { paddingHorizontal: 20, gap: 10 },
  posterBig: { width: '100%', borderRadius: 16, borderCurve: 'continuous' },
  posterWide: { width: '100%', borderRadius: 16, borderCurve: 'continuous' },
  skeleton: { backgroundColor: ds.bg },
  skeletonBody: {
    marginTop: -OVERLAP,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: ds.bg,
    padding: 20,
    paddingTop: 30,
    gap: 10,
  },
  bone: { height: 13, borderRadius: 6, backgroundColor: ds.skeleton },
  headerBg: { position: 'absolute', left: 0, right: 0, top: 0 },
  buttons: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerMid: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 40 },
  lang: { height: 34, borderRadius: 17, paddingHorizontal: 12 },
  langText: { color: ds.text, fontFamily: font.medium, fontSize: 13.5 },
  headerTitle: {
    position: 'absolute',
    left: 8,
    right: 8,
    textAlign: 'center',
    color: ds.text,
    fontFamily: font.semibold,
    fontSize: 17,
  },
  bar: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingLeft: 18,
    borderRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  barSolo: { paddingLeft: 8 },
  barTint: { backgroundColor: 'rgba(36,35,40,0.7)' },
  barLabel: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 12.5 },
  barDate: { color: ds.text, fontFamily: font.semibold, fontSize: 17, marginTop: 1 },
  book: {
    height: 46,
    paddingHorizontal: 26,
    borderRadius: 23,
    backgroundColor: ds.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookText: { color: '#111', fontFamily: font.semibold, fontSize: 16 },
});
