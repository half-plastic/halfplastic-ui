import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';

import { cf, co } from '../theme';
import type { List } from './data';
import { LISTS } from './layout';
import { wide } from './type';

/** A list of places behind its cover. The soft dark foot under the words is part of the picture file. */
export const ListCard = memo(function ListCard({ list, width, height }: { list: List; width: number; height: number }) {
  const under = list.by ? `by @${list.by}` : `${list.places} places`;
  return (
    <PressableScale scale={0.975} accessibilityRole="button" accessibilityLabel={`${list.name}, ${under}`} style={[styles.card, { width, height }]}>
      <Image source={list.cover} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
      <View style={styles.words}>
        <Text style={styles.name} numberOfLines={2} allowFontScaling={false}>
          {list.name}
        </Text>
        <Text style={styles.under} numberOfLines={1} allowFontScaling={false}>
          {under}
        </Text>
      </View>
      {list.by || list.shared ? (
        <View style={styles.mark}>
          <Icon sf={list.by ? 'bookmark.fill' : 'person.2.fill'} ion={list.by ? 'bookmark' : 'people'} size={list.by ? 12 : 14} color={co.paper} />
        </View>
      ) : null}
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: LISTS.radius, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#4A4648' },
  words: { position: 'absolute', left: 12.5, right: 8, bottom: 11 },
  name: { lineHeight: 22.6, ...wide(19.7, co.paper) },
  under: { marginTop: 4.5, lineHeight: 16, fontFamily: cf.bold, fontSize: 13, letterSpacing: -0.4, color: co.paper },
  mark: { position: 'absolute', right: 12, bottom: 12.5 },
});
