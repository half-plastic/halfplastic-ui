import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import type { MenuProps } from './menu.types';
import { palettes } from './theme';

/** Off iOS a menu is a plain list in the middle of the screen. `menu.ios.tsx` has the system's own. */
export function Menu({ label, groups, width, height, scheme, children }: MenuProps) {
  const [open, setOpen] = useState(false);
  const palette = palettes[scheme];
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={label} style={[styles.face, { width, height }]}>
        {children}
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable haptic={false} style={styles.back} onPress={() => setOpen(false)} accessibilityLabel="Close menu">
          <View style={[styles.menu, { backgroundColor: palette.card }]}>
            {groups.map((group, g) => (
              <View key={g} style={g > 0 && [styles.group, { borderColor: palette.line }]}>
                {group.items.map((item) => (
                  <Pressable
                    key={item.label}
                    style={styles.item}
                    accessibilityRole="menuitem"
                    accessibilityLabel={item.label}
                    onPress={() => {
                      setOpen(false);
                      item.onPress();
                    }}>
                    <Text style={[styles.text, { color: item.destructive ? palette.ink.red : palette.text }]}>{item.label}</Text>
                    {item.on && <Icon sf="checkmark" ion="checkmark" size={16} color={palette.text} />}
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center' },
  back: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)' },
  menu: { width: 260, borderRadius: 26, paddingVertical: 10 },
  group: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 6, paddingTop: 6 },
  item: { height: 42, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  text: { fontSize: 17 },
});
