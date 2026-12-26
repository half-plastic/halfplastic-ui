import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import { Avatar } from './avatar';
import { x } from './theme';

type Item = Pick<IconProps, 'sf' | 'ion'> & { label: string };

const PRIMARY: Item[] = [
  { label: 'Profile', sf: 'person', ion: 'person-outline' },
  { label: 'Premium', sf: 'checkmark.shield', ion: 'shield-checkmark-outline' },
  { label: 'History', sf: 'bookmark', ion: 'bookmark-outline' },
  { label: 'Communities', sf: 'person.3', ion: 'people-outline' },
  { label: 'Lists', sf: 'list.bullet', ion: 'list-outline' },
  { label: 'Spaces', sf: 'mic', ion: 'mic-outline' },
  { label: 'Creator Studio', sf: 'paperplane', ion: 'rocket-outline' },
];

const SECONDARY: Item[] = [
  { label: 'Open Grok', sf: 'square.and.pencil', ion: 'create-outline' },
  { label: 'Settings and privacy', sf: 'gearshape', ion: 'settings-outline' },
  { label: 'Help Center', sf: 'questionmark.circle', ion: 'help-circle-outline' },
];

/** The account menu that sits underneath the feed. */
export function DrawerMenu({ width }: { width: number }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { width, paddingTop: insets.top + 12 }]}>
      <View style={styles.headerRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Your profile">
          <Avatar size={44} />
        </Pressable>
        <Pressable hitSlop={8} style={styles.more} accessibilityRole="button" accessibilityLabel="More accounts">
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={16} color={x.text} weight="bold" />
        </Pressable>
      </View>

      <View style={styles.nameRow}>
        <Text style={styles.name}>halfplastic ui</Text>
        <Icon sf="checkmark.seal.fill" ion="checkmark-circle" size={18} color={x.blue} />
      </View>
      <Text style={styles.handle}>@halfplasticui</Text>
      <Text style={styles.stats}>
        <Text style={styles.statValue}>35</Text> Following{'    '}
        <Text style={styles.statValue}>2 964</Text> Followers
      </Text>

      <View style={styles.primary}>
        {PRIMARY.map((item) => (
          <Pressable key={item.label} style={styles.primaryItem} accessibilityRole="button" accessibilityLabel={item.label}>
            <View style={styles.iconSlot}>
              <Icon sf={item.sf} ion={item.ion} size={24} color={x.text} />
            </View>
            <Text style={styles.primaryLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.divider} />

      {SECONDARY.map((item) => (
        <Pressable key={item.label} style={styles.secondaryItem} accessibilityRole="button" accessibilityLabel={item.label}>
          <View style={styles.iconSlot}>
            <Icon sf={item.sf} ion={item.ion} size={22} color={x.text} />
          </View>
          <Text style={styles.secondaryLabel}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: x.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  more: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: x.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: x.text,
    fontSize: 18,
    fontWeight: '800',
  },
  handle: {
    marginTop: 2,
    color: x.textSecondary,
    fontSize: 15,
  },
  stats: {
    marginTop: 14,
    color: x.textSecondary,
    fontSize: 14,
  },
  statValue: {
    color: x.text,
    fontWeight: '700',
  },
  primary: {
    marginTop: 24,
  },
  primaryItem: {
    height: 57,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconSlot: {
    width: 46,
  },
  primaryLabel: {
    color: x.text,
    fontSize: 21,
    fontWeight: '800',
  },
  divider: {
    marginTop: 12,
    marginBottom: 12,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#3A3D40',
  },
  secondaryItem: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
  },
  secondaryLabel: {
    color: x.text,
    fontSize: 15,
    fontWeight: '500',
  },
});
