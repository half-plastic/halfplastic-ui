import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Avatar, Glass, TopBlur } from './bits';
import { days, when, type LumaEvent } from './data';
import { Faces } from './faces';
import { AreaMap } from './map';
import { PageActions } from './page-actions';
import { ACTION, ACTIONS_WIDE } from './page-actions.types';
import { clamp, CLOSE, lm, metrics, OPEN, smooth, type Rect } from './theme';

type Props = {
  event: LumaEvent;
  /** The thumbnail the page grows out of, in window coordinates. */
  from: Rect;
  /** 0: the poster lies on the thumbnail. 1: the page fills the screen. */
  zoom: SharedValue<number>;
  lifted: SharedValue<string>;
  registered: boolean;
  onRegister: () => void;
  onClosed: () => void;
};

const SETTLE = smooth(380, 0.1);
/** How far a pull or a swipe shrinks the page while you hold it. */
const HOLD_SHRINK = 0.3;
const PULL_TO_CLOSE = 72;

/**
 * An event's page, and the way in and out of it.
 *
 * The whole page is one view that is scaled and moved so that its poster
 * lies exactly on the thumbnail you tapped, and the list's own thumbnail is
 * hidden while it does. Opening is that transform easing to nothing: the
 * poster is the one thing on screen the whole way, and the rest of the page
 * fades in around it. Closing is the same run backwards, from wherever your
 * finger left the page: swipe right from anywhere, or pull down at the top.
 */
export function EventPage({ event, from, zoom, lifted, registered, onRegister, onClosed }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useAnimatedRef<Animated.ScrollView>();

  const posterW = W - metrics.side * 2;
  const posterX = metrics.side;
  const posterY = insets.top + metrics.bar + 6;
  const barBottom = insets.top + metrics.bar;
  const belowTop = posterY + posterW;

  const scrollY = useSharedValue(0);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const held = useSharedValue(0);
  const closing = useSharedValue(false);
  // 0: fly the poster back onto its thumbnail. 1: the poster has scrolled
  // away, so shrink the page as a whole into the thumbnail and fade it.
  const mode = useSharedValue(0);
  const titleEnd = useSharedValue(100000);
  const buttonsTop = useSharedValue(100000);
  const drift = useSharedValue(0);

  // The bar's glass can't be faded in with the rest (opacity from React
  // Native switches liquid glass off), so it is there from the start with its
  // effect off, and switched on once the page is big enough to carry it.
  const [chrome, setChrome] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // Making a map takes long enough to drop frames, so it waits for the page to land.
  const [landed, setLanded] = useState(false);

  const started = useRef(false);
  const start = () => {
    if (started.current) return;
    started.current = true;
    // A frame after the poster is really on screen: an animation started in
    // the same tick as a mount waits for the commit and skips its first frames.
    requestAnimationFrame(() => {
      lifted.set(event.id);
      zoom.set(withSpring(1, OPEN));
    });
  };
  useEffect(() => {
    const t = setTimeout(start, 180);
    drift.set(withRepeat(withTiming(1, { duration: 11000, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useAnimatedReaction(
    () => zoom.get() > 0.42,
    (on, was) => {
      if (on !== was) scheduleOnRN(setChrome, on);
    },
  );
  useAnimatedReaction(
    () => zoom.get() > 0.995,
    (on, was) => {
      if (on && !was) scheduleOnRN(setLanded, true);
    },
  );
  useAnimatedReaction(
    // The moment the buttons start to go under the bar, not once they are gone.
    () => scrollY.get() > buttonsTop.get() - barBottom - 10,
    (on, was) => {
      if (on !== was) scheduleOnRN(setExpanded, on);
    },
  );

  const shut = () => {
    'worklet';
    if (closing.get()) return;
    closing.set(true);
    const away = scrollY.get() > posterW * 0.3;
    mode.set(away ? 1 : 0);
    if (away) lifted.set('');
    else scrollTo(scroller, 0, 0, true);
    zoom.set(
      withSpring(0, CLOSE, (done) => {
        if (!done) return;
        lifted.set('');
        scheduleOnRN(onClosed);
      }),
    );
  };

  const settle = () => {
    'worklet';
    dragX.set(withSpring(0, SETTLE));
    dragY.set(withSpring(0, SETTLE));
    held.set(withSpring(0, SETTLE));
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.set(e.contentOffset.y);
    },
    onEndDrag: (e) => {
      if (e.contentOffset.y < -PULL_TO_CLOSE) shut();
    },
  });

  // Swipe right from anywhere on the page to take hold of it.
  const back = usePanGesture({
    activeOffsetX: 14,
    failOffsetY: [-14, 14],
    onUpdate: (e) => {
      'worklet';
      if (closing.get()) return;
      const x = Math.max(0, e.translationX);
      dragX.set(x * 0.62);
      dragY.set(e.translationY * 0.5);
      held.set(clamp(x / (W * 0.8), 0, 1));
    },
    onDeactivate: (e) => {
      'worklet';
      if (closing.get()) return;
      const reach = e.translationX + e.velocityX * 0.16;
      if (reach > W * 0.34) shut();
      else settle();
    },
    onFinalize: () => {
      'worklet';
      if (!closing.get()) settle();
    },
  });

  const page = useAnimatedStyle(() => {
    const p = zoom.get();
    // Where the page is while you hold it: smaller, and following the finger.
    const pull = clamp(-scrollY.get() / 260, 0, 1);
    const es = 1 - HOLD_SHRINK * held.get() - 0.1 * pull;
    const ex = dragX.get() + (W / 2) * (1 - es);
    const ey = dragY.get() + (H / 2) * (1 - es);
    // Where it is when closed.
    let s0 = from.width / posterW;
    let x0 = from.x - posterX * s0;
    let y0 = from.y - (posterY - scrollY.get()) * s0;
    if (mode.get() === 1) {
      s0 = from.width / W;
      x0 = from.x;
      y0 = from.y;
    }
    const s = s0 + (es - s0) * p;
    return {
      opacity: mode.get() === 1 ? interpolate(p, [0, 0.28], [0, 1], 'clamp') : 1,
      borderRadius: interpolate(s, [0.9, 1], [metrics.pageRadius, 0], 'clamp'),
      transform: [{ translateX: x0 + (ex - x0) * p }, { translateY: y0 + (ey - y0) * p }, { scale: s }],
    };
  });

  // Everything that isn't the poster arrives after it has left the thumbnail.
  const around = useAnimatedStyle(() => ({
    opacity: interpolate(zoom.get(), [0.03, 0.36], [0, 1], 'clamp'),
  }));

  const poster = useAnimatedStyle(() => {
    // Its corners are the thumbnail's on the way out, so the two meet exactly.
    const s0 = from.width / posterW;
    return { borderRadius: interpolate(zoom.get(), [0, 1], [metrics.thumbRadius / s0, metrics.posterRadius]) };
  });

  const wash = useAnimatedStyle(() => {
    const d = drift.get();
    return {
      transform: [{ translateX: (d - 0.5) * 60 }, { translateY: (0.5 - d) * 44 }, { rotate: `${(d - 0.5) * 24}deg` }, { scale: 1.9 }],
    };
  });

  const barShade = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [4, 44], [0, 1], 'clamp') * interpolate(zoom.get(), [0.5, 0.9], [0, 1], 'clamp'),
  }));
  const barTitle = useAnimatedStyle(() => {
    const t = clamp((scrollY.get() - (titleEnd.get() - barBottom - 14)) / 20, 0, 1);
    return { opacity: t, transform: [{ translateY: (1 - t) * 6 }] };
  });

  const share = () => {
    Share.share({ message: `${event.title}\n${when(event)}` }).catch(() => {});
  };

  return (
    <GestureDetector gesture={back}>
      <Animated.View style={[styles.page, { width: W, height: H }, page]}>
        <Animated.View style={[StyleSheet.absoluteFill, around]} pointerEvents="none">
          <View style={styles.base} />
          <Animated.View style={[StyleSheet.absoluteFill, wash]}>
            <Image source={event.tint} style={StyleSheet.absoluteFill} contentFit="fill" blurRadius={5} transition={0} />
          </Animated.View>
          <LinearGradient
            colors={['rgba(44,40,54,0.46)', 'rgba(30,26,40,0.58)', 'rgba(14,11,20,0.74)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.ScrollView
          ref={scroller}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: posterY, paddingBottom: insets.bottom + 130 }}>
          <Animated.View style={[styles.poster, { width: posterW, height: posterW, marginLeft: posterX }, poster]}>
            <Image source={event.poster} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} onDisplay={start} />
          </Animated.View>

          <Animated.View style={[styles.below, around]}>
            <Text
              style={styles.title}
              onLayout={(e) => titleEnd.set(belowTop + e.nativeEvent.layout.y + e.nativeEvent.layout.height)}>
              {event.title}
            </Text>
            <Text style={styles.when}>{when(event)}</Text>

            <View
              style={styles.buttons}
              onLayout={(e) => buttonsTop.set(belowTop + e.nativeEvent.layout.y)}>
              <View style={styles.buttonSlot}>
                <PressableScale onPress={onRegister} style={[styles.button, styles.buttonMain]} accessibilityRole="button">
                  <Icon sf="ticket.fill" ion="ticket" size={19} color="#0B0B0C" />
                  <Text style={[styles.buttonText, styles.buttonTextMain]}>{registered ? 'My Ticket' : 'Register'}</Text>
                </PressableScale>
              </View>
              <SoftButton sf="envelope.fill" ion="mail" label="Contact" />
              <SoftButton sf="ellipsis" ion="ellipsis-horizontal" label="More" />
            </View>

            <Heading>Location</Heading>
            <View style={styles.place}>
              <View style={styles.placeText}>
                <Text style={styles.lead}>{registered ? event.place : 'Register to See Location'}</Text>
                <Text style={styles.sub}>{event.area}</Text>
              </View>
              <View style={styles.weather}>
                <Icon sf="cloud.sun" ion="partly-sunny-outline" size={22} color={lm.onTint} />
                <Text style={styles.sub}>{event.temp}</Text>
              </View>
            </View>
            {event.spot ? (
              <AreaMap width={posterW} spot={event.spot} ready={landed} pinned={registered} label={registered ? event.place : event.area.split(',')[0]} />
            ) : null}

            <Heading aside="Contact">{event.hosts.length > 1 ? 'Hosts' : 'Host'}</Heading>
            {event.hosts.map((h) => (
              <View key={h.name} style={styles.host}>
                <Pressable accessibilityRole="button" accessibilityLabel={h.name} hitSlop={6}>
                  <Avatar name={h.name} size={36} org={h.org} />
                </Pressable>
                <View style={styles.hostText}>
                  <Text style={styles.lead} numberOfLines={1}>
                    {h.name}
                  </Text>
                  {h.note ? (
                    <Text style={styles.sub} numberOfLines={1}>
                      {h.note}
                    </Text>
                  ) : null}
                </View>
                {h.org ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={`${h.name} on Instagram`} hitSlop={12}>
                    <Icon sf="camera" ion="logo-instagram" size={19} color={lm.onTint} />
                  </Pressable>
                ) : null}
              </View>
            ))}

            <Heading>{`${event.going + (registered ? 1 : 0)} Going`}</Heading>
            <Pressable style={styles.faces} accessibilityRole="button" accessibilityLabel="Guests">
              <Faces names={event.guests} more={event.going - event.guests.length} />
            </Pressable>
            <Text style={styles.names}>
              {event.guests.join(', ')}, and {event.going - event.guests.length} more
            </Text>

            <Heading>About Event</Heading>
            <Text style={styles.aboutTitle}>{event.title}</Text>
            <Text style={styles.aboutLead}>{event.tagline}</Text>
            {event.about.map((p) => (
              <Text key={p} style={styles.body}>
                {p}
              </Text>
            ))}
            <Text style={styles.aboutSection}>Event Details</Text>
            <Bullet>{`📅  Date: ${days[event.day].long}, ${days[event.day].short.split(', ')[1]}`}</Bullet>
            <Bullet>{`🕒  Time: ${event.time} – ${event.until}`}</Bullet>
            <Bullet>{`📍  Location: ${event.area} (exact location shared on approval)`}</Bullet>
            <Bullet>Limited seats, so it stays small</Bullet>
          </Animated.View>
        </Animated.ScrollView>

        <Animated.View style={[styles.barShade, barShade]} pointerEvents="none">
          <TopBlur height={barBottom + 30} shade="rgba(56,52,64,0.42)" intensity={20} />
        </Animated.View>

        <View style={[styles.bar, { top: insets.top }]} pointerEvents="box-none">
          <Pressable onPress={() => scheduleOnUI(shut)} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8}>
            <Glass interactive shown={chrome} style={styles.round}>
              <Animated.View style={[styles.center, around]}>
                <Icon sf="chevron.left" ion="chevron-back" size={19} color={lm.text} weight="semibold" />
              </Animated.View>
            </Glass>
          </Pressable>
          <Animated.Text style={[styles.barTitle, barTitle]} numberOfLines={1}>
            {event.title}
          </Animated.Text>
          <View style={styles.actions}>
            <PageActions expanded={expanded} shown={chrome} ticket={registered} onPass={onRegister} onShare={share} />
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

function Heading({ children, aside }: { children: string; aside?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.headingText}>{children}</Text>
      {aside ? (
        <Pressable accessibilityRole="button" accessibilityLabel={aside} hitSlop={10}>
          <Text style={styles.headingText}>{aside}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function SoftButton({ sf, ion, label }: Pick<IconProps, 'sf' | 'ion'> & { label: string }) {
  return (
    <View style={styles.buttonSlot}>
      <PressableScale style={[styles.button, styles.buttonSoft]} accessibilityRole="button">
        <Icon sf={sf} ion={ion} size={18} color={lm.onTint} />
        <Text style={styles.buttonText}>{label}</Text>
      </PressableScale>
    </View>
  );
}

function Bullet({ children }: { children: string }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.body}>•</Text>
      <Text style={[styles.body, styles.bulletText]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
    transformOrigin: 'left top',
  },
  base: { ...StyleSheet.absoluteFill, backgroundColor: '#2A2733' },
  poster: {
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1B1B1E',
  },
  below: { paddingHorizontal: metrics.side, paddingTop: 22 },
  title: { color: lm.text, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6 },
  when: { color: lm.onTint, fontSize: 17, marginTop: 8, letterSpacing: -0.2 },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 20 },
  buttonSlot: { flex: 1 },
  button: { height: 56, borderRadius: 13, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', gap: 4 },
  buttonMain: { backgroundColor: '#FFFFFF' },
  buttonSoft: { backgroundColor: lm.onTintFill },
  buttonText: { color: lm.onTint, fontSize: 13.5, fontWeight: '600' },
  buttonTextMain: { color: '#0B0B0C' },

  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    paddingBottom: 10,
    marginBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: lm.onTintLine,
  },
  headingText: { color: lm.onTint, fontSize: 15, fontWeight: '500' },
  place: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  placeText: { flex: 1 },
  weather: { alignItems: 'flex-end', gap: 2 },
  lead: { color: lm.text, fontSize: 17, fontWeight: '500', letterSpacing: -0.3 },
  sub: { color: lm.onTint, fontSize: 15, marginTop: 2, letterSpacing: -0.2 },
  host: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  hostText: { flex: 1 },
  faces: { alignSelf: 'flex-start', marginBottom: 8 },
  names: { color: lm.text, fontSize: 15, lineHeight: 20, letterSpacing: -0.2 },
  aboutTitle: { color: lm.text, fontSize: 18, fontWeight: '700', letterSpacing: -0.3, marginBottom: 12 },
  aboutLead: { color: lm.text, fontSize: 17, lineHeight: 23, fontWeight: '700', letterSpacing: -0.3, marginBottom: 12 },
  aboutSection: { color: lm.text, fontSize: 16, fontWeight: '700', marginTop: 4, marginBottom: 8 },
  body: { color: 'rgba(255,255,255,0.88)', fontSize: 16.5, lineHeight: 23.5, letterSpacing: -0.2, marginBottom: 12 },
  bullet: { flexDirection: 'row', gap: 10, marginBottom: -4 },
  bulletText: { flex: 1 },

  barShade: { position: 'absolute', left: 0, right: 0, top: 0 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: metrics.bar,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: metrics.side,
  },
  round: { width: ACTION, height: ACTION, borderRadius: ACTION / 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1, marginHorizontal: 12, color: lm.text, fontSize: 17, fontWeight: '600', letterSpacing: -0.3 },
  actions: { width: ACTIONS_WIDE, height: ACTION },
});
