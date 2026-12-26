import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { RoundButton } from './bits';
import { CHATS } from './data';
import type { HistoryProps } from './history.types';
import { colors, fonts } from './theme';

/** Chat History where there is no SwiftUI: a plain sheet over the lower part of the screen. */
export function History({ open, onClose, onPick }: HistoryProps) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable haptic={false} accessibilityLabel="Close" onPress={onClose} style={styles.behind} />
      <View style={styles.sheet}>
        <View style={styles.bar}>
          <RoundButton sf="xmark" ion="close" label="Close" onPress={onClose} />
          <Text style={styles.heading}>Chat History</Text>
          <View style={styles.balance} />
        </View>
        <ScrollView contentContainerStyle={styles.list}>
          {CHATS.map((c) => (
            <Pressable key={c.id} accessibilityRole="button" onPress={() => onPick(c)} style={styles.row}>
              <Text style={styles.title} numberOfLines={1}>
                {c.title}
              </Text>
              <Text style={styles.last} numberOfLines={1}>
                {`${c.when} · ${c.last}`}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  behind: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.2)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '52%', backgroundColor: colors.page, borderTopLeftRadius: 34, borderTopRightRadius: 34, borderCurve: 'continuous', overflow: 'hidden' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  balance: { width: 44 },
  heading: { fontFamily: fonts.semibold, fontSize: 16.5, color: colors.ink },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
  row: { height: 65, gap: 5 },
  title: { fontFamily: fonts.semibold, fontSize: 15.2, color: colors.ink },
  last: { fontFamily: fonts.regular, fontSize: 14.4, color: colors.soft },
});
