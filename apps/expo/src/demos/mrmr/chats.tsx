import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';

import { ago, Avatar } from './avatar';
import { MaskedView } from './masked';
import { people, type Community, type Dm, type Message } from './data';
import { mr } from './theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();
const HEADER = 50;
/** How far the list scrolls before the bar over it is fully blurred. */
const BLUR_IN = 24;
const AnimatedBlur = Animated.createAnimatedComponent(BlurView);
const FILTERS = ['All', 'Communities', 'DMs'] as const;
type Filter = (typeof FILTERS)[number];
const OPEN = { duration: 420, dampingRatio: 1 } as const;
const MOVE = LinearTransition.springify().duration(420).dampingRatio(1);

type Props = {
  communities: Community[];
  dms: Dm[];
  onOpenRoom: (communityId: string, roomIndex: number) => void;
  onOpenDm: (dmId: string) => void;
};

type Item =
  | { kind: 'dm'; dm: Dm; last?: Message }
  | { kind: 'group'; community: Community; last?: Message; unread: number };

const lastOf = (ms: Message[]) => ms[ms.length - 1];
const preview = (m?: Message) => m?.text || (m?.image ? 'Photo' : '');

/** The Chats tab: DMs and communities by latest activity; communities fold open to their rooms. */
export function Chats({ communities, dms, onOpenRoom, onOpenDm }: Props) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('All');
  const [expanded, setExpanded] = useState<string | null>(null);
  const headerH = insets.top + HEADER;
  // The dark blur is a little grey by itself, so at rest there is none and the bar is as black as the page.
  // No blur has to mean hidden: one laid out while the demo slides in sticks at full strength, whatever its intensity.
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const blur = useAnimatedProps(() => ({ intensity: 15 * Math.min(1, Math.max(0, scrollY.get() / BLUR_IN)) }));
  const bar = useAnimatedStyle(() => ({ opacity: scrollY.get() > 0.5 ? 1 : 0 }));
  const shade = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, scrollY.get() / BLUR_IN)) }));

  const items: Item[] = [
    ...dms.map((dm): Item => ({ kind: 'dm', dm, last: lastOf(dm.messages) })),
    ...communities.map((c): Item => {
      const last = c.rooms
        .map((r) => lastOf(r.messages))
        .filter(Boolean)
        .sort((a, b) => b.at - a.at)[0];
      return { kind: 'group', community: c, last, unread: c.rooms.reduce((n, r) => n + (r.unread ?? 0), 0) };
    }),
  ]
    .filter((i) => (filter === 'All' ? true : filter === 'DMs' ? i.kind === 'dm' : i.kind === 'group'))
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));

  const anyUnread = dms.some((d) => d.unread) || communities.some((c) => c.rooms.some((r) => r.unread));

  /** Tapping a community opens its most recently active room. */
  const openLatest = (c: Community) => {
    let best = 0;
    c.rooms.forEach((r, i) => {
      if ((lastOf(r.messages)?.at ?? 0) > (lastOf(c.rooms[best].messages)?.at ?? 0)) best = i;
    });
    onOpenRoom(c.id, best);
  };

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: headerH, paddingBottom: insets.bottom + 110 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((f) => {
            const on = f === filter;
            return (
              <Pressable
                key={f}
                onPress={() => {
                  if (f !== filter) Haptics.selectionAsync();
                  setFilter(f);
                }}
                style={[styles.filter, on && styles.filterOn]}>
                <Text style={[styles.filterText, on && styles.filterTextOn]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {items.map((item) =>
          item.kind === 'dm' ? (
            <Animated.View key={item.dm.id} entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} layout={MOVE}>
              <DmRow dm={item.dm} last={item.last} onPress={() => onOpenDm(item.dm.id)} />
            </Animated.View>
          ) : (
            <Animated.View key={item.community.id} entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} layout={MOVE}>
              <GroupRow
                community={item.community}
                last={item.last}
                unread={item.unread}
                open={expanded === item.community.id}
                onPress={() => openLatest(item.community)}
                onToggle={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setExpanded((e) => (e === item.community.id ? null : item.community.id));
                }}
                onRoom={(i) => onOpenRoom(item.community.id, i)}
              />
            </Animated.View>
          ),
        )}
      </Animated.ScrollView>

      {/* Progressive blur behind the title, once something is behind it. */}
      <Animated.View pointerEvents="none" style={[styles.headerBlur, { height: headerH + 50 }, bar]}>
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient
              colors={['#000', '#000', 'rgba(0,0,0,0.5)', 'transparent']}
              locations={[0, 0.5, 0.78, 1]}
              style={StyleSheet.absoluteFill}
            />
          }>
          <AnimatedBlur animatedProps={blur} tint="systemChromeMaterialDark" style={StyleSheet.absoluteFill} />
          <Animated.View style={[StyleSheet.absoluteFill, shade]}>
            <LinearGradient colors={['#000', 'rgba(0,0,0,0.85)', 'rgba(0,0,0,0.3)']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </MaskedView>
      </Animated.View>
      <View pointerEvents="none" style={[styles.header, { paddingTop: insets.top, height: headerH }]}>
        <Text style={styles.title}>Chats</Text>
      </View>

      <TabBar bottom={insets.bottom} unread={anyUnread} />
    </View>
  );
}

function DmRow({ dm, last, onPress }: { dm: Dm; last?: Message; onPress: () => void }) {
  const p = people[dm.with];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Avatar profile={p} size={56} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {p?.firstName}
        </Text>
        <Text style={styles.last} numberOfLines={1}>
          {preview(last)}
        </Text>
      </View>
      <View style={styles.meta}>
        <Text style={styles.time}>{last ? ago(last.at) : ''}</Text>
        {!!dm.unread && <Badge n={dm.unread} />}
      </View>
      <View style={styles.rowLine} />
    </Pressable>
  );
}

type GroupRowProps = {
  community: Community;
  last?: Message;
  unread: number;
  open: boolean;
  onPress: () => void;
  onToggle: () => void;
  onRoom: (index: number) => void;
};

function GroupRow({ community: c, last, unread, open, onPress, onToggle, onRoom }: GroupRowProps) {
  const p = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    p.set(withSpring(open ? 1 : 0, OPEN));
  }, [open, p]);
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.get() * 90}deg` }] }));
  // The preview line folds away as the rooms fold out.
  const lastLine = useAnimatedStyle(() => ({ opacity: 1 - p.get(), height: 20 * (1 - p.get()) }));
  const line = useAnimatedStyle(() => ({ opacity: 1 - p.get() }));
  const author = last && !last.system ? `${people[last.author]?.firstName}: ` : '';

  return (
    <View>
      <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Image source={c.image} style={styles.groupImage} transition={0} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {c.name}
          </Text>
          <Animated.View style={[{ overflow: 'hidden' }, lastLine]}>
            <Text style={[styles.last, last?.system && styles.system]} numberOfLines={1}>
              {last ? author + preview(last) : 'No messages'}
            </Text>
          </Animated.View>
        </View>
        <View style={styles.meta}>
          <Text style={styles.time}>{last ? ago(last.at) : ''}</Text>
          <View style={styles.metaBottom}>
            {unread > 0 && <Badge n={unread} />}
            <Pressable onPress={onToggle} hitSlop={14} accessibilityLabel={open ? 'Hide rooms' : 'Show rooms'}>
              <Animated.View style={chevron}>
                <Icon sf="chevron.right" ion="chevron-forward" size={15} color="#666" weight="semibold" />
              </Animated.View>
            </Pressable>
          </View>
        </View>
        <Animated.View style={[styles.rowLine, line]} />
      </Pressable>

      <Expand progress={open}>
        <View style={styles.rooms}>
          {c.rooms.map((r, i) => {
            const rl = lastOf(r.messages);
            const who = rl && !rl.system ? `${people[rl.author]?.firstName}: ` : '';
            return (
              <Pressable key={r.id} onPress={() => onRoom(i)} style={({ pressed }) => [styles.room, pressed && styles.pressed]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roomName} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <Text style={[styles.roomLast, rl?.system && styles.system]} numberOfLines={1}>
                    {rl ? who + preview(rl) : 'No messages yet'}
                  </Text>
                </View>
                <View style={styles.roomMeta}>
                  <Text style={styles.roomTime}>{rl ? ago(rl.at) : '—'}</Text>
                  {!!r.unread && <Badge n={r.unread} small />}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.roomsLine} />
      </Expand>
    </View>
  );
}

/**
 * An accordion: measures its content off-screen-height, then springs its own
 * height open on the UI thread so the rows below glide down with it.
 */
function Expand({ progress: open, children }: { progress: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(open);
  const h = useSharedValue(0);
  const p = useSharedValue(open ? 1 : 0);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    p.set(withSpring(open ? 1 : 0, OPEN));
  }, [open, p]);

  const style = useAnimatedStyle(() => ({ height: h.get() * p.get() }));
  const fade = useAnimatedStyle(() => ({ opacity: Math.min(1, p.get() * 1.6), transform: [{ translateY: (1 - p.get()) * -8 }] }));

  if (!mounted) return null;
  return (
    <Animated.View style={[styles.expand, style]}>
      <Animated.View style={[styles.expandInner, fade]} onLayout={(e) => h.set(e.nativeEvent.layout.height)}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

function Badge({ n, small }: { n: number; small?: boolean }) {
  return (
    <View style={[styles.badge, small && styles.badgeSmall]}>
      <Text style={[styles.badgeText, small && { fontSize: 11 }]}>{n > 99 ? '99+' : n}</Text>
    </View>
  );
}

const TABS = [
  { sf: 'house', ion: 'home-outline', label: 'Home' },
  { sf: 'message.fill', ion: 'chatbubble', label: 'Chats' },
  { sf: 'bell', ion: 'notifications-outline', label: 'Notifications' },
] as const;

/** The app's three icon-only tabs; Chats is the one we're on. */
function TabBar({ bottom, unread }: { bottom: number; unread: boolean }) {
  const icons = (
    <View style={styles.tabRow}>
      {TABS.map((t, i) => (
        <Pressable key={t.sf} style={styles.tab} accessibilityRole="button" accessibilityLabel={t.label}>
          <Icon sf={t.sf} ion={t.ion} size={23} color={i === 1 ? mr.text : 'rgba(255,255,255,0.55)'} />
          {i === 1 && unread && <View style={styles.tabDot} />}
        </Pressable>
      ))}
    </View>
  );
  return (
    <View pointerEvents="box-none" style={[styles.tabWrap, { bottom: Math.max(bottom - 4, 14) }]}>
      {HAS_GLASS ? (
        <GlassView colorScheme="dark" style={styles.tabBar}>
          {icons}
        </GlassView>
      ) : (
        <BlurView intensity={40} tint="systemChromeMaterialDark" style={[styles.tabBar, styles.tabFlat]}>
          {icons}
        </BlurView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: mr.bg },
  headerBlur: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  title: { color: mr.text, fontSize: 18, fontWeight: '700' },
  filters: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16, gap: 10 },
  filter: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#2C2C2E' },
  filterOn: { backgroundColor: mr.surface, borderColor: mr.pink },
  filterText: { fontSize: 14, fontWeight: '600', letterSpacing: 0.3, color: '#8E8E93' },
  filterTextOn: { color: mr.pink },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  rowLine: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: mr.divider },
  pressed: { opacity: 0.7 },
  groupImage: { width: 56, height: 56, borderRadius: 12 },
  info: { flex: 1, justifyContent: 'center' },
  name: { color: mr.text, fontSize: 17, fontWeight: '600', marginBottom: 4 },
  last: { color: mr.textSecondary, fontSize: 15 },
  system: { fontStyle: 'italic', opacity: 0.8 },
  meta: { alignItems: 'flex-end', justifyContent: 'space-between', minHeight: 56, paddingVertical: 4 },
  metaBottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { color: mr.textMuted, fontSize: 14, marginBottom: 4 },
  badge: {
    backgroundColor: mr.pink,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSmall: { borderRadius: 9, minWidth: 18, height: 18, paddingHorizontal: 5 },
  badgeText: { color: '#000', fontSize: 12, fontWeight: '600' },
  expand: { overflow: 'hidden' },
  expandInner: { position: 'absolute', top: 0, left: 0, right: 0 },
  rooms: { backgroundColor: '#121212', paddingTop: 4 },
  roomsLine: { height: 1, backgroundColor: mr.divider },
  room: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingLeft: 32, paddingRight: 16 },
  roomName: { color: mr.text, fontSize: 15, fontWeight: '500', marginBottom: 4 },
  roomLast: { color: mr.textSecondary, fontSize: 14 },
  roomMeta: { alignItems: 'flex-end', gap: 4, marginLeft: 12 },
  roomTime: { color: mr.textMuted, fontSize: 12 },
  tabWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  tabBar: { borderRadius: 32, borderCurve: 'continuous', overflow: 'hidden' },
  tabFlat: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.14)' },
  tabRow: { flexDirection: 'row', paddingHorizontal: 8, height: 62, alignItems: 'center' },
  tab: { width: 74, height: 54, alignItems: 'center', justifyContent: 'center' },
  tabDot: { position: 'absolute', top: 11, right: 20, width: 9, height: 9, borderRadius: 5, backgroundColor: mr.pink },
});
