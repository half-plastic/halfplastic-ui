import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withSpring, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { GALLERY, KINDS, type Place } from './data';
import type { Camera } from './map';
import { Sticker } from './sticker';
import { CARD_H, CARD_TIP, clamp, FLIP, GROW, mix, PIN, PIN_TIP, pinAt, pl, spring, type Screen } from './theme';

export const CARD_SIDE = 26;
const TALL_SIDE = 16;
const INSET = 10;
const FOOT = 74;
const GALLERY_H = 104;
const ABOUT_TOP = 120;
const ABOUT_SHORT = 84;
const GALLERY_TOP = 226;

/** Top of the card when it is open, before Show more. */
export function cardTop(height: number) {
  'worklet';
  return (height - CARD_H) / 2 - 9;
}

type Frame = { left: number; top: number; width: number; height: number; radius: number; scale: number; opacity: number };

/** One side of the card, turned by `deg`. It is only drawn while it faces you. */
function face(f: Frame, deg: number, open: number, pressed: number) {
  'worklet';
  const p = clamp(open, 0, 1);
  return {
    left: f.left,
    top: f.top,
    width: f.width,
    height: f.height,
    opacity: Math.cos((deg * Math.PI) / 180) > 0 ? f.opacity : 0,
    transform: [
      { perspective: 1100 },
      { rotateZ: `${(-4.5 * Math.sin(Math.PI * p)).toFixed(3)}deg` },
      { rotateY: `${deg.toFixed(3)}deg` },
      { scale: 1 - 0.015 * pressed },
    ],
  };
}

type CardProps = {
  place: Place;
  camera: Camera;
  screen: Screen;
  open: SharedValue<number>;
  /** Half-turns: even is the photo, odd is the text. It can be dragged round either way. */
  turn: SharedValue<number>;
  more: SharedValue<number>;
  chips: SharedValue<number>;
  active: boolean;
};

/**
 * A place's card. At `open` 0 it lies exactly on the pin (same circle, same
 * photo, same point underneath), and its frame is worked out from wherever
 * the pin is at that moment, so it can open and close while the map moves.
 *
 * The two faces are separate views, each turned by itself inside a flat
 * wrapper of its own: the wrapper stops iOS sorting the half that leans back
 * behind the map, and nothing above them is ever scaled, which would blur them.
 */
export function PlaceCard({ place, camera, screen, open, turn, more, chips, active }: CardProps) {
  const { x, y } = place;
  const cardW = screen.width - CARD_SIDE * 2;
  const photoW = cardW - INSET * 2;
  const photoH = CARD_H - INSET - FOOT;

  const [tall, setTall] = useState(false);
  const [back, setBack] = useState(false);
  const [liked, setLiked] = useState(false);
  const aboutH = useSharedValue(190);
  const noteH = useSharedValue(54);
  const from = useSharedValue(0);
  const dragging = useSharedValue(false);
  const pressed = useSharedValue(0);

  // Worked out once a frame, here and nowhere else. It has to be a derived value:
  // a style that called a helper for this wouldn't know which values it depends on.
  const frame = useDerivedValue(() => {
    const p = open.get();
    const m = more.get();
    const pin = pinAt(x, y, camera.x.get(), camera.y.get(), camera.zoom.get(), screen);
    const size = PIN * pin.scale;
    const tallH = ABOUT_TOP + aboutH.get() + 22 + GALLERY_H + 30 + noteH.get() + 72;
    const width = mix(cardW, screen.width - TALL_SIDE * 2, m);
    const height = mix(CARD_H, tallH, m);
    const top = mix(cardTop(screen.height), (screen.height - tallH) / 2 + 10, m);
    return {
      left: mix(pin.x - size / 2, (screen.width - width) / 2, p),
      top: mix(pin.y - size / 2, top, p),
      width: Math.max(1, mix(size, width, p)),
      height: Math.max(1, mix(size, height, p)),
      radius: mix(size / 2, 38, clamp(p, 0, 1)),
      scale: pin.scale,
      opacity: p > 0.02 ? 1 : 0,
    };
  });

  const front = useAnimatedStyle(() => face(frame.get(), turn.get() * 180, open.get(), pressed.get()));
  const behind = useAnimatedStyle(() => face(frame.get(), turn.get() * 180 + 180, open.get(), pressed.get()));

  const body = useAnimatedStyle(() => ({ borderRadius: frame.get().radius }));
  const window = useAnimatedStyle(() => {
    const p = clamp(open.get(), 0, 1);
    const f = frame.get();
    const inset = mix(4 * f.scale, INSET, p);
    return { left: inset, right: inset, top: inset, bottom: mix(4 * f.scale, FOOT, p), borderRadius: Math.max(0, f.radius - inset) };
  });
  // The photo itself is laid out once, at full size, and only scaled to cover its window.
  const photo = useAnimatedStyle(() => {
    const p = clamp(open.get(), 0, 1);
    const f = frame.get();
    const inset = mix(4 * f.scale, INSET, p);
    const w = f.width - inset * 2;
    const h = f.height - inset - mix(4 * f.scale, FOOT, p);
    return { transform: [{ translateX: (w - photoW) / 2 }, { translateY: (h - photoH) / 2 }, { scale: Math.max(w / photoW, h / photoH) }] };
  });
  const caption = useAnimatedStyle(() => {
    const t = clamp((open.get() - 0.72) / 0.26, 0, 1);
    return { opacity: t, transform: [{ translateY: 24 * (1 - t) }] };
  });
  const foot = useAnimatedStyle(() => {
    const t = clamp((open.get() - 0.8) / 0.2, 0, 1);
    return { opacity: t, transform: [{ translateY: 14 * (1 - t) }] };
  });
  const sticker = useAnimatedStyle(() => {
    const t = clamp((open.get() - 0.55) / 0.4, 0, 1);
    return { opacity: clamp(t * 1.6, 0, 1), transform: [{ translateY: 16 * (1 - t) }, { scale: mix(0.62, 1, t) }] };
  });
  const point = useAnimatedStyle(() => {
    const p = clamp(open.get(), 0, 1);
    const s = mix((PIN_TIP * frame.get().scale) / CARD_TIP, 1, p) * (1 - clamp(more.get() * 2.2, 0, 1));
    return { transform: [{ translateY: -1 }, { scale: Math.max(0.01, s) }] };
  });

  const aboutBox = useAnimatedStyle(() => ({ height: mix(ABOUT_SHORT, aboutH.get(), more.get()) }));
  const aboutText = useAnimatedStyle(() => ({ color: interpolateColor(clamp(more.get(), 0, 1), [0, 1], [pl.dim, '#1B1B1D']) }));
  const veil = useAnimatedStyle(() => ({ opacity: 1 - clamp(more.get() * 1.3, 0, 1) }));
  const showMore = useAnimatedStyle(() => ({ opacity: 1 - clamp(more.get() * 3, 0, 1) }));
  const showLess = useAnimatedStyle(() => ({ opacity: clamp(more.get() * 1.6 - 0.4, 0, 1) }));
  const gallery = useAnimatedStyle(() => ({ top: mix(GALLERY_TOP, ABOUT_TOP + aboutH.get() + 22, more.get()) }));
  const note = useAnimatedStyle(() => ({ opacity: clamp(more.get() * 2 - 0.9, 0, 1), top: mix(GALLERY_TOP + 50, ABOUT_TOP + aboutH.get() + 22, more.get()) + GALLERY_H + 30 }));

  const tick = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  const settle = (to: number, velocity = 0) => {
    setBack(Math.abs(to) % 2 === 1);
    turn.set(withSpring(to, { ...FLIP, velocity }));
  };
  const flip = () => {
    tick();
    if (tall) grow(false);
    // Over to the text, and back the way it came.
    const now = Math.round(turn.get());
    settle(now + (Math.abs(now) % 2 === 1 ? -1 : 1));
  };
  const grow = (to: boolean) => {
    tick();
    setTall(to);
    more.set(withSpring(to ? 1 : 0, GROW));
    chips.set(to ? withDelay(130, withSpring(1, spring(0.5, 0.12))) : withSpring(0, spring(0.3)));
  };

  // Drag the card sideways and it turns under your finger.
  const drag = usePanGesture({
    enabled: active && !tall,
    activeOffsetX: [-14, 14],
    failOffsetY: [-16, 16],
    onActivate: (e) => {
      'worklet';
      // The strip of photos on the back scrolls sideways itself.
      const local = e.absoluteY - frame.get().top;
      const onGallery = back && local > GALLERY_TOP - 8 && local < GALLERY_TOP + GALLERY_H + 8;
      dragging.set(!onGallery);
      from.set(turn.get() - e.translationX / (screen.width * 0.72));
    },
    onUpdate: (e) => {
      'worklet';
      if (dragging.get()) turn.set(from.get() + e.translationX / (screen.width * 0.72));
    },
    onDeactivate: (e) => {
      'worklet';
      if (!dragging.get()) return;
      const velocity = e.velocityX / (screen.width * 0.72);
      const base = Math.round(from.get());
      const to = clamp(Math.round(turn.get() + velocity * 0.16), base - 1, base + 1);
      if (to !== base) scheduleOnRN(tick);
      scheduleOnRN(settle, to, velocity);
    },
  });

  const rating = `${KINDS[place.kind].label} ${place.rating}`;

  return (
    <GestureDetector gesture={drag}>
      <View style={StyleSheet.absoluteFill} pointerEvents={active ? 'box-none' : 'none'} collapsable={false}>
        <View style={StyleSheet.absoluteFill} pointerEvents={back ? 'none' : 'box-none'} collapsable={false}>
          <Animated.View style={[styles.face, front]}>
            <Animated.View style={[styles.point, point]}>
              <Pointer color={pl.card} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, styles.body, body]}>
              <Animated.View style={[styles.window, window]}>
                <Animated.View style={[{ width: photoW, height: photoH }, photo]}>
                  <Image source={place.photo} placeholder={place.thumb} placeholderContentFit="cover" style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
                </Animated.View>
                <Animated.View style={[styles.caption, caption]}>
                  <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.16)', 'rgba(0,0,0,0.5)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
                  <Text style={styles.captionName} numberOfLines={1}>
                    {place.name}
                  </Text>
                  <Text style={styles.captionLine} numberOfLines={1}>
                    {place.line}
                  </Text>
                </Animated.View>
              </Animated.View>
              <Animated.View style={[styles.foot, { width: cardW }, foot]}>
                <Text style={styles.address}>{place.address}</Text>
                <Rating text={rating} />
              </Animated.View>
            </Animated.View>
            <Animated.View style={[styles.sticker, sticker]}>
              <Sticker kind={place.kind} />
            </Animated.View>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPressIn={() => pressed.set(withSpring(1, spring(0.2)))}
              onPressOut={() => pressed.set(withSpring(0, spring(0.35)))}
              onPress={flip}
              accessibilityRole="button"
              accessibilityLabel={`${place.name}. ${place.line}. Turn the card over`}
            />
          </Animated.View>
        </View>

        <View style={StyleSheet.absoluteFill} pointerEvents={back ? 'box-none' : 'none'} collapsable={false} accessibilityElementsHidden={!back}>
          <Animated.View style={[styles.face, behind]}>
            <Animated.View style={[styles.point, point]}>
              <Pointer color={pl.back} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, styles.body, styles.backBody, body]}>
              <LinearGradient colors={['#FAFAFB', pl.back]} style={styles.sheen} pointerEvents="none" />
              <Pressable style={StyleSheet.absoluteFill} onPress={flip} accessibilityRole="button" accessibilityLabel="Turn the card back" />
              <View pointerEvents="none" style={styles.head}>
                <Text style={styles.name} numberOfLines={1}>
                  {place.name}
                </Text>
                <Text style={styles.address}>{place.address}</Text>
                <Rating text={rating} />
              </View>

              <Animated.View style={[styles.about, aboutBox]} pointerEvents="none">
                {/* Room to lay itself out in full: measured in the short box it would stop at three lines. */}
                <View style={[styles.aboutRoom, { width: cardW - 48 }]}>
                  <Animated.Text style={[styles.aboutText, aboutText]} onLayout={(e) => aboutH.set(e.nativeEvent.layout.height)}>
                    {place.about}
                  </Animated.Text>
                </View>
                <Animated.View style={[styles.veil, veil]}>
                  <LinearGradient colors={['rgba(241,241,243,0)', 'rgba(241,241,243,0.75)', '#F1F1F3']} locations={[0, 0.5, 1]} style={styles.veilFade} />
                  <View style={styles.veilRest} />
                </Animated.View>
              </Animated.View>
              <Animated.View style={[styles.showMore, showMore]} pointerEvents={tall ? 'none' : 'auto'}>
                <Pressable onPress={() => grow(true)} hitSlop={12} accessibilityRole="button">
                  <Text style={styles.showMoreText}>Show more</Text>
                </Pressable>
              </Animated.View>
              <Animated.View style={[styles.showLess, showLess]} pointerEvents={tall ? 'auto' : 'none'}>
                <Pressable onPress={() => grow(false)} hitSlop={16} accessibilityRole="button" accessibilityLabel="Show less">
                  <Icon sf="chevron.compact.down" ion="chevron-down" size={24} color={pl.dim} weight="medium" />
                </Pressable>
              </Animated.View>

              <Animated.View style={[styles.gallery, gallery]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryRow}>
                  {GALLERY[place.kind].map((shot, i) => (
                    <Image key={i} source={shot.source} style={[styles.shot, { width: shot.width }]} contentFit="cover" transition={0} />
                  ))}
                </ScrollView>
              </Animated.View>

              <Animated.Text style={[styles.note, { width: cardW - 48 }, note]} onLayout={(e) => noteH.set(e.nativeEvent.layout.height)}>
                {place.note}
              </Animated.Text>
              <View style={styles.backSticker} pointerEvents="none">
                <Sticker kind={place.kind} small />
              </View>
            </Animated.View>

            <Chip chips={chips} at={0} right={16} bottom={14} tilt={-3} enabled={tall} label={liked ? 'Take back your like' : 'Like'} onPress={() => {
                tick();
                setLiked(!liked);
              }}>
              <Icon sf="hand.thumbsup.fill" ion="thumbs-up" size={18} color="#7C46E6" />
              <Text style={styles.chipText}>{place.likes + (liked ? 1 : 0)}</Text>
            </Chip>
            <Chip chips={chips} at={0.22} right={24} bottom={-24} tilt={7} enabled={tall} label={`Rated ${place.rating}`}>
              <Icon sf="star.fill" ion="star" size={18} color={pl.star} />
              <Text style={styles.chipText}>{place.rating}</Text>
            </Chip>
          </Animated.View>
        </View>
      </View>
    </GestureDetector>
  );
}

function Pointer({ color }: { color: string }) {
  return (
    <Svg width={48} height={CARD_TIP + 1}>
      <Path d={`M0 0H48C36 1 32.5 6 27.6 ${CARD_TIP - 2.4}Q24 ${CARD_TIP + 2.6} 20.4 ${CARD_TIP - 2.4}C15.5 6 12 1 0 0Z`} fill={color} />
    </Svg>
  );
}

function Rating({ text }: { text: string }) {
  return (
    <View style={styles.rating}>
      <Icon sf="star.fill" ion="star" size={13} color={pl.star} />
      <Text style={styles.ratingText}>{text}</Text>
    </View>
  );
}

type ChipProps = {
  chips: SharedValue<number>;
  /** How much later than the first this one comes in. */
  at: number;
  right: number;
  bottom: number;
  tilt: number;
  enabled: boolean;
  label: string;
  onPress?: () => void;
  children: React.ReactNode;
};

/** A reaction, flying up from below the card and landing crooked on its corner. */
function Chip({ chips, at, right, bottom, tilt, enabled, label, onPress, children }: ChipProps) {
  const style = useAnimatedStyle(() => {
    const t = (chips.get() - at) / (1 - at);
    return {
      opacity: clamp(t * 1.4, 0, 1),
      transform: [{ translateX: 10 * (1 - t) }, { translateY: 62 * (1 - t) }, { rotate: `${tilt * mix(-1.6, 1, t)}deg` }],
    };
  });
  return (
    <Animated.View style={[styles.chip, { right, bottom }, style]} pointerEvents={enabled ? 'auto' : 'none'}>
      <Pressable onPress={onPress} hitSlop={6} style={styles.chipRow} accessibilityRole="button" accessibilityLabel={label}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  face: { position: 'absolute' },
  body: { backgroundColor: pl.card, borderCurve: 'continuous', overflow: 'hidden' },
  backBody: { backgroundColor: pl.back },
  sheen: { position: 'absolute', left: 0, right: 0, top: 0, height: 210 },
  point: { position: 'absolute', left: '50%', marginLeft: -24, bottom: -CARD_TIP, transformOrigin: 'top' },
  window: { position: 'absolute', overflow: 'hidden', borderCurve: 'continuous' },
  caption: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, justifyContent: 'flex-end', paddingHorizontal: 16, paddingBottom: 27 },
  captionName: { fontSize: 30, lineHeight: 35, fontWeight: '500', letterSpacing: -0.3, color: '#FFFFFF' },
  captionLine: { marginTop: 1, fontSize: 16, lineHeight: 21, color: 'rgba(255,255,255,0.72)' },
  foot: { position: 'absolute', left: 0, bottom: 17, paddingHorizontal: 24 },
  address: { fontSize: 13.5, lineHeight: 20, letterSpacing: 0.1, color: pl.soft },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ratingText: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#1B1B1D' },
  sticker: { position: 'absolute', left: 0, right: 0, top: -20, alignItems: 'center' },
  head: { position: 'absolute', left: 24, right: 24, top: 22 },
  name: { fontSize: 30, lineHeight: 38, fontWeight: '500', letterSpacing: -0.3, color: pl.ink, paddingRight: 30 },
  about: { position: 'absolute', left: 24, right: 0, top: ABOUT_TOP, overflow: 'hidden' },
  aboutRoom: { position: 'absolute', left: 0, top: 0, height: 480 },
  aboutText: { fontSize: 15.5, lineHeight: 24, fontWeight: '500' },
  // The fade, then solid over the lines the short card leaves out.
  veil: { position: 'absolute', left: 0, right: 0, top: ABOUT_SHORT - 58, height: 420, paddingTop: 58 },
  veilFade: { position: 'absolute', left: 0, right: 0, top: 0, height: 58 },
  veilRest: { flex: 1, backgroundColor: '#F1F1F3' },
  showMore: { position: 'absolute', left: 24, top: ABOUT_TOP + ABOUT_SHORT - 5 },
  showMoreText: { fontSize: 14, lineHeight: 18, fontWeight: '500', color: pl.link },
  showLess: { position: 'absolute', right: 24, top: 30 },
  gallery: { position: 'absolute', left: 0, right: 0, height: GALLERY_H },
  galleryRow: { paddingHorizontal: 8, gap: 7 },
  shot: { height: GALLERY_H, borderRadius: 20, borderCurve: 'continuous' },
  note: { position: 'absolute', left: 24, fontSize: 13.5, lineHeight: 18, color: pl.soft },
  backSticker: { position: 'absolute', left: 22, bottom: 18 },
  chip: { position: 'absolute', borderRadius: 21, backgroundColor: '#FBFBFC', boxShadow: '0px 3px 12px rgba(0,0,0,0.18)' },
  chipRow: { height: 41, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 9 },
  chipText: { fontSize: 17, fontWeight: '600', color: pl.ink },
});
