import { BottomSheet, Button, Group, Host, HStack, NavigationStack, ScrollView, Spacer, Text, Toolbar, ToolbarItem, useNativeState, VStack } from '@expo/ui/swift-ui';
import {
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  navigationBarTitleDisplayMode,
  padding,
  preferredColorScheme,
  presentationBackground,
  presentationDetents,
  presentationDragIndicator,
  scrollEdgeEffectStyle,
  searchable,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { withTap } from '@/utils/haptics';
import { CHATS, type Chat } from './data';
import type { HistoryProps } from './history.types';
import { colors, fonts } from './theme';

/** Chat History: the system's sheet, bar and search field, at half height or full. */
export function History({ open, warm, onClose, onPick }: HistoryProps) {
  const [opened, setOpened] = useState(false);
  if (open && !opened) setOpened(true);
  return (
    <>
      {/* SwiftUI takes a third of a second over its first bar and search field, with the composer
          standing still meanwhile. Built once out of sight beforehand, the sheet comes up at once. */}
      {warm && !opened ? (
        <View style={styles.wings} pointerEvents="none" accessibilityElementsHidden>
          <Host style={StyleSheet.absoluteFill} colorScheme="light">
            <Inside onClose={onClose} onPick={onPick} />
          </Host>
        </View>
      ) : null}
      <Host style={styles.anchor} colorScheme="light" pointerEvents="none">
        <BottomSheet isPresented={open} onIsPresentedChange={(on) => !on && onClose()}>
          <Group
            modifiers={[
              presentationDetents(['medium', 'large']),
              presentationDragIndicator('visible'),
              presentationBackground(colors.page),
              preferredColorScheme('light'),
            ]}>
            <Inside onClose={onClose} onPick={onPick} />
          </Group>
        </BottomSheet>
      </Host>
    </>
  );
}

function Inside({ onClose, onPick }: Pick<HistoryProps, 'onClose' | 'onPick'>) {
  const query = useNativeState('');
  const [find, setFind] = useState('');
  const hits = CHATS.filter((c) => `${c.title} ${c.last}`.toLowerCase().includes(find.trim().toLowerCase()));
  const today = hits.filter((c) => !c.older);
  const older = hits.filter((c) => c.older);
  return (
    <NavigationStack>
      <Toolbar modifiers={[navigationBarTitleDisplayMode('inline')]}>
        <ScrollView modifiers={[searchable(query, { prompt: 'Search', onChange: setFind }), scrollEdgeEffectStyle('soft', 'bottom')]}>
          <VStack spacing={0} alignment="leading" modifiers={[padding({ horizontal: 16, top: 18, bottom: 20 })]}>
            {today.length > 0 ? <Label>Today</Label> : null}
            {today.map((c) => (
              <Row key={c.id} chat={c} onPick={onPick} />
            ))}
            {older.length > 0 ? <Label>Older</Label> : null}
            {older.map((c) => (
              <Row key={c.id} chat={c} onPick={onPick} />
            ))}
            {hits.length === 0 ? <Label>No chats found</Label> : null}
          </VStack>
        </ScrollView>
        <Toolbar.Content>
          <ToolbarItem placement="cancellationAction">
            <Button role="close" onPress={withTap(onClose)} />
          </ToolbarItem>
          <ToolbarItem placement="principal">
            <Text modifiers={[font({ family: fonts.semibold, size: 16.5 }), foregroundStyle(colors.ink)]}>Chat History</Text>
          </ToolbarItem>
        </Toolbar.Content>
      </Toolbar>
    </NavigationStack>
  );
}

function Label({ children }: { children: string }) {
  return (
    <Text modifiers={[font({ family: fonts.medium, size: 14.3 }), foregroundStyle(colors.soft), frame({ height: 52, alignment: 'topLeading' })]}>{children}</Text>
  );
}

function Row({ chat, onPick }: { chat: Chat; onPick: (chat: Chat) => void }) {
  return (
    <Button onPress={withTap(() => onPick(chat))} modifiers={[buttonStyle('plain')]}>
      <VStack spacing={4} alignment="leading" modifiers={[frame({ height: 67, alignment: 'topLeading' }), contentShape(shapes.rectangle())]}>
        <Text modifiers={[font({ family: fonts.semibold, size: 16.4 }), foregroundStyle(colors.ink), lineLimit(1)]}>{chat.title}</Text>
        <HStack spacing={0}>
          <Text modifiers={[font({ family: fonts.regular, size: 15.4 }), foregroundStyle(colors.soft), lineLimit(1)]}>{chat.last}</Text>
          <Spacer minLength={14} />
          <Text modifiers={[font({ family: fonts.regular, size: 15.4 }), foregroundStyle(colors.soft), lineLimit(1)]}>{`·  ${chat.when}`}</Text>
        </HStack>
      </VStack>
    </Button>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', width: 1, height: 1, bottom: 0 },
  wings: { position: 'absolute', width: 386, height: 440, left: -2000, top: 0 },
});
