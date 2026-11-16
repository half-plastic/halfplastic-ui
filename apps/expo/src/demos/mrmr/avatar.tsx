import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import type { Profile } from './data';
import { COLOURS } from './theme';

/** Round avatar; without a photo it's their initial on their colour. */
export function Avatar({ profile, size, opacity }: { profile?: Profile; size: number; opacity?: number }) {
  const box = { width: size, height: size, borderRadius: size / 2, opacity };
  if (profile?.avatar) {
    return <Image source={profile.avatar} style={box} contentFit="cover" transition={0} />;
  }
  const tint = profile?.colour ? COLOURS[profile.colour] : '#3A3A3C';
  return (
    <View style={[box, styles.fallback, { backgroundColor: `${tint}33` }]}>
      <Text style={[styles.initial, { color: tint, fontSize: size * 0.42 }]} allowFontScaling={false}>
        {profile?.firstName.slice(0, 1).toUpperCase() ?? '?'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initial: { fontWeight: '700' },
});

/** Discord-style: "2:30 PM", "Yesterday at 2:30 PM", "Jan 15, 2:30 PM". */
export function stamp(at: number) {
  const d = new Date(at);
  const now = new Date();
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  if (diff === 0) return time;
  if (diff === 1) return `Yesterday at ${time}`;
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${time}`;
}

/** Chats list: "5m", "3h", "2d". */
export function ago(at: number) {
  const mins = Math.max(0, Math.floor((Date.now() - at) / 60_000));
  if (mins < 60) return `${mins}m`;
  if (mins < 60 * 24) return `${Math.floor(mins / 60)}h`;
  return `${Math.floor(mins / 1440)}d`;
}
