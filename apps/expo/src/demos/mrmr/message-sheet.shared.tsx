import { BottomSheet, RNHostView } from '@expo/ui';
import * as Clipboard from 'expo-clipboard';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { GesturePressable as Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import * as Haptics from '@/utils/haptics';

import { Avatar } from './avatar';
import { ME, people, type Message } from './data';
import { sheetModifiers } from './sheet-modifiers';
import { mr, REACTIONS, type ReactionKey } from './theme';

export type MessageSheetProps = {
  message: Message | null;
  onDismiss: () => void;
  onReact: (m: Message, key: ReactionKey) => void;
  onReply: (m: Message) => void;
  onDelete: (m: Message) => void;
};

/** Long-press a message: react, reply, copy, delete your own. All RN (the non-iOS sheet). */
export function MessageSheet({ message, onDismiss, ...actions }: MessageSheetProps) {
  return (
    <BottomSheet
      isPresented={!!message}
      onDismiss={onDismiss}
      showDragIndicator
      contentPadding={0}
      modifiers={sheetModifiers}>
      <RNHostView matchContents={{ vertical: true }}>
        {/* RN's touch handling doesn't reach views hosted in a SwiftUI sheet;
            gesture-handler's native recognizers do. */}
        <GestureHandlerRootView>
          {message ? <Content key={message.id} message={message} onDone={onDismiss} {...actions} /> : <View />}
        </GestureHandlerRootView>
      </RNHostView>
    </BottomSheet>
  );
}

function Content({
  message: m,
  onDone,
  onReact,
  onReply,
  onDelete,
}: SheetContentProps) {
  return (
    <View style={styles.root}>
      <Preview message={m} />
      <View style={styles.emojis}>
        {REACTIONS.map((r) => {
          const on = m.reactions?.some((x) => x.key === r.key && x.mine);
          return (
            <Pressable
              key={r.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onReact(m, r.key);
                onDone();
              }}
              style={[styles.emoji, on && styles.emojiOn]}>
              <Text style={styles.emojiText}>{r.emoji}</Text>
            </Pressable>
          );
        })}
      </View>

      <Actions message={m} onDone={onDone} onReply={onReply} onDelete={onDelete} />
    </View>
  );
}

export type SheetContentProps = Omit<MessageSheetProps, 'message' | 'onDismiss'> & { message: Message; onDone: () => void };

/** Who said it, and what. */
export function Preview({ message: m }: { message: Message }) {
  const author = people[m.author];
  return (
    <View style={styles.preview}>
      <Avatar profile={author} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={styles.previewName}>{author?.firstName}</Text>
        <Text style={styles.previewText} numberOfLines={3}>
          {m.text || (m.image ? 'Photo' : '')}
        </Text>
      </View>
    </View>
  );
}

/** Reply / Copy / Delete-or-Report. */
export function Actions({ message: m, onDone, onReply, onDelete }: Pick<SheetContentProps, 'message' | 'onDone' | 'onReply' | 'onDelete'>) {
  return (
      <View style={styles.group}>
        <Item
          icon={{ sf: 'arrowshape.turn.up.left', ion: 'arrow-undo-outline' }}
          label="Reply"
          onPress={() => {
            onReply(m);
            onDone();
          }}
        />
        {!!m.text && (
          <Item
            icon={{ sf: 'doc.on.doc', ion: 'copy-outline' }}
            label="Copy Text"
            onPress={() => {
              Clipboard.setStringAsync(m.text ?? '');
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              onDone();
            }}
          />
        )}
        {m.author === ME ? (
          <Item
            icon={{ sf: 'trash', ion: 'trash-outline' }}
            label="Delete Message"
            destructive
            onPress={() => {
              onDelete(m);
              onDone();
            }}
          />
        ) : (
          <Item icon={{ sf: 'flag', ion: 'flag-outline' }} label="Report Message" destructive onPress={onDone} />
        )}
      </View>
  );
}

function Item({
  icon,
  label,
  onPress,
  destructive,
}: {
  icon: Pick<IconProps, 'sf' | 'ion'>;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const color = destructive ? mr.danger : 'rgba(255,255,255,0.85)';
  return (
    <Pressable onPress={onPress} style={styles.item}>
      <Icon {...icon} size={19} color={color} />
      <Text style={[styles.itemText, { color: destructive ? mr.danger : mr.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 12 },
  preview: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 12, gap: 10 },
  previewName: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '600', marginBottom: 2 },
  previewText: { color: 'rgba(255,255,255,0.65)', fontSize: 14, lineHeight: 19 },
  emojis: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 },
  emoji: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  emojiOn: { backgroundColor: mr.pinkSoft, borderWidth: 1, borderColor: mr.pinkLine },
  emojiText: { fontSize: 24 },
  group: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, height: 50 },
  itemText: { fontSize: 16 },
});
