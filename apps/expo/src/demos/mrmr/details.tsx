import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';

import { Avatar } from './avatar';
import { MaskedView } from './masked';
import { people, type Community, type Role } from './data';
import { mr } from './theme';

const HEADER = 50;
const TABS = ['Rooms', 'Members', 'Info'] as const;
type Tab = (typeof TABS)[number];

type Props = {
  community: Community;
  onBack: () => void;
  onOpenRoom: (index: number) => void;
  onMember: (profileId: string) => void;
};

/** Tap the header in a community: its cover, your role, rooms, members, about. */
export function Details({ community: c, onBack, onOpenRoom, onMember }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Rooms');
  const headerH = insets.top + HEADER;
  const staff = c.role === 'ADMIN' || c.role === 'MODERATOR';
  const roleColor = staff ? mr.purple : mr.green;

  return (
    <View style={styles.root}>
      {/* The cover, blown up and blurred into the whole background. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={c.image} style={[StyleSheet.absoluteFill, { transform: [{ scale: 5.5 }] }]} blurRadius={200} contentFit="cover" />
        <BlurView intensity={30} tint="systemMaterialDark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)' }]} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: headerH, paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.hero}>
          <Image source={c.image} style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.5 }] }]} blurRadius={50} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.15)' }]} />
          <Image source={c.image} style={styles.heroImage} contentFit="cover" transition={0} />
        </View>

        <View style={styles.main}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>
              {c.name}
            </Text>
            <Pressable hitSlop={8} style={{ marginLeft: 4 }} accessibilityLabel="Share">
              <Icon sf="square.and.arrow.up" ion="share-outline" size={20} color="rgba(255,255,255,0.6)" />
            </Pressable>
            {c.visibility === 'PRIVATE' && (
              <View style={styles.private}>
                <Text style={styles.privateText}>PRIVATE</Text>
              </View>
            )}
          </View>

          <Text style={styles.joined}>
            Joined {new Date(c.joinedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </Text>

          <View style={[styles.badge, { backgroundColor: `${roleColor}1F`, borderColor: `${roleColor}4D` }]}>
            <Icon
              sf={c.role === 'ADMIN' ? 'checkmark.shield.fill' : c.role === 'MODERATOR' ? 'star.fill' : 'checkmark.circle.fill'}
              ion={c.role === 'ADMIN' ? 'shield-checkmark' : c.role === 'MODERATOR' ? 'star' : 'checkmark-circle'}
              size={14}
              color={roleColor}
            />
            <Text style={[styles.badgeText, { color: roleColor }]}>{roleLabel(c.role)}</Text>
          </View>

          <View style={styles.membersRow}>
            <Icon sf="person.2" ion="people-outline" size={14} color={mr.text} />
            <Text style={styles.membersText}>{c.memberCount.toLocaleString()} members</Text>
          </View>

          {c.role === 'ADMIN' && (
            <Pressable style={({ pressed }) => [styles.pending, pressed && { opacity: 0.7 }]}>
              <Icon sf="clock" ion="time-outline" size={17} color="#FFD700" />
              <Text style={styles.pendingText}>Pending Requests (3)</Text>
              <Icon sf="chevron.right" ion="chevron-forward" size={14} color="rgba(255,215,0,0.6)" weight="semibold" />
            </Pressable>
          )}

          <View style={styles.tabs}>
            {TABS.map((t) => (
              <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabOn]}>
                <Text style={[styles.tabText, tab === t && styles.tabTextOn]}>{t}</Text>
              </Pressable>
            ))}
          </View>

          <Animated.View key={tab} entering={FadeIn.duration(180)}>
            {tab === 'Rooms' && (
              <>
                <Text style={styles.section}>All Rooms ({c.rooms.length})</Text>
                {c.rooms.map((r, i) => (
                  <Pressable key={r.id} onPress={() => onOpenRoom(i)} style={({ pressed }) => [styles.card, styles.roomCard, pressed && { opacity: 0.7 }]}>
                    <View style={styles.roomIcon}>
                      <Icon sf="bubble.left.fill" ion="chatbox" size={17} color={mr.pink} />
                    </View>
                    <Text style={styles.roomName}>{r.name}</Text>
                    <Text style={styles.view}>view</Text>
                    <Icon sf="chevron.right" ion="chevron-forward" size={13} color="rgba(255,255,255,0.3)" weight="semibold" />
                  </Pressable>
                ))}
              </>
            )}

            {tab === 'Members' && (
              <>
                <Text style={styles.section}>Members ({c.members.length})</Text>
                <View style={[styles.card, { padding: 0, overflow: 'hidden' }]}>
                  {c.members.map((m, i) => {
                    const p = people[m.id];
                    return (
                      <View key={m.id}>
                        <Pressable onPress={() => onMember(m.id)} style={({ pressed }) => [styles.member, pressed && { opacity: 0.7 }]}>
                          <View style={styles.memberAvatar}>
                            <Avatar profile={p} size={44} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <View style={styles.memberNameRow}>
                              <Text style={styles.memberName}>{[p?.firstName, p?.lastName].filter(Boolean).join(' ')}</Text>
                              {m.role !== 'MEMBER' && (
                                <View style={styles.role}>
                                  <Text style={styles.roleText}>{m.role}</Text>
                                </View>
                              )}
                            </View>
                            {!!p?.bio && <Text style={styles.bio}>{p.bio}</Text>}
                          </View>
                        </Pressable>
                        {i < c.members.length - 1 && <View style={styles.divider} />}
                      </View>
                    );
                  })}
                </View>
              </>
            )}

            {tab === 'Info' && (
              <>
                <Text style={styles.section}>About</Text>
                <Text style={styles.about}>{c.about}</Text>
                {c.location && (
                  <>
                    <Text style={[styles.section, styles.gap]}>Location</Text>
                    <View style={[styles.card, { padding: 16, borderRadius: 16 }]}>
                      <View style={styles.locationHead}>
                        <Icon sf="mappin.and.ellipse" ion="location" size={17} color={mr.pink} />
                        <Text style={styles.locationName}>{c.location.locality || c.location.city}</Text>
                      </View>
                      {c.location.locality && c.location.city && <Text style={styles.locationCity}>{c.location.city}</Text>}
                    </View>
                  </>
                )}
                {c.tags.length > 0 && (
                  <>
                    <Text style={[styles.section, styles.gap]}>Tags</Text>
                    <View style={styles.tags}>
                      {c.tags.map((t) => (
                        <Pressable key={t} style={styles.tag} accessibilityRole="button" accessibilityLabel={t}>
                          <Text style={styles.tagText}>{t}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </>
                )}
              </>
            )}
          </Animated.View>
        </View>
      </ScrollView>

      {/* Progressive blur under the header. */}
      <View pointerEvents="none" style={[styles.headerBlur, { height: headerH + 50 }]}>
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient
              colors={['#000', '#000', 'rgba(0,0,0,0.6)', 'transparent']}
              locations={[0, 0.45, 0.75, 1]}
              style={StyleSheet.absoluteFill}
            />
          }>
          <LinearGradient colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.1)']} style={StyleSheet.absoluteFill} />
          <BlurView intensity={15} tint="systemChromeMaterialDark" style={StyleSheet.absoluteFill} />
        </MaskedView>
      </View>

      <View style={[styles.header, { paddingTop: insets.top, height: headerH }]}>
        <HeaderButton icon={{ sf: 'arrow.left', ion: 'arrow-back' }} onPress={onBack} label="Back" />
        <Text style={styles.headerTitle} numberOfLines={1}>
          {c.name}
        </Text>
        {c.role === 'ADMIN' && <HeaderButton icon={{ sf: 'square.and.pencil', ion: 'create-outline' }} label="Edit" />}
        <HeaderButton icon={{ sf: 'ellipsis', ion: 'ellipsis-horizontal' }} label="More" />
      </View>
    </View>
  );
}

function HeaderButton({ icon, onPress, label }: { icon: Pick<IconProps, 'sf' | 'ion'>; onPress?: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={styles.headerButton} accessibilityLabel={label}>
      <Icon {...icon} size={21} color={mr.text} weight="medium" />
    </Pressable>
  );
}

const roleLabel = (r: Role) => (r === 'ADMIN' ? 'Admin' : r === 'MODERATOR' ? 'Moderator' : 'Member');

const styles = StyleSheet.create({
  // The background is the cover scaled 5.5×: clip it, or it spills over
  // the screen underneath as this one slides away.
  root: { flex: 1, backgroundColor: mr.bg, overflow: 'hidden' },
  content: { paddingHorizontal: 20 },
  headerBlur: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  headerButton: { padding: 6 },
  headerTitle: { flex: 1, color: mr.text, fontSize: 18, fontWeight: '600', marginLeft: 8 },
  hero: { width: '100%', aspectRatio: 1, marginTop: 16, borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden' },
  heroImage: { width: '100%', height: '100%' },
  main: { paddingTop: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  title: { color: mr.text, fontSize: 28, fontWeight: '700', letterSpacing: -0.5, flexShrink: 1 },
  private: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  privateText: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.45)', letterSpacing: 0.3 },
  joined: { fontSize: 15, color: 'rgba(255,255,255,0.6)', marginBottom: 10 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 0.5,
    marginBottom: 10,
    gap: 5,
  },
  badgeText: { fontSize: 13, fontWeight: '500' },
  membersRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  membersText: { fontSize: 15, color: mr.text, fontWeight: '500' },
  pending: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.12)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  pendingText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#FFD700' },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 20, marginBottom: 24 },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  tabOn: { backgroundColor: mr.pink },
  tabText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.6)' },
  tabTextOn: { color: '#000' },
  section: { fontSize: 18, fontWeight: '600', color: mr.text, marginBottom: 12, letterSpacing: -0.3 },
  gap: { marginTop: 24 },
  card: { backgroundColor: mr.card, borderRadius: 14, borderWidth: 0.5, borderColor: mr.cardLine },
  roomCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginBottom: 8 },
  roomIcon: { width: 36, height: 36, borderRadius: 9, backgroundColor: mr.pinkSoft, alignItems: 'center', justifyContent: 'center' },
  roomName: { flex: 1, fontSize: 15, fontWeight: '600', color: mr.text },
  view: { fontSize: 13, color: 'rgba(255,255,255,0.35)', marginRight: 2 },
  member: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, gap: 12 },
  memberAvatar: { borderRadius: 24, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', padding: 0 },
  memberNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  memberName: { fontSize: 15, fontWeight: '600', color: mr.text },
  role: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(168,85,247,0.3)',
    backgroundColor: 'rgba(168,85,247,0.15)',
  },
  roleText: { fontSize: 10, fontWeight: '700', color: mr.purple, letterSpacing: 0.3 },
  bio: { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 17 },
  divider: { height: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginLeft: 72 },
  about: { fontSize: 15, color: mr.text, lineHeight: 22 },
  locationHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  locationName: { fontSize: 17, fontWeight: '600', color: mr.text },
  locationCity: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: mr.pinkSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: mr.pinkLine,
  },
  tagText: { fontSize: 13, color: mr.pink, fontWeight: '500' },
});
