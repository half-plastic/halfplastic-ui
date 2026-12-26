import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentProps } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import * as Haptics from '@/utils/haptics';
import { TenTenLogo } from './logo';
import { Avatar, ProfileContent, type Friend } from './profile';
import { font, t } from './theme';

const SHEET = { duration: 520, dampingRatio: 1 } as const;
const FLICK = 650;

type ProfileProps = Omit<ComponentProps<typeof ProfileContent>, 'friends' | 'me'>;

/**
 * The app proper: a full-bleed camera with the friend you're talking to,
 * and your profile in a full-screen sheet above it.
 *
 * Tap the bolt or swipe up on the camera to raise the profile; pull it down
 * from the top of its scroll to drop it back. One shared value (0 = camera,
 * 1 = profile) drives the sheet, the camera's dim and the sheet's corners,
 * which match the display's so they vanish once it's all the way up.
 */
export function HomeStep({
  me,
  friends,
  profileOpen,
  setProfileOpen,
  onAddFriends,
  profile,
}: {
  me: Friend;
  friends: Friend[];
  profileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  onAddFriends: () => void;
  profile: ProfileProps;
}) {
  const { height } = useWindowDimensions();
  const sheet = useSharedValue(profileOpen ? 1 : 0);
  const dragStart = useSharedValue(0);
  const scrollY = useSharedValue(0);
  /** Finger travel at the moment a pull-down started moving the sheet. */
  const pullFrom = useSharedValue<number | null>(null);

  const settle = (open: boolean, velocity = 0) => {
    'worklet';
    sheet.set(
      withSpring(open ? 1 : 0, { ...SHEET, velocity: -velocity / height }, (done) => {
        if (done) scheduleOnRN(setProfileOpen, open);
      }),
    );
  };

  // Camera: swipe up to bring the profile in.
  const raise = usePanGesture({
    activeOffsetY: -12,
    failOffsetX: [-20, 20],
    onActivate: () => {
      'worklet';
      cancelAnimation(sheet);
      dragStart.set(sheet.get());
    },
    onUpdate: (e) => {
      'worklet';
      sheet.set(Math.min(1, Math.max(0, dragStart.get() - e.translationY / height)));
    },
    onDeactivate: (e) => {
      'worklet';
      settle(e.velocityY < -FLICK || (e.velocityY < FLICK && sheet.get() > 0.35), e.velocityY);
    },
  });

  // Profile: a downward pull only moves the sheet once its list is at the top.
  // It runs alongside the list's own scroll gesture, so a drag that starts
  // mid-list scrolls up to the top and then carries straight on into the
  // sheet.
  const scroll = useNativeGesture({});
  const lower = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: 8,
    failOffsetX: [-20, 20],
    onActivate: () => {
      'worklet';
      pullFrom.set(null);
    },
    onUpdate: (e) => {
      'worklet';
      if (pullFrom.get() === null) {
        if (scrollY.get() > 0.5) return;
        pullFrom.set(e.translationY);
      }
      const travel = Math.max(0, e.translationY - (pullFrom.get() ?? 0));
      sheet.set(1 - travel / height);
    },
    onDeactivate: (e) => {
      'worklet';
      if (pullFrom.get() === null) return;
      pullFrom.set(null);
      settle(!(e.velocityY > FLICK || (e.velocityY > -FLICK && sheet.get() < 0.7)), e.velocityY);
    },
  });

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const sheetStyle = useAnimatedStyle(() => {
    const p = sheet.get();
    return {
      transform: [{ translateY: (1 - p) * height }],
      borderTopLeftRadius: p > 0.999 ? 0 : DISPLAY_CORNER_RADIUS,
      borderTopRightRadius: p > 0.999 ? 0 : DISPLAY_CORNER_RADIUS,
    };
  });
  const cameraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(sheet.get(), [0, 1], [1, 0.94]) }],
  }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: sheet.get() * 0.7 }));

  return (
    <View style={styles.root}>
      <GestureDetector gesture={raise}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.cameraClip, cameraStyle]}>
          <Camera
            friend={friends[0]}
            onBolt={() => settle(true)}
            onAddFriends={onAddFriends}
          />
        </Animated.View>
      </GestureDetector>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dimStyle]} />

      <GestureDetector gesture={lower}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.sheet, sheetStyle]}>
          <GestureDetector gesture={scroll}>
            <Animated.ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={16}>
              <ProfileContent me={me} friends={friends} {...profile} />
            </Animated.ScrollView>
          </GestureDetector>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}


/* ───────────────────────────── camera ───────────────────────────── */

function Camera({
  friend,
  onBolt,
  onAddFriends,
}: {
  friend: Friend;
  onBolt: () => void;
  onAddFriends: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [talking, setTalking] = useState(false);
  const hold = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    hold.set(withSpring(talking ? 1 : 0, { duration: 380, dampingRatio: 0.6 }));
    if (talking) {
      pulse.set(0);
      pulse.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.out(Easing.quad) }), -1));
    } else {
      cancelAnimation(pulse);
      pulse.set(withTiming(0, { duration: 150 }));
    }
  }, [talking, hold, pulse]);

  const avatarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + hold.get() * 0.14 }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: talking ? (1 - pulse.get()) * 0.8 : 0,
    transform: [{ scale: 1 + pulse.get() * 0.55 }],
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Stand-in for the viewfinder: a dim, warm-to-teal room. */}
      <LinearGradient
        colors={['#4B5A5C', '#34403F', '#3E3934', '#1F1C1A']}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.35)', 'transparent', 'transparent', 'rgba(0,0,0,0.55)']}
        locations={[0, 0.22, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Pressable onPress={onBolt} hitSlop={16} style={[styles.bolt, { top: insets.top + 6 }]}>
        {({ pressed }) => (
          <View style={{ transform: [{ scale: pressed ? 0.9 : 1 }] }}>
            <TenTenLogo size={34} />
          </View>
        )}
      </Pressable>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 34 }]}>
        <Pressable style={styles.nameRow} accessibilityRole="button" accessibilityLabel={friend.name}>
          <Text style={styles.name}>👋 {friend.name}</Text>
          <Ionicons name="chevron-down" size={18} color="#fff" style={styles.nameChevron} />
        </Pressable>
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{talking ? 'talking…' : 'hold to talk'}</Text>
          <View style={styles.bubbleTail} />
        </View>

        <View style={styles.controls}>
          <Pressable onPress={onAddFriends} style={styles.plus}>
            <Ionicons name="add" size={34} color="#fff" />
          </Pressable>

          <Pressable
            onPressIn={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setTalking(true);
            }}
            onPressOut={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTalking(false);
            }}>
            <Animated.View style={[styles.avatarWrap, avatarStyle]}>
              <Animated.View style={[StyleSheet.absoluteFill, styles.pulse, ringStyle]} />
              <View style={styles.ring}>
                <Avatar friend={friend} size={98} />
              </View>
              <View style={styles.online} />
            </Animated.View>
          </Pressable>

          <Pressable onPress={onAddFriends} style={styles.addSlot}>
            <Text style={styles.addSlotText}>{'+ add\nfriends'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: t.black,
  },
  cameraClip: {
    overflow: 'hidden',
    borderRadius: DISPLAY_CORNER_RADIUS,
    borderCurve: 'continuous',
  },
  dim: {
    backgroundColor: t.black,
  },
  sheet: {
    backgroundColor: t.black,
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  bolt: {
    position: 'absolute',
    alignSelf: 'center',
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: t.white,
    fontFamily: font.bold,
    fontSize: 36,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 10,
  },
  nameChevron: {
    marginTop: 6,
  },
  bubble: {
    marginTop: 8,
    backgroundColor: t.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'center',
  },
  bubbleText: {
    color: '#000',
    fontFamily: font.semibold,
    fontSize: 16,
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -6,
    width: 12,
    height: 12,
    backgroundColor: t.white,
    transform: [{ rotate: '45deg' }],
    borderRadius: 2,
  },
  controls: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
  },
  plus: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: {
    width: 110,
    height: 110,
  },
  ring: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: t.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    borderRadius: 55,
    borderWidth: 3,
    borderColor: t.white,
  },
  online: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#2BD74B',
    borderWidth: 3,
    borderColor: t.white,
  },
  addSlot: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSlotText: {
    color: 'rgba(255,255,255,0.45)',
    fontFamily: font.medium,
    fontSize: 12,
    lineHeight: 14,
    textAlign: 'center',
  },
});
