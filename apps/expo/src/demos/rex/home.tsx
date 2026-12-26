import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Glass, RoundButton, Slot } from './glass';
import { TileStack } from './marks';
import { Menu } from './menu';
import type { MenuProps } from './menu.types';
import { titleOf, type Host, type Session, type Tab } from './model';
import { useLook, usePalette } from './theme';

const ROW = 52;
const BUTTON = 48;
/** Middle to middle, or edge to middle, going down the page. */
const GAP = 26;

type Props = {
  hosts: Host[];
  width: number;
  inset: number;
  bottom: number;
  push: SharedValue<number>;
  onOpen: (tab: Tab) => void;
  onAddTab: (hostId: string, sessionId?: string) => void;
};

/** Every machine, its sessions, and their tabs. */
export function Home({ hosts, width, inset, bottom, push, onOpen, onAddTab }: Props) {
  const { palette, setScheme } = useLook();
  const [closed, setClosed] = useState<string[]>([]);
  const [activity, setActivity] = useState(false);
  const [only, setOnly] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const shown = only ? hosts.filter((h) => h.id === only) : hosts;

  const slip = useAnimatedStyle(() => ({ transform: [{ translateX: -push.get() * width * 0.3 }] }));
  const dim = useAnimatedStyle(() => ({ opacity: push.get() * 0.09 }));

  const toggle = (id: string) => setClosed((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const icon = (h: Host) => (h.kind === 'laptop' ? ('laptopcomputer' as const) : ('server.rack' as const));
  const settings: MenuProps['groups'] = [
    {
      title: 'Appearance',
      items: [
        { label: 'Light', sf: 'sun.max', on: palette.scheme === 'light', onPress: () => setScheme('light') },
        { label: 'Dark', sf: 'moon', on: palette.scheme === 'dark', onPress: () => setScheme('dark') },
      ],
    },
  ];
  const near = (only ? hosts.find((h) => h.id === only) : undefined) ?? hosts[0];
  const adding: MenuProps['groups'] = [
    ...(near.sessions.length > 0 ? [{ title: 'New Tab', items: near.sessions.map((s) => ({ label: s.name, sf: 'plus.rectangle' as const, onPress: () => onAddTab(near.id, s.id) })) }] : []),
    { title: 'New Session', items: hosts.filter((h) => !h.warning).map((h) => ({ label: h.name, sf: icon(h), onPress: () => onAddTab(h.id) })) },
  ];
  const filters: MenuProps['groups'] = [
    { items: [{ label: 'All Machines', sf: 'square.stack', on: !only, onPress: () => setOnly(null) }] },
    { items: hosts.map((h) => ({ label: h.name, sf: icon(h), on: only === h.id, onPress: () => setOnly(h.id) })) },
  ];

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette.home }, slip]}>
      <ScrollView
        style={styles.fill}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical
        contentContainerStyle={{ paddingTop: inset - 1, paddingBottom: bottom + 80 }}>
        {shown.map((host, i) => (
          <View key={host.id} style={i > 0 && (shown[i - 1].sessions.length > 0 ? styles.next : styles.nextBare)}>
            <View style={styles.host}>
              <View style={styles.machine}>
                <Icon sf={icon(host)} ion={host.kind === 'laptop' ? 'laptop-outline' : 'server-outline'} size={32} color={palette.soft} />
              </View>
              <Text numberOfLines={1} style={[styles.hostName, { color: palette.text }]}>
                {host.name}
              </Text>
              {host.warning && (
                <Pressable hitSlop={12} style={styles.warn} accessibilityRole="button" accessibilityLabel="Connection problem" onPress={() => setNote((n) => (n === host.id ? null : host.id))}>
                  <Icon sf="exclamationmark.circle" ion="alert-circle-outline" size={21} color={palette.warn} />
                </Pressable>
              )}
              <Menu
                label={`${host.name} options`}
                width={48}
                height={ROW - 4}
                scheme={palette.scheme}
                groups={[
                  { items: [{ label: 'New Session', sf: 'plus', onPress: () => onAddTab(host.id) }] },
                  {
                    items: [
                      { label: 'Collapse All', sf: 'chevron.right', onPress: () => setClosed((c) => [...new Set([...c, ...host.sessions.map((s) => s.id)])]) },
                      { label: 'Expand All', sf: 'chevron.down', onPress: () => setClosed((c) => c.filter((id) => !host.sessions.some((s) => s.id === id))) },
                    ],
                  },
                ]}>
                <Icon sf="ellipsis" ion="ellipsis-horizontal" size={17} weight="medium" color={palette.soft} />
              </Menu>
            </View>
            {note === host.id && <Text style={[styles.none, styles.note, { color: palette.soft }]}>{host.warning}</Text>}
            {host.sessions.map((s, j) => (
              <Group key={s.id} session={s} first={j === 0} open={!closed.includes(s.id)} activity={activity} onToggle={() => toggle(s.id)} onOpen={onOpen} />
            ))}
            {host.sessions.length === 0 && !host.warning && <Text style={[styles.none, { color: palette.soft }]}>No sessions</Text>}
          </View>
        ))}
      </ScrollView>

      <LinearGradient pointerEvents="none" colors={[`${palette.home}00`, `${palette.home}E6`]} style={[styles.foot, { height: bottom + 74 }]} />
      <View pointerEvents="box-none" style={[styles.bar, { bottom: Math.max(bottom - 5, 14) }]}>
        <Glass interactive style={styles.round}>
          <Menu label="Settings" groups={settings} width={BUTTON} height={BUTTON} scheme={palette.scheme}>
            <Icon sf="gear" ion="settings-outline" size={26} color={palette.text} />
          </Menu>
        </Glass>
        <View pointerEvents="none" style={styles.fill} />
        <Glass interactive style={styles.pair}>
          <Slot sf="magnifyingglass" ion="search" label="Search" width={BUTTON} size={23} />
          <Menu label="Show machines" groups={filters} width={BUTTON} height={BUTTON} scheme={palette.scheme}>
            <Icon sf="line.3.horizontal.decrease" ion="filter" size={23} color={only ? palette.accent : palette.text} />
          </Menu>
        </Glass>
        <RoundButton label="Activity" size={BUTTON} selected={activity} tint={activity ? '#0A66FF' : undefined} onPress={() => setActivity((a) => !a)}>
          <Icon sf="eye" ion="eye-outline" size={28} color={activity ? '#FFFFFF' : palette.text} />
        </RoundButton>
        <Glass interactive style={styles.round}>
          <Menu label="New" groups={adding} width={BUTTON} height={BUTTON} scheme={palette.scheme}>
            <Icon sf="plus" ion="add" size={21} color={palette.text} />
          </Menu>
        </Glass>
      </View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dim]} />
    </Animated.View>
  );
}

type GroupProps = { session: Session; first: boolean; open: boolean; activity: boolean; onToggle: () => void; onOpen: (tab: Tab) => void };

/** A session's tabs on one card, which folds away under its name. */
function Group({ session, first, open, activity, onToggle, onOpen }: GroupProps) {
  const palette = usePalette();
  const tall = session.tabs.length * ROW;
  const target = open ? tall : 0;
  const fold = useAnimatedStyle(() => ({ height: withTiming(target, { duration: 260 }), opacity: withTiming(open ? 1 : 0, { duration: 200 }) }));
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? '0deg' : '-90deg', { duration: 220 }) }] }));
  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={session.name}
        accessibilityState={{ expanded: open }}
        style={[styles.session, first && styles.firstSession]}>
        <Text numberOfLines={1} style={[styles.sessionName, { color: palette.soft }]}>
          {session.name}
        </Text>
        <Animated.View style={turn}>
          <Icon sf="chevron.down" ion="chevron-down" size={13} weight="medium" color={palette.soft} />
        </Animated.View>
      </Pressable>
      <Animated.View style={[styles.card, { backgroundColor: palette.card }, fold]}>
        {session.tabs.map((tab, i) => (
          <Row key={tab.id} tab={tab} last={i === session.tabs.length - 1} activity={activity} onOpen={onOpen} />
        ))}
      </Animated.View>
    </View>
  );
}

function Row({ tab, last, activity, onOpen }: { tab: Tab; last: boolean; activity: boolean; onOpen: (tab: Tab) => void }) {
  const palette = usePalette();
  const { name, path } = titleOf(tab);
  return (
    <Pressable
      onPress={() => onOpen(tab)}
      accessibilityRole="button"
      accessibilityLabel={`${name} ${path}`.trim()}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.cardPressed }]}>
      <TileStack panes={tab.panes} active={tab.active} scheme={palette.scheme} />
      <View style={[styles.rowBody, !last && { borderBottomWidth: 0.67, borderColor: palette.line }]}>
        <View style={styles.fill}>
          <Text numberOfLines={1} style={[styles.name, activity && styles.nameTight, { color: palette.text }]}>
            {name}
            {path !== '' && <Text style={{ color: palette.path }}> {path}</Text>}
          </Text>
          {activity && (
            <Text numberOfLines={1} style={[styles.status, { color: palette.soft }]}>
              {tab.status}
            </Text>
          )}
        </View>
        {activity && <Text style={[styles.status, { color: palette.faint }]}>{tab.ago}</Text>}
        <Icon sf="chevron.right" ion="chevron-forward" size={13} weight="medium" color={palette.soft} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  next: { marginTop: GAP },
  /** After a machine with nothing under it. */
  nextBare: { marginTop: 18 },
  host: { height: ROW, paddingLeft: 32, paddingRight: 16, flexDirection: 'row', alignItems: 'center' },
  machine: { width: 30, alignItems: 'center' },
  hostName: { flex: 1, marginLeft: 14.5, fontSize: 17, fontWeight: '600', letterSpacing: -0.3 },
  warn: { marginRight: 9 },
  none: { marginLeft: 32.5, fontSize: 16.5, lineHeight: 22, letterSpacing: -0.2, marginTop: 4, marginBottom: 4 },
  note: { marginRight: 32, fontSize: 14, lineHeight: 19 },
  session: { height: GAP * 2, paddingLeft: 32.5, paddingRight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  /** The first one sits closer to its machine. */
  firstSession: { height: 44, paddingBottom: 8, marginTop: 0 },
  sessionName: { flex: 1, fontSize: 15, fontWeight: '600', letterSpacing: -0.1 },
  card: { marginHorizontal: 16, borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden' },
  row: { height: ROW, paddingLeft: 18, flexDirection: 'row', alignItems: 'center' },
  rowBody: { flex: 1, height: ROW, marginLeft: 10.5, marginRight: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 17, letterSpacing: -0.35 },
  nameTight: { fontSize: 16 },
  status: { fontSize: 13, letterSpacing: -0.05 },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: { position: 'absolute', left: 28, right: 28, flexDirection: 'row', gap: 12 },
  round: { width: BUTTON, height: BUTTON, borderRadius: BUTTON / 2 },
  pair: { height: BUTTON, borderRadius: BUTTON / 2, flexDirection: 'row' },
  dim: { backgroundColor: '#000' },
});
