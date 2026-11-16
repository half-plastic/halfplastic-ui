import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chats } from './chats';
import { CommunityScreen } from './community';
import { communities as seedCommunities, dms as seedDms, newMessage, type Community, type Dm, type Message } from './data';
import { Details } from './details';
import { DmScreen } from './dm';
import { Pushed, type PushedHandle } from './pushed';
import type { PagerHandle } from './room-pager';
import { mr, type ReactionKey } from './theme';

type Route = { kind: 'community'; id: string; room: number } | { kind: 'details'; id: string } | { kind: 'dm'; id: string };
type Entry = Route & { key: number };

const toggleReaction = (m: Message, key: ReactionKey): Message => {
  const list = m.reactions ?? [];
  const had = list.find((r) => r.key === key);
  let next;
  if (had?.mine) next = list.map((r) => (r.key === key ? { ...r, count: r.count - 1, mine: false } : r)).filter((r) => r.count > 0);
  else if (had) next = list.map((r) => (r.key === key ? { ...r, count: r.count + 1, mine: true } : r));
  else next = [...list, { key, count: 1, mine: true }];
  return { ...m, reactions: next };
};

const mapMessages = (ms: Message[], id: string, f: (m: Message) => Message) => ms.map((m) => (m.id === id ? f(m) : m));

/**
 * mrmr's Chats tab: DMs and communities, each community a set of rooms you
 * swipe between. No backend: sending, reacting, replying and deleting all
 * just edit the local copy.
 */
export function MrmrScreen() {
  const [communities, setCommunities] = useState<Community[]>(seedCommunities);
  const [dms, setDms] = useState<Dm[]>(seedDms);
  const [stack, setStack] = useState<Entry[]>([]);
  const pushed = useRef(new Map<number, PushedHandle | null>());
  const pagers = useRef(new Map<number, PagerHandle | null>());

  const push = (r: Route) => setStack((s) => [...s, { ...r, key: Date.now() }]);
  const pop = (key: number) => setStack((s) => s.filter((e) => e.key !== key));
  const back = (key: number) => pushed.current.get(key)?.back();

  const editRoom = (cid: string, roomId: string, f: (ms: Message[]) => Message[], seen = false) =>
    setCommunities((cs) =>
      cs.map((c) =>
        c.id !== cid
          ? c
          : { ...c, rooms: c.rooms.map((r) => (r.id !== roomId ? r : { ...r, messages: f(r.messages), unread: seen ? 0 : r.unread })) },
      ),
    );
  const editDm = (id: string, f: (ms: Message[]) => Message[]) =>
    setDms((ds) => ds.map((d) => (d.id === id ? { ...d, messages: f(d.messages) } : d)));

  const openRoom = (cid: string, room: number) => {
    const roomId = communities.find((c) => c.id === cid)?.rooms[room]?.id;
    if (roomId) editRoom(cid, roomId, (ms) => ms, true);
    push({ kind: 'community', id: cid, room });
  };
  const openDm = (id: string) => {
    setDms((ds) => ds.map((d) => (d.id === id ? { ...d, unread: 0 } : d)));
    push({ kind: 'dm', id });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" animated />
      <Chats communities={communities} dms={dms} onOpenRoom={openRoom} onOpenDm={openDm} />

      {stack.map((e, depth) => {
        let screen = null;
        if (e.kind === 'community') {
          const c = communities.find((x) => x.id === e.id)!;
          screen = (
            <CommunityScreen
              community={c}
              initialRoom={e.room}
              pagerRef={(h) => void pagers.current.set(e.key, h)}
              onBack={() => back(e.key)}
              onDetails={() => push({ kind: 'details', id: c.id })}
              onRoomSeen={(roomId) => editRoom(c.id, roomId, (ms) => ms, true)}
              onSend={(roomId, text, replyTo) => editRoom(c.id, roomId, (ms) => [...ms, newMessage(text, replyTo)], true)}
              onReact={(roomId, m, key) => editRoom(c.id, roomId, (ms) => mapMessages(ms, m.id, (x) => toggleReaction(x, key)))}
              onDelete={(roomId, m) => editRoom(c.id, roomId, (ms) => mapMessages(ms, m.id, (x) => ({ ...x, deleted: true })))}
            />
          );
        } else if (e.kind === 'details') {
          const c = communities.find((x) => x.id === e.id)!;
          const below = stack[depth - 1];
          screen = (
            <Details
              community={c}
              onBack={() => back(e.key)}
              onOpenRoom={(i) => {
                // Came from that community's rooms: slide back and swipe the
                // pager across, rather than stacking another copy.
                if (below?.kind === 'community' && below.id === c.id) {
                  back(e.key);
                  setTimeout(() => pagers.current.get(below.key)?.goTo(i), 260);
                } else {
                  openRoom(c.id, i);
                }
              }}
              onMember={(pid) => {
                const dm = dms.find((d) => d.with === pid);
                if (dm) openDm(dm.id);
              }}
            />
          );
        } else {
          const dm = dms.find((x) => x.id === e.id)!;
          screen = (
            <DmScreen
              dm={dm}
              onBack={() => back(e.key)}
              onSend={(text, replyTo) => editDm(dm.id, (ms) => [...ms, newMessage(text, replyTo)])}
              onReact={(m, key) => editDm(dm.id, (ms) => mapMessages(ms, m.id, (x) => toggleReaction(x, key)))}
              onDelete={(m) => editDm(dm.id, (ms) => mapMessages(ms, m.id, (x) => ({ ...x, deleted: true })))}
            />
          );
        }
        return (
          <Pushed key={e.key} ref={(h) => void pushed.current.set(e.key, h)} onPopped={() => pop(e.key)}>
            {screen}
          </Pushed>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: mr.bg },
});
