import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { clamp, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import type { Camera } from './camera';
import { Menu } from './menu';
import type { Host } from './model';

type Props = { hosts: Host[]; host: Host; front: number; camera: Camera; bottom: number; active: boolean; onHost: (id: string) => void };

/** Under the overview: which machine, which session, and how many there are. */
export function Footer({ hosts, host, front, camera, bottom, active, onHost }: Props) {
  const { zoom, page } = camera;
  const fade = useAnimatedStyle(() => ({ opacity: clamp((zoom.get() - 0.15) / 0.6, 0, 1) }));
  const wide = Math.min(270, 98 + host.name.length * 8.7);
  return (
    <Animated.View pointerEvents={active ? 'box-none' : 'none'} style={[styles.footer, { bottom }, fade]}>
      <LinearGradient pointerEvents="none" colors={['#00000000', '#000000E6', '#000000']} locations={[0, 0.45, 1]} style={[styles.shade, { bottom: -bottom }]} />
      <View style={[styles.pill, { width: wide }]}>
        <Menu
          label={`Machine: ${host.name}`}
          width={wide}
          height={PILL}
          scheme="dark"
          groups={[{ items: hosts.map((h) => ({ label: h.name, sf: h.kind === 'laptop' ? 'laptopcomputer' : 'server.rack', on: h.id === host.id, onPress: () => onHost(h.id) })) }]}>
          <View style={styles.inside}>
            <Icon sf={host.kind === 'laptop' ? 'laptopcomputer' : 'server.rack'} ion={host.kind === 'laptop' ? 'laptop-outline' : 'server-outline'} size={25} color="#EDEDED" />
            <Text numberOfLines={1} style={styles.machine}>
              {host.name}
            </Text>
            <Icon sf="chevron.up.chevron.down" ion="chevron-expand" size={13} weight="medium" color="#EDEDED" />
          </View>
        </Menu>
      </View>
      <View style={styles.names}>
        {host.sessions.length === 0 && <Text style={styles.session}>No sessions</Text>}
        {host.sessions.map((s, i) => (
          <Near key={s.id} page={page} at={i} last={host.sessions.length - 1} style={StyleSheet.absoluteFill}>
            <Text numberOfLines={1} style={styles.session}>
              {s.name}
            </Text>
          </Near>
        ))}
      </View>
      <View accessible accessibilityLabel={`Session ${front + 1} of ${host.sessions.length}`} style={styles.dots}>
        {host.sessions.map((s, i) => (
          <View key={s.id} style={styles.dot}>
            <Near page={page} at={i} last={host.sessions.length - 1} style={[StyleSheet.absoluteFill, styles.dot, styles.here]} />
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

type NearProps = { page: SharedValue<number>; at: number; last: number; style: StyleProp<ViewStyle>; children?: ReactNode };

/** Shown while its page is the nearest one. Kept off React so it changes in the very frame the page passes the middle. */
function Near({ page, at, last, style, children }: NearProps) {
  const shown = useAnimatedStyle(() => ({ opacity: Math.round(clamp(page.get(), 0, last)) === at ? 1 : 0 }));
  return <Animated.View style={[style, shown]}>{children}</Animated.View>;
}

const PILL = 39.6;
const styles = StyleSheet.create({
  footer: { position: 'absolute', left: 0, right: 0, height: 107, alignItems: 'center' },
  /** Thumbnails scroll away under it when there are more than fit. */
  shade: { position: 'absolute', left: 0, right: 0, top: -34 },
  pill: { height: PILL, borderRadius: PILL / 2, backgroundColor: '#1D1D1D', borderWidth: StyleSheet.hairlineWidth, borderColor: '#333333', overflow: 'hidden' },
  inside: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 16 },
  machine: { color: '#EDEDED', fontSize: 16, fontWeight: '500', letterSpacing: -0.1, flexShrink: 1 },
  session: { color: '#F2F2F2', fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.2, textAlign: 'center' },
  names: { height: 22, marginTop: 14, alignSelf: 'stretch', marginHorizontal: 40 },
  dots: { flexDirection: 'row', gap: 10, marginTop: 12.5, height: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4A4A4A' },
  here: { backgroundColor: '#FFFFFF' },
});
