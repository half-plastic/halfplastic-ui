import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Pressable } from '@/components/pressable';
import type { Dept, Filters } from './data';
import { DEPTS } from './data';
import { font, metrics, ss } from './theme';

type HeaderProps = {
  top: number;
  filters: Filters;
  saved: boolean;
  onDept: (dept: Dept) => void;
  onRemove: (key: 'brand' | 'category') => void;
  onBrowse: () => void;
  onSave: () => void;
};

/** The three ruled rows at the top. They scroll away as one piece, so they are one view. */
export function Header({ top, filters, saved, onDept, onRemove, onBrowse, onSave }: HeaderProps) {
  const none = !filters.brand && !filters.category;
  return (
    <View style={[styles.root, { paddingTop: top }]}>
      <View style={styles.nav}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={styles.small}>BACK</Text>
        </Pressable>
        <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel="Bag, empty">
          <Text style={styles.small}>BAG 00</Text>
        </Pressable>
      </View>
      <View style={[styles.depts, styles.ruled]}>
        {DEPTS.map((d) => (
          <Pressable key={d.id} onPress={() => onDept(d.id)} hitSlop={12} accessibilityRole="tab" accessibilityState={{ selected: filters.dept === d.id }}>
            <Text style={styles.small}>{d.label}</Text>
            {filters.dept === d.id ? <View style={styles.underline} /> : null}
          </Pressable>
        ))}
      </View>
      <View style={[styles.name, styles.ruled]}>
        {filters.brand ? <Removable label={filters.brand} onPress={() => onRemove('brand')} /> : null}
        {filters.category ? <Removable label={filters.category} onPress={() => onRemove('category')} /> : null}
        {none ? (
          <Pressable onPress={onBrowse} hitSlop={10} accessibilityRole="button">
            <Text style={styles.brand}>ALL DESIGNERS</Text>
          </Pressable>
        ) : null}
        <View style={styles.fill} />
        <Pressable onPress={onSave} hitSlop={12} disabled={none} accessibilityRole="button">
          <Text style={[styles.small, none && styles.off]}>{saved ? 'SAVED' : 'SAVE FILTER'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Removable({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.removable} accessibilityRole="button" accessibilityLabel={`Remove ${label}`}>
      <Text style={styles.brand}>{label}</Text>
      <Svg width={9} height={9} viewBox="0 0 9 9">
        <Path d="M0.6 0.6 L8.4 8.4 M8.4 0.6 L0.6 8.4" stroke={ss.ink} strokeWidth={1.1} />
      </Svg>
    </Pressable>
  );
}

/** Sits over the grid, not above it: the products slide past underneath. */
export function SaleToggle({ on, onPress }: { on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={12} style={styles.sale} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel="Sale only">
      <View style={[styles.box, on && styles.boxOn]} />
      <Text style={styles.small}>SALE ONLY</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: ss.page },
  ruled: { borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: ss.line },
  small: { fontFamily: font.regular, fontSize: 10.5, lineHeight: 13, color: ss.inkSoft, letterSpacing: -0.15 },
  off: { opacity: 0.35 },
  nav: { height: metrics.navRow, paddingHorizontal: metrics.side, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  depts: { height: metrics.deptRow, paddingHorizontal: metrics.side, flexDirection: 'row', alignItems: 'center', gap: 16 },
  underline: { position: 'absolute', left: 0, right: 0, bottom: -1, height: 1, backgroundColor: ss.ink },
  name: { height: metrics.nameRow, paddingHorizontal: metrics.side, flexDirection: 'row', alignItems: 'center', gap: 14 },
  brand: { fontFamily: font.regular, fontSize: 14, lineHeight: 18, color: ss.ink, letterSpacing: -0.25 },
  removable: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fill: { flex: 1 },
  sale: { alignSelf: 'flex-start', height: metrics.saleRow, paddingHorizontal: metrics.side, flexDirection: 'row', alignItems: 'center', gap: 5.5 },
  box: { width: 10, height: 10, borderWidth: 1, borderColor: ss.ink, backgroundColor: ss.page },
  boxOn: { backgroundColor: ss.ink },
});
