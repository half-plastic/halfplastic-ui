import { Image } from 'expo-image';
import { memo, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { Avatar, stamp } from './avatar';
import { people, type Message } from './data';
import { COLOURS, emojiFor, mr, type ReactionKey } from './theme';

export type RoomHandlers = {
  onLongPress: (m: Message) => void;
  onReact: (m: Message, key: ReactionKey) => void;
  onImage: (m: Message) => void;
};

type Props = RoomHandlers & {
  messages: Message[];
  /** Space under the newest message (the composer floats over it). */
  bottomInset: number;
};

/** One room's messages, newest at the bottom. */
export function RoomMessages({ messages, bottomInset, ...handlers }: Props) {
  const list = useRef<FlatList<Message>>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  // Inverted list: newest first.
  const data = useMemo(() => [...messages].reverse(), [messages]);
  const byId = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);

  const jumpTo = (id: string) => {
    const index = data.findIndex((m) => m.id === id);
    if (index < 0) return;
    list.current?.scrollToIndex({ index, viewPosition: 0.5, animated: true });
    setHighlight(id);
    setTimeout(() => setHighlight((h) => (h === id ? null : h)), 1500);
  };

  return (
    <FlatList
      ref={list}
      data={data}
      inverted
      keyExtractor={(m) => m.id}
      renderItem={({ item }) => (
        <Row
          message={item}
          replyTo={item.replyTo ? byId.get(item.replyTo) : undefined}
          highlighted={highlight === item.id}
          onJump={jumpTo}
          {...handlers}
        />
      )}
      onScrollToIndexFailed={(e) =>
        list.current?.scrollToOffset({ offset: e.averageItemLength * e.index, animated: true })
      }
      keyboardDismissMode="interactive"
      alwaysBounceVertical
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingTop: bottomInset }]}
    />
  );
}

type RowProps = RoomHandlers & {
  message: Message;
  replyTo?: Message;
  highlighted: boolean;
  onJump: (id: string) => void;
};

const Row = memo(function Row({ message: m, replyTo, highlighted, onJump, onLongPress, onReact, onImage }: RowProps) {
  const author = people[m.author];

  if (m.system) {
    return (
      <View style={styles.system}>
        <Avatar profile={author} size={22} />
        <Text style={styles.systemText}>{m.text}</Text>
      </View>
    );
  }

  const name = author?.colour ? COLOURS[author.colour] : mr.text;

  return (
    <Pressable
      // A message, not a button: only holding it does something.
      haptic={false}
      onLongPress={() => {
        if (m.deleted) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onLongPress(m);
      }}
      delayLongPress={300}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      {highlighted && <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(500)} style={styles.highlight} />}
      <Avatar profile={author} size={38} opacity={m.deleted ? 0.5 : undefined} />
      <View style={styles.body}>
        <View style={styles.head}>
          <Text style={[styles.name, { color: name }, m.deleted && styles.dim]}>{author?.firstName ?? 'Unknown'}</Text>
          <Text style={styles.time}>{stamp(m.at)}</Text>
        </View>

        {m.deleted ? (
          <Text style={styles.deleted}>This message has been deleted</Text>
        ) : (
          <>
            {replyTo && (
              <Pressable onPress={() => onJump(replyTo.id)} style={styles.reply}>
                <View style={styles.replyBar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.replyName}>{people[replyTo.author]?.firstName}</Text>
                  <Text style={styles.replyText} numberOfLines={2}>
                    {replyTo.deleted ? 'This message has been deleted' : replyTo.text || (replyTo.image ? 'Photo' : '')}
                  </Text>
                </View>
              </Pressable>
            )}
            {!!m.text && <Text style={styles.text}>{m.text}</Text>}
            {m.image && (
              <Pressable onPress={() => onImage(m)} style={styles.imageWrap}>
                <Image source={m.image} style={styles.image} contentFit="cover" transition={0} />
              </Pressable>
            )}
            {!!m.reactions?.length && (
              <Animated.View layout={LinearTransition.duration(180)} style={styles.reactions}>
                {m.reactions.map((r) => (
                  <Animated.View key={r.key} entering={FadeIn.duration(160)} layout={LinearTransition.duration(180)}>
                    <Pressable
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        onReact(m, r.key);
                      }}
                      style={[styles.pill, r.mine && styles.pillMine]}>
                      <Text style={styles.pillEmoji}>{emojiFor(r.key)}</Text>
                      <Text style={[styles.pillCount, r.mine && styles.pillCountMine]}>{r.count}</Text>
                    </Pressable>
                  </Animated.View>
                ))}
              </Animated.View>
            )}
          </>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  content: { paddingHorizontal: 14, paddingBottom: 18 },
  row: { flexDirection: 'row', marginBottom: 22, gap: 10 },
  rowPressed: { opacity: 0.9 },
  highlight: {
    position: 'absolute',
    top: -4,
    bottom: -4,
    left: -6,
    right: -6,
    borderRadius: 8,
    backgroundColor: 'rgba(250,201,227,0.15)',
  },
  body: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  name: { fontSize: 14.5, fontWeight: '600', letterSpacing: 0.2 },
  dim: { opacity: 0.5 },
  time: { color: mr.text, fontSize: 11, opacity: 0.5 },
  text: { color: mr.text, fontSize: 14.5, lineHeight: 19, marginBottom: 2 },
  deleted: { fontSize: 14, fontStyle: 'italic', color: 'rgba(255,255,255,0.4)' },
  imageWrap: { marginTop: 8, borderRadius: 12, overflow: 'hidden', alignSelf: 'flex-start' },
  image: { width: 240, height: 240, borderRadius: 12 },
  reply: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 8, marginBottom: 6 },
  replyBar: { width: 2, backgroundColor: mr.pink, borderRadius: 1, marginRight: 8 },
  replyName: { fontSize: 12, fontWeight: '600', color: mr.pink, marginBottom: 2 },
  replyText: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pillMine: { backgroundColor: mr.pinkSoft, borderColor: mr.pinkLine },
  pillEmoji: { fontSize: 14 },
  pillCount: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  pillCountMine: { color: mr.pink },
  system: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 10, paddingHorizontal: 16, gap: 8, marginBottom: 22 },
  systemText: { fontSize: 14, color: 'rgba(255,255,255,0.5)', fontStyle: 'italic', textAlign: 'center' },
});
