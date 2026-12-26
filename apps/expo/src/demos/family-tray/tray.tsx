import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import type { Which } from './screens';
import { font, ft, TRAY_GAP, TRAY_PAD, TRAY_ROW } from './theme';

type Item = { id: Which; title: string; text: string; color: string; sf: IconProps['sf']; ion: IconProps['ion'] };

const ITEMS: Item[] = [
  { id: 'send', title: 'Send', text: 'Send tokens or collectibles to any\naddress or ENS username.', color: ft.send, sf: 'paperplane.fill', ion: 'paper-plane' },
  { id: 'swap', title: 'Swap', text: 'Swap your tokens without ever\nleaving your wallet.', color: ft.swap, sf: 'arrow.triangle.2.circlepath', ion: 'sync' },
  { id: 'receive', title: 'Receive', text: 'Receive Ethereum based assets\nthrough your unique address.', color: ft.receive, sf: 'arrow.down', ion: 'arrow-down' },
];

/** What the tray holds. Laid out once at the tray's full size; the shape only ever scales it. */
export function Tray({ onPick }: { onPick: (which: Which) => void }) {
  return (
    <View style={styles.root}>
      {ITEMS.map((item, i) => (
        <Row key={item.id} item={item} first={i === 0} last={i === ITEMS.length - 1} onPick={onPick} />
      ))}
    </View>
  );
}

function Row({ item, first, last, onPick }: { item: Item; first: boolean; last: boolean; onPick: (which: Which) => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => onPick(item.id)}
      accessibilityRole="button"
      accessibilityLabel={item.title}
      style={[styles.row, first && styles.first, last && styles.last, pressed && styles.pressed]}>
      <View style={[styles.disc, { backgroundColor: item.color }]}>
        <Icon sf={item.sf} ion={item.ion} size={item.id === 'swap' ? 22 : 18} color="#FFFFFF" weight="bold" />
      </View>
      <View style={styles.words}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.text}>{item.text}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { padding: TRAY_PAD, gap: TRAY_GAP },
  row: {
    height: TRAY_ROW,
    borderRadius: 9,
    borderCurve: 'continuous',
    backgroundColor: ft.row,
    flexDirection: 'row',
    paddingTop: 14,
    paddingLeft: 17,
  },
  first: { borderTopLeftRadius: 23, borderTopRightRadius: 23 },
  last: { borderBottomLeftRadius: 23, borderBottomRightRadius: 23 },
  pressed: { backgroundColor: ft.rowPressed },
  disc: { width: 37, height: 37, borderRadius: 18.5, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, marginLeft: 16 },
  title: { fontFamily: font.semibold, fontSize: 18.5, lineHeight: 24, color: ft.text },
  text: { marginTop: 1, fontFamily: font.regular, fontSize: 15.5, lineHeight: 20.5, color: ft.textSoft },
});
