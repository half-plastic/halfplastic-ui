import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chart } from './chart';
import { COMPOSER_GAP } from './theme';

type Props = { width: number; top: number; bottom: number; price: { now: number; tick: number }; up: boolean };

/** What scrolls on the Game page: the chart, running on under the buttons. */
export const Game = memo(function Game({ width, top, bottom, price, up }: Props) {
  return (
    <View style={[styles.room, { top, bottom }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: COMPOSER_GAP }} alwaysBounceVertical>
        <Chart width={width} price={price} up={up} />
      </ScrollView>
      <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0.92)']} locations={[0, 0.5, 1]} style={styles.fade} pointerEvents="none" />
    </View>
  );
});

const styles = StyleSheet.create({
  room: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 48 },
});
