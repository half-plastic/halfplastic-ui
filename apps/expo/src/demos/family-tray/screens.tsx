import * as Clipboard from 'expo-clipboard';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import * as Haptics from '@/utils/haptics';
import { Blob, QrCode, TokenLogo } from './bits';
import { CONTACTS, HANDLE, TOKENS } from './data';
import { Nope } from './nope';
import { font, ft } from './theme';

export type Which = 'send' | 'swap' | 'receive';

/** How far below its own top a screen's header sits; the safe area is added by the shape. */
export const HEADER = 54;

type ScreenProps = { onClose: () => void };

function Header({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      <Pressable onPress={onClose} hitSlop={14} accessibilityRole="button" accessibilityLabel={`Close ${title}`}>
        <Icon sf="xmark" ion="close" size={19} color={ft.text} weight="bold" />
      </Pressable>
    </View>
  );
}

function Field({ icon, placeholder, value, onChange }: { icon: ReactNode; placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.field}>
      {icon}
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={ft.textFaint}
        selectionColor={ft.text}
        keyboardAppearance="dark"
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="done"
        style={styles.input}
      />
    </View>
  );
}

function matches(query: string, ...fields: string[]) {
  const q = query.trim().toLowerCase();
  return !q || fields.some((f) => f.toLowerCase().includes(q));
}

export function SwapScreen({ onClose }: ScreenProps) {
  const [query, setQuery] = useState('');
  const tokens = TOKENS.filter((t) => matches(query, t.name, t.exact));
  return (
    <View>
      <Header title="Swap" onClose={onClose} />
      <Field
        icon={<Icon sf="magnifyingglass" ion="search" size={18} color={ft.textSoft} weight="semibold" />}
        placeholder="Search Your Tokens"
        value={query}
        onChange={setQuery}
      />
      <View style={styles.list}>
        {tokens.map((token) => (
          <Nope key={token.id} label={`Swap ${token.name}`} style={styles.row} dip={0.98} hitSlop={0}>
            <TokenLogo token={token} onDark />
            <View style={styles.rowText}>
              <Text style={styles.name}>{token.name}</Text>
              <Text style={styles.sub}>{token.exact}</Text>
            </View>
            <Text style={styles.name}>{token.value}</Text>
          </Nope>
        ))}
        {tokens.length === 0 ? <Text style={styles.none}>No tokens match “{query.trim()}”</Text> : null}
      </View>
    </View>
  );
}

export function SendScreen({ onClose }: ScreenProps) {
  const [query, setQuery] = useState('');
  const people = CONTACTS.filter((c) => matches(query, c.name, c.handle));
  return (
    <View>
      <Header title="Send" onClose={onClose} />
      <Field
        icon={<Text style={styles.to}>To</Text>}
        placeholder="Name, ENS or address"
        value={query}
        onChange={setQuery}
      />
      <View style={styles.list}>
        {people.map((c) => (
          <PressableScale key={c.handle} scale={0.98} onPress={() => setQuery(c.handle)} style={styles.row} accessibilityRole="button" accessibilityLabel={`Send to ${c.name}`}>
            <Blob colors={c.colors} />
            <View style={styles.rowText}>
              <Text style={styles.name}>{c.name}</Text>
              <Text style={styles.sub}>{c.handle}</Text>
            </View>
            <Text style={styles.sub}>{c.when}</Text>
          </PressableScale>
        ))}
        {people.length === 0 ? <Text style={styles.none}>Nobody called “{query.trim()}” yet</Text> : null}
      </View>
    </View>
  );
}

export function ReceiveScreen({ onClose }: ScreenProps) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    Clipboard.setStringAsync(HANDLE);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };
  return (
    <View>
      <Header title="Receive" onClose={onClose} />
      <View style={styles.qr}>
        <QrCode size={246} />
      </View>
      <Text style={styles.handle}>{HANDLE}</Text>
      <Text style={styles.hint}>Only send Ethereum based assets{'\n'}to this address.</Text>
      <PressableScale onPress={copy} style={styles.copy} accessibilityRole="button" accessibilityLabel="Copy address">
        <Icon sf={copied ? 'checkmark' : 'square.on.square'} ion={copied ? 'checkmark' : 'copy-outline'} size={17} color={ft.text} weight="semibold" />
        <Text style={styles.copyText}>{copied ? 'Copied' : 'Copy Address'}</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: HEADER, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 23, paddingRight: 27 },
  title: { fontFamily: font.semibold, fontSize: 23, color: ft.text },
  field: {
    height: 49,
    marginHorizontal: 22,
    marginTop: 13,
    paddingHorizontal: 17,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: ft.field,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: { flex: 1, height: 49, padding: 0, fontFamily: font.regular, fontSize: 17, color: ft.text },
  to: { fontFamily: font.medium, fontSize: 17, color: ft.textSoft },
  list: { marginTop: 14 },
  row: { height: 64.5, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22 },
  rowText: { flex: 1, marginLeft: 13, gap: 1 },
  name: { fontFamily: font.semibold, fontSize: 16.5, lineHeight: 20, color: ft.text },
  sub: { fontFamily: font.regular, fontSize: 14.5, lineHeight: 18, color: ft.textFaint },
  none: { marginTop: 26, textAlign: 'center', fontFamily: font.medium, fontSize: 15, color: ft.textFaint },
  qr: {
    alignSelf: 'center',
    marginTop: 26,
    padding: 24,
    borderRadius: 34,
    borderCurve: 'continuous',
    backgroundColor: '#FFFFFF',
  },
  handle: { marginTop: 26, textAlign: 'center', fontFamily: font.semibold, fontSize: 19, color: ft.text },
  hint: { marginTop: 8, textAlign: 'center', fontFamily: font.regular, fontSize: 15, lineHeight: 20, color: ft.textSoft },
  copy: {
    alignSelf: 'center',
    marginTop: 24,
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 24,
    backgroundColor: ft.field,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  copyText: { fontFamily: font.semibold, fontSize: 16.5, color: ft.text },
});
