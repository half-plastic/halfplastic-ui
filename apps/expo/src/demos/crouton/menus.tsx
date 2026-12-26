import { useState, type ReactNode } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { BarButton } from './glass';
import { TEXT_SIZES, type DisplayMenuProps, type ShareMenuProps, type StepsMenuProps, type TextSize } from './menus.types';
import type { Units } from './scaling/quantity';
import { cr } from './theme';
import { TINTS, type Placement, type Tint } from './use-recipe';

type Item = { label: string; on?: boolean; onPress: () => void };

/** Off iOS a menu is a plain list in the middle of the screen. `menus.ios.tsx` has the system's own. */
function ListMenu({ groups, trigger }: { groups: Item[][]; trigger: (open: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {trigger(() => setOpen(true))}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable haptic={false} style={styles.back} onPress={() => setOpen(false)} accessibilityLabel="Close menu">
          <View style={styles.menu}>
            {groups.map((items, g) => (
              <View key={g} style={g > 0 && styles.group}>
                {items.map((i) => (
                  <Pressable
                    key={i.label}
                    style={styles.item}
                    accessibilityRole="menuitem"
                    accessibilityLabel={i.label}
                    onPress={() => {
                      setOpen(false);
                      i.onPress();
                    }}>
                    <Text style={styles.text}>{i.label}</Text>
                    {i.on && <Icon sf="checkmark" ion="checkmark" size={16} color={cr.text} />}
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

const UNITS: Record<Units, string> = { original: 'Original', metric: 'Metric', imperial: 'Imperial' };
const PLACEMENTS: Record<Placement, string> = { inline: 'Quantity inline', start: 'Quantity at start', end: 'Quantity at end' };

export function DisplayMenu({ recipe, onCopy, look = 'pill' }: DisplayMenuProps) {
  const pill = look === 'pill';
  return (
    <ListMenu
      groups={[
        (Object.keys(UNITS) as Units[]).map((u) => ({ label: UNITS[u], on: recipe.units === u, onPress: () => recipe.setUnits(u) })),
        (Object.keys(PLACEMENTS) as Placement[]).map((p) => ({ label: PLACEMENTS[p], on: recipe.placement === p, onPress: () => recipe.setPlacement(p) })),
        (Object.keys(TINTS) as Tint[]).map((t) => ({ label: t, on: recipe.tint === t, onPress: () => recipe.setTint(t) })),
        [{ label: 'Copy', onPress: onCopy }],
      ]}
      trigger={(open) => (
        <Pressable
          onPress={open}
          accessibilityRole="button"
          accessibilityLabel="Ingredient display"
          style={pill ? [styles.pill, recipe.custom && { backgroundColor: cr.blue }] : styles.icon}>
          <Icon sf="slider.horizontal.3" ion="options" size={pill ? 17 : 22} color={!pill || recipe.custom ? cr.text : cr.blue} />
        </Pressable>
      )}
    />
  );
}

export function ShareMenu({ onLink, onText, onMarkdown }: ShareMenuProps) {
  return (
    <ListMenu
      groups={[
        [
          { label: 'Link', onPress: onLink },
          { label: 'File', onPress: onText },
        ],
        [
          { label: 'PDF', onPress: onText },
          { label: 'Plain Text', onPress: onText },
          { label: 'Markdown', onPress: onMarkdown },
        ],
        [{ label: 'Copy Local Link', onPress: onLink }],
      ]}
      trigger={(open) => (
        <Pressable onPress={open} accessibilityRole="button" accessibilityLabel="Share" style={styles.share}>
          <Icon sf="square.and.arrow.up.fill" ion="share" size={24} color={cr.shareInk} />
        </Pressable>
      )}
    />
  );
}

export function StepsMenu({ size, onSize, handsFree, onHandsFree }: StepsMenuProps) {
  return (
    <ListMenu
      groups={[
        (Object.keys(TEXT_SIZES) as TextSize[]).map((s) => ({ label: `Text: ${s}`, on: s === size, onPress: () => onSize(s) })),
        [{ label: 'Hands Free Mode', on: handsFree, onPress: () => onHandsFree(!handsFree) }],
      ]}
      trigger={(open) => <BarButton sf="ellipsis" ion="ellipsis-horizontal" label="More" onPress={open} />}
    />
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)' },
  menu: { width: 250, borderRadius: 26, paddingVertical: 10, backgroundColor: '#2C2C2F' },
  group: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.16)', marginTop: 6, paddingTop: 6 },
  item: { height: 42, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  text: { color: cr.text, fontSize: 17 },
  pill: { width: 57, height: 25, borderRadius: 12.5, backgroundColor: cr.blueDim, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  share: { width: 52, height: 52, borderRadius: 26, backgroundColor: cr.share, alignItems: 'center', justifyContent: 'center' },
});
