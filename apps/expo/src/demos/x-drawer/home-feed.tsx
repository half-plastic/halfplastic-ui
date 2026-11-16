import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Avatar } from './avatar';
import { SkeletonPost } from './skeleton-post';
import { x } from './theme';

const TABS = ['For you', 'Following', 'React Native'] as const;

const TAB_BAR: Pick<IconProps, 'sf' | 'ion'>[] = [
  { sf: 'house.fill', ion: 'home' },
  { sf: 'magnifyingglass', ion: 'search-outline' },
  { sf: 'rectangle.split.1x2', ion: 'albums-outline' },
  { sf: 'person.2', ion: 'people-outline' },
  { sf: 'bell', ion: 'notifications-outline' },
  { sf: 'envelope', ion: 'mail-outline' },
];

type HomeFeedProps = {
  onAvatarPress: () => void;
};

/** The X home timeline, reduced to its silhouette. */
export function HomeFeed({ onAvatarPress }: HomeFeedProps) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(0);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={onAvatarPress}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Open menu">
            <Avatar size={34} />
          </Pressable>
          <Text style={styles.logo} allowFontScaling={false}>
            𝕏
          </Text>
          <View style={styles.pill} />
        </View>

        <View style={styles.tabs}>
          {TABS.map((label, i) => {
            const active = i === tab;
            return (
              <Pressable key={label} style={styles.tab} onPress={() => setTab(i)}>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
                {active ? <View style={styles.indicator} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        style={styles.feed}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        showsVerticalScrollIndicator={false}>
        {Array.from({ length: 6 }, (_, i) => (
          <SkeletonPost key={i} />
        ))}
      </ScrollView>

      <Pressable
        style={[styles.fab, { bottom: insets.bottom + 72 }]}
        accessibilityRole="button"
        accessibilityLabel="Compose">
        <Icon sf="plus" ion="add" size={26} color="#FFFFFF" weight="medium" />
      </Pressable>

      <View style={[styles.tabBar, { paddingBottom: insets.bottom }]}>
        {TAB_BAR.map((item, i) => (
          <View key={item.sf} style={styles.tabBarItem}>
            <Icon {...item} size={24} color={i === 0 ? x.text : '#D0D3D5'} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: x.background,
  },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: x.separator,
  },
  topBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  logo: {
    color: x.text,
    fontSize: 26,
    fontWeight: '600',
  },
  pill: {
    width: 62,
    height: 32,
    borderRadius: 16,
    backgroundColor: x.skeleton,
  },
  tabs: {
    flexDirection: 'row',
    height: 50,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    color: x.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: x.text,
    fontWeight: '700',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    width: 68,
    height: 4,
    borderRadius: 2,
    backgroundColor: x.blue,
  },
  feed: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 16,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: x.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: x.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: x.separator,
  },
  tabBarItem: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
