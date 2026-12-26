import { Image } from 'expo-image';
import { useState, type Ref } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';

import { Composer, useKeyboardLift } from './composer';
import type { Community, Message } from './data';
import { MessageSheet } from './message-sheet';
import { RoomMessages } from './room-messages';
import { RoomPager, type PagerHandle } from './room-pager';
import { mr, type ReactionKey } from './theme';

export type RoomActions = {
  onSend: (roomId: string, text: string, replyTo?: string) => void;
  onReact: (roomId: string, m: Message, key: ReactionKey) => void;
  onDelete: (roomId: string, m: Message) => void;
};

type Props = RoomActions & {
  community: Community;
  initialRoom: number;
  onBack: () => void;
  onDetails: () => void;
  onRoomSeen: (roomId: string) => void;
  pagerRef?: Ref<PagerHandle>;
};

/** A community's rooms: swipe between them, or tap a room name. */
export function CommunityScreen({ community, initialRoom, onBack, onDetails, onRoomSeen, pagerRef, onSend, onReact, onDelete }: Props) {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState(initialRoom);
  const [menu, setMenu] = useState<{ roomId: string; message: Message } | null>(null);
  const [replying, setReplying] = useState<{ roomId: string; message: Message } | null>(null);
  const [viewer, setViewer] = useState<Message | null>(null);
  const [composerH, setComposerH] = useState(80);
  const { style: lift } = useKeyboardLift();
  const room = community.rooms[active];

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onBack} hitSlop={12} style={styles.back} accessibilityLabel="Back">
          <Icon sf="chevron.left" ion="chevron-back" size={22} color={mr.text} weight="semibold" />
        </Pressable>
        <Pressable onPress={onDetails} style={({ pressed }) => [styles.headerInfo, pressed && { opacity: 0.7 }]}>
          <Image source={community.image} style={styles.icon} transition={0} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {community.name}
            </Text>
            <Text style={styles.sub}>{community.rooms.length} rooms</Text>
          </View>
          <View style={{ opacity: 0.5 }}>
            <Icon sf="chevron.right" ion="chevron-forward" size={16} color={mr.text} weight="semibold" />
          </View>
        </Pressable>
      </View>

      <RoomPager
        ref={pagerRef}
        initial={initialRoom}
        tabs={community.rooms.map((r, i) => ({ key: r.id, title: r.name, unread: !!r.unread && i !== active }))}
        onSettle={(i) => {
          setActive(i);
          onRoomSeen(community.rooms[i].id);
        }}
        renderPage={(i) => {
          const r = community.rooms[i];
          return (
            <Animated.View style={[styles.page, lift]}>
              <RoomMessages
                messages={r.messages}
                bottomInset={composerH + 12}
                onLongPress={(message) => setMenu({ roomId: r.id, message })}
                onReact={(m, key) => onReact(r.id, m, key)}
                onImage={setViewer}
              />
            </Animated.View>
          );
        }}
      />

      <Composer
        onHeight={setComposerH}
        replyingTo={replying?.roomId === room.id ? replying.message : null}
        onCancelReply={() => setReplying(null)}
        onSend={(text) => {
          onSend(room.id, text, replying?.roomId === room.id ? replying.message.id : undefined);
          setReplying(null);
        }}
      />

      <MessageSheet
        message={menu?.message ?? null}
        onDismiss={() => setMenu(null)}
        onReact={(m, key) => menu && onReact(menu.roomId, m, key)}
        onReply={(m) => menu && setReplying({ roomId: menu.roomId, message: m })}
        onDelete={(m) => menu && onDelete(menu.roomId, m)}
      />

      <ImageViewer message={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

export function ImageViewer({ message, onClose }: { message: Message | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!message?.image} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable haptic={false} style={styles.viewer} onPress={onClose}>
        {message?.image && <Image source={message.image} style={styles.viewerImage} contentFit="contain" />}
        <Pressable onPress={onClose} style={[styles.viewerClose, { top: insets.top + 12 }]} accessibilityLabel="Close">
          <Icon sf="xmark" ion="close" size={16} color="#fff" weight="semibold" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: mr.bg, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6, gap: 8 },
  back: { padding: 2 },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 44, height: 44, borderRadius: 10 },
  name: { color: mr.text, fontSize: 18, fontWeight: '700' },
  sub: { color: mr.text, fontSize: 13, opacity: 0.7, marginTop: 1 },
  page: { flex: 1 },
  viewer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  viewerImage: { width: '100%', height: '100%' },
  viewerClose: {
    position: 'absolute',
    right: 20,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
