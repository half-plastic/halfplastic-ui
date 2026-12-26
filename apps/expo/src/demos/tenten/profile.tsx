import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { TenTenLogo } from './logo';
import { font, t } from './theme';

export type Friend = { name: string; emoji: string; tint: string };

type IconName = ComponentProps<typeof Ionicons>['name'];

/** ten ten's switch: an outlined pill when off, a solid white one when on. */
export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      hitSlop={8}
      onPress={() => {
        Haptics.selectionAsync();
        onChange(!value);
      }}>
      <Animated.View
        style={[
          styles.toggle,
          {
            backgroundColor: value ? t.white : 'transparent',
            transitionProperty: 'backgroundColor',
            transitionDuration: 160,
          },
        ]}>
        <Animated.View
          style={[
            styles.knob,
            {
              backgroundColor: value ? t.black : t.white,
              transform: [{ translateX: value ? 20 : 0 }],
              transitionProperty: ['transform', 'backgroundColor'],
              transitionDuration: 200,
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

/** A friend's (or your own) round avatar: an emoji on a tinted gradient. */
export function Avatar({ friend, size }: { friend: Friend; size: number }) {
  return (
    <LinearGradient
      colors={[friend.tint, '#111111']}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1.2 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.56 }}>{friend.emoji}</Text>
    </LinearGradient>
  );
}

function Row({
  icon,
  tint,
  label,
  trailing,
  onPress,
}: {
  icon: IconName;
  tint: string;
  label: string;
  trailing: 'more' | 'out' | ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress && typeof trailing !== 'string'}>
      {({ pressed }) => (
        <View style={[styles.row, { opacity: pressed ? 0.55 : 1 }]}>
          <View style={[styles.rowIcon, { backgroundColor: tint }]}>
            <Ionicons name={icon} size={16} color="#fff" />
          </View>
          <Text style={styles.rowLabel}>{label}</Text>
          {trailing === 'more' ? (
            <Ionicons name="ellipsis-vertical" size={16} color="#8A8A8A" />
          ) : trailing === 'out' ? (
            <Ionicons name="arrow-up" size={16} color="#8A8A8A" style={styles.outArrow} />
          ) : (
            trailing
          )}
        </View>
      )}
    </Pressable>
  );
}

const PIN = 'k7dq2xm';

/**
 * Your profile: who you are, your pin, silent mode, friends, then the
 * settings list ending in the danger zone. Lives in a full-screen sheet
 * over the camera (see home.tsx); this is just its scroll content.
 */
export function ProfileContent({
  me,
  friends,
  silent,
  setSilent,
  vibrations,
  setVibrations,
  onAddFriends,
  onFeedback,
  onDanger,
}: {
  me: Friend;
  friends: Friend[];
  silent: boolean;
  setSilent: (v: boolean) => void;
  vibrations: boolean;
  setVibrations: (v: boolean) => void;
  onAddFriends: () => void;
  onFeedback: () => void;
  onDanger: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <View style={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 24 }}>
      <View style={styles.topBar}>
        <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel="Search">
          <Ionicons name="search" size={23} color="#fff" />
        </Pressable>
        <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel="Settings">
          <Ionicons name="settings-sharp" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.me}>
        <View>
          <Avatar friend={me} size={96} />
          <Pressable style={styles.pencil} hitSlop={10} accessibilityRole="button" accessibilityLabel="Edit photo">
            <Ionicons name="pencil" size={13} color="#fff" />
          </Pressable>
        </View>
        <Text style={styles.name}>{me.name}</Text>
        <Pressable
          onPress={() => {
            Clipboard.setStringAsync(PIN);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setCopied(true);
          }}>
          {({ pressed }) => (
            <View style={[styles.pin, { opacity: pressed ? 0.6 : 1 }]}>
              <Text style={styles.pinText}>{copied ? 'copied!' : `PIN: ${PIN}`}</Text>
              <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={12} color="#9A9A9A" />
            </View>
          )}
        </Pressable>
      </View>

      <View style={styles.cards}>
        <View style={styles.card}>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>😶 silent mode</Text>
            <Text style={styles.cardSub}>your friends won’t be able to talk to you</Text>
          </View>
          <Toggle value={silent} onChange={setSilent} />
        </View>

        <Pressable onPress={onAddFriends}>
          {({ pressed }) => (
            <View style={[styles.card, styles.addCard, { opacity: pressed ? 0.7 : 1 }]}>
              <Text style={styles.addLabel}>+ add friends</Text>
              <View style={styles.faces}>
                <Text style={[styles.face, styles.faceBack]}>👱🏼‍♀️</Text>
                <Text style={styles.face}>🧑🏾</Text>
              </View>
            </View>
          )}
        </Pressable>
      </View>

      <View style={styles.friends}>
        {friends.map((f) => (
          <View key={f.name} style={styles.friend}>
            <Avatar friend={f} size={40} />
            <Text style={styles.friendName}>{f.name}</Text>
            <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel={`More for ${f.name}`}>
              <Ionicons name="ellipsis-horizontal" size={18} color="#6F6F6F" />
            </Pressable>
          </View>
        ))}
      </View>

      <Pressable style={styles.powerMoves} accessibilityRole="button" accessibilityLabel="Power moves">
        <View style={styles.cardText}>
          <Text style={styles.powerTitle}>power moves</Text>
          <Text style={styles.cardSub}>see how everything works on ten ten</Text>
        </View>
        <View style={styles.tiktok}>
          <Ionicons name="logo-tiktok" size={22} color="#000" />
        </View>
      </Pressable>

      <View style={styles.rows}>
        <Row icon="pencil" tint="#2E8BFF" label="edit profile" trailing="more" />
        <Row icon="sparkles" tint="#FF9F0A" label="power moves" trailing="out" />
        <Row icon="lock-closed" tint="#30D158" label="legal stuff" trailing="more" />
        <Row icon="heart" tint="#FF375F" label="send feedback" trailing="more" onPress={onFeedback} />
        <Row
          icon="pulse"
          tint="#1FC7B6"
          label="vibrations"
          trailing={<Toggle value={vibrations} onChange={setVibrations} />}
        />
        <Row icon="language" tint="#5E6A7D" label="language" trailing="out" />
        <Row icon="close" tint="#5856D6" label="danger zone" trailing="more" onPress={onDanger} />
      </View>

      <View style={styles.version}>
        <View style={styles.versionLogo}>
          <TenTenLogo size={22} color="#000" rim="#3A3A3A" />
        </View>
        <Text style={styles.versionText}>v1.1.52 (247)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 40,
    alignItems: 'center',
  },
  me: {
    alignItems: 'center',
    marginTop: 4,
  },
  pencil: {
    position: 'absolute',
    right: -2,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#5A5A5A',
    borderWidth: 2,
    borderColor: t.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 10,
    color: t.white,
    fontFamily: font.bold,
    fontSize: 26,
  },
  pin: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pinText: {
    color: '#9A9A9A',
    fontFamily: font.medium,
    fontSize: 13,
  },
  cards: {
    marginTop: 22,
    paddingHorizontal: 16,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: t.row,
    borderRadius: 22,
    borderCurve: 'continuous',
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 14,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 16,
  },
  cardSub: {
    color: '#7C7C7C',
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 16,
  },
  addCard: {
    height: 74,
    paddingVertical: 0,
    overflow: 'hidden',
  },
  addLabel: {
    flex: 1,
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 18,
  },
  faces: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginRight: -6,
  },
  face: {
    fontSize: 44,
    marginTop: 14,
  },
  faceBack: {
    marginRight: -18,
    marginBottom: 10,
    fontSize: 40,
  },
  friends: {
    marginTop: 14,
    paddingHorizontal: 20,
    gap: 6,
  },
  friend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    height: 52,
  },
  friendName: {
    flex: 1,
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 16,
  },
  powerMoves: {
    marginTop: 36,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: t.row,
    borderRadius: 24,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  powerTitle: {
    color: t.white,
    fontFamily: font.bold,
    fontSize: 20,
  },
  tiktok: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: t.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rows: {
    marginTop: 14,
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
    gap: 16,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    color: t.white,
    fontFamily: font.medium,
    fontSize: 18,
  },
  outArrow: {
    transform: [{ rotate: '45deg' }],
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    borderWidth: 2.5,
    borderColor: t.white,
    padding: 3,
  },
  knob: {
    width: 19,
    height: 19,
    borderRadius: 10,
  },
  version: {
    marginTop: 34,
    alignItems: 'center',
    gap: 8,
  },
  versionLogo: {
    opacity: 0.8,
  },
  versionText: {
    color: '#4A4A4A',
    fontFamily: font.medium,
    fontSize: 12,
  },
});
