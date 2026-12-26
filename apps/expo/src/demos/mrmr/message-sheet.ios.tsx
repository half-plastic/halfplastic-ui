import { BottomSheet } from '@expo/ui';
import { Button, GlassEffectContainer, HStack, RNHostView, Text, VStack } from '@expo/ui/swift-ui';
import { buttonBorderShape, buttonStyle, controlSize, font, frame, padding, tint } from '@expo/ui/swift-ui/modifiers';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import * as Haptics from '@/utils/haptics';
import type { Message } from './data';
import { Actions, Preview, type MessageSheetProps } from './message-sheet.shared';
import { sheetModifiers } from './sheet-modifiers';
import { mr, REACTIONS, type ReactionKey } from './theme';

/**
 * Long-press a message. The sheet and the emoji row are SwiftUI: six glass
 * buttons in one GlassEffectContainer (the one you've already used is
 * prominent pink), between the RN preview and actions.
 */
export function MessageSheet({ message, onDismiss, onReact, onReply, onDelete }: MessageSheetProps) {
  return (
    <BottomSheet isPresented={!!message} onDismiss={onDismiss} showDragIndicator contentPadding={0} modifiers={sheetModifiers}>
      {message ? (
        <VStack key={message.id} spacing={16} modifiers={[padding({ horizontal: 16, top: 24, bottom: 12 })]}>
          <Host>
            <Preview message={message} />
          </Host>
          <EmojiRow
            message={message}
            onPick={(key) => {
              onReact(message, key);
              onDismiss();
            }}
          />
          <Host>
            <Actions message={message} onDone={onDismiss} onReply={onReply} onDelete={onDelete} />
          </Host>
        </VStack>
      ) : (
        <RNHostView matchContents={{ vertical: true }}>
          <View />
        </RNHostView>
      )}
    </BottomSheet>
  );
}

/** An RN island in the sheet; gesture-handler so its touches still land. */
function Host({ children }: { children: React.ReactElement }) {
  return (
    <RNHostView matchContents={{ vertical: true }}>
      <GestureHandlerRootView>{children}</GestureHandlerRootView>
    </RNHostView>
  );
}

function EmojiRow({ message, onPick }: { message: Message; onPick: (key: ReactionKey) => void }) {
  return (
    <GlassEffectContainer spacing={10}>
      <HStack spacing={8}>
        {REACTIONS.map((r) => {
          const on = !!message.reactions?.some((x) => x.key === r.key && x.mine);
          return (
            <Button
              key={r.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onPick(r.key);
              }}
              modifiers={[
                buttonStyle(on ? 'glassProminent' : 'glass'),
                buttonBorderShape('circle'),
                controlSize('extraLarge'),
                ...(on ? [tint(mr.pink)] : []),
                frame({ maxWidth: Infinity }),
              ]}>
              <Text modifiers={[font({ size: 26 })]}>{r.emoji}</Text>
            </Button>
          );
        })}
      </HStack>
    </GlassEffectContainer>
  );
}
