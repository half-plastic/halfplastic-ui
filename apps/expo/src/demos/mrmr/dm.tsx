import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';

import { Avatar, stamp } from './avatar';
import { ImageViewer } from './community';
import { Composer, useKeyboardLift } from './composer';
import { ME, people, type Dm, type Message } from './data';
import { MessageSheet } from './message-sheet';
import { emojiFor, mr, type ReactionKey } from './theme';

type Props = {
  dm: Dm;
  onBack: () => void;
  onSend: (text: string, replyTo?: string) => void;
  onReact: (m: Message, key: ReactionKey) => void;
  onDelete: (m: Message) => void;
};

const R = 18;
const R_SMALL = 4;

/** One-to-one chat: bubbles that tuck together when the same person sends a run. */
export function DmScreen({ dm, onBack, onSend, onReact, onDelete }: Props) {
  const insets = useSafeAreaInsets();
  const other = people[dm.with];
  const [menu, setMenu] = useState<Message | null>(null);
  const [replying, setReplying] = useState<Message | null>(null);
  const [viewer, setViewer] = useState<Message | null>(null);
  const [stamps, setStamps] = useState<Set<string>>(new Set());
  const [composerH, setComposerH] = useState(80);
  const { style: lift } = useKeyboardLift();
  const data = useMemo(() => [...dm.messages].reverse(), [dm.messages]);
  const byId = useMemo(() => new Map(dm.messages.map((m) => [m.id, m])), [dm.messages]);
  const headerH = insets.top + 58;

  const toggleStamp = (id: string) =>
    setStamps((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.list, lift]}>
        <FlatList
          data={data}
          inverted
          keyExtractor={(m) => m.id}
          keyboardDismissMode="interactive"
          alwaysBounceVertical
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, paddingTop: composerH + 10, paddingBottom: headerH + 10 }}
          renderItem={({ item: m, index }) => {
            const newer = data[index - 1];
            const older = data[index + 1];
            const isMe = m.author === ME;
            const prevSame = older?.author === m.author;
            const nextSame = newer?.author === m.author;
            const reply = m.replyTo ? byId.get(m.replyTo) : undefined;
            const corners = {
              borderTopLeftRadius: !isMe && prevSame ? R_SMALL : R,
              borderTopRightRadius: isMe && prevSame ? R_SMALL : R,
              borderBottomLeftRadius: !isMe && nextSame ? R_SMALL : R,
              borderBottomRightRadius: isMe && nextSame ? R_SMALL : R,
            };
            return (
              <View style={[styles.row, isMe ? styles.rowMe : null, { marginTop: prevSame ? 2 : 7 }]}>
                {!isMe && (
                  <View style={styles.avatarSlot}>
                    {!nextSame && (
                      <Pressable accessibilityRole="button" accessibilityLabel={other?.firstName}>
                        <Avatar profile={other} size={28} />
                      </Pressable>
                    )}
                  </View>
                )}
                <View style={[styles.column, { alignItems: isMe ? 'flex-end' : 'flex-start' }]}>
                  {reply && (
                    <View style={styles.reply}>
                      <View style={styles.replyBar} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.replyName}>{people[reply.author]?.firstName}</Text>
                        <Text style={styles.replyText} numberOfLines={2}>
                          {reply.text || 'Photo'}
                        </Text>
                      </View>
                    </View>
                  )}
                  {m.deleted ? (
                    <View style={[styles.bubble, isMe ? styles.mine : styles.theirs, corners, { opacity: 0.6 }]}>
                      <Text style={[styles.text, { fontStyle: 'italic', opacity: 0.7 }]}>This message has been deleted</Text>
                    </View>
                  ) : (
                    !!m.text && (
                      <Pressable
                        onPress={() => toggleStamp(m.id)}
                        onLongPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                          setMenu(m);
                        }}
                        delayLongPress={300}
                        style={({ pressed }) => [styles.bubble, isMe ? styles.mine : styles.theirs, corners, pressed && { opacity: 0.85 }]}>
                        <Text style={styles.text}>{m.text}</Text>
                      </Pressable>
                    )
                  )}
                  {m.image && !m.deleted && (
                    <Pressable onPress={() => setViewer(m)} style={styles.imageWrap}>
                      <Image source={m.image} style={styles.image} contentFit="cover" transition={0} />
                    </Pressable>
                  )}
                  {!!m.reactions?.length && (
                    <View style={styles.reactions}>
                      {m.reactions.map((r) => (
                        <Pressable key={r.key} onPress={() => onReact(m, r.key)} style={[styles.pill, r.mine && styles.pillMine]}>
                          <Text style={{ fontSize: 12 }}>{emojiFor(r.key)}</Text>
                          {r.count > 1 && <Text style={styles.pillCount}>{r.count}</Text>}
                        </Pressable>
                      ))}
                    </View>
                  )}
                  {stamps.has(m.id) && (
                    <Animated.Text entering={FadeIn.duration(160)} layout={LinearTransition} style={styles.stamp}>
                      {stamp(m.at)}
                    </Animated.Text>
                  )}
                </View>
              </View>
            );
          }}
        />
      </Animated.View>

      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable onPress={onBack} hitSlop={20} style={{ padding: 2 }} accessibilityLabel="Back">
          <Icon sf="chevron.left" ion="chevron-back" size={24} color={mr.text} weight="semibold" />
        </Pressable>
        <Pressable style={styles.headerInfo} accessibilityRole="button" accessibilityLabel={other?.firstName}>
          <Avatar profile={other} size={36} />
          <Text style={styles.headerName} numberOfLines={1}>
            {other?.firstName}
          </Text>
        </Pressable>
        <Pressable style={styles.more} accessibilityLabel="More">
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={20} color={mr.text} weight="medium" />
        </Pressable>
      </View>

      <Composer
        onHeight={setComposerH}
        replyingTo={replying}
        onCancelReply={() => setReplying(null)}
        onSend={(text) => {
          onSend(text, replying?.id);
          setReplying(null);
        }}
      />

      <MessageSheet message={menu} onDismiss={() => setMenu(null)} onReact={onReact} onReply={setReplying} onDelete={onDelete} />
      <ImageViewer message={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: mr.bg, overflow: 'hidden' },
  list: { flex: 1 },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 8,
    backgroundColor: mr.bg,
  },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 6 },
  headerName: { flex: 1, color: mr.text, fontSize: 18, fontWeight: '700' },
  more: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-end', width: '100%' },
  rowMe: { justifyContent: 'flex-end' },
  avatarSlot: { width: 28, marginRight: 8 },
  column: { maxWidth: '85%' },
  bubble: { paddingHorizontal: 16, paddingVertical: 10 },
  mine: { backgroundColor: mr.mine },
  theirs: { backgroundColor: mr.surface },
  text: { color: mr.text, fontSize: 16, lineHeight: 20 },
  imageWrap: { marginTop: 6, borderRadius: 12, overflow: 'hidden' },
  image: { width: 220, height: 220, borderRadius: 12 },
  reactions: { flexDirection: 'row', gap: 4, marginTop: -6, marginHorizontal: 6 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: mr.surfaceHi,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1.5,
    borderColor: mr.bg,
  },
  pillMine: { backgroundColor: '#4A1530' },
  pillCount: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  stamp: { color: mr.text, fontSize: 11, opacity: 0.5, marginTop: 2, marginHorizontal: 4 },
  reply: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: 8, marginBottom: 4, minWidth: 200 },
  replyBar: { width: 2, backgroundColor: mr.pink, borderRadius: 1, marginRight: 8 },
  replyName: { fontSize: 12, fontWeight: '600', color: mr.pink, marginBottom: 2 },
  replyText: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
});
