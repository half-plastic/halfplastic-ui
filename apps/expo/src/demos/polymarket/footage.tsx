import { useVideoPlayer, VideoView } from 'expo-video';
import { memo, useEffect } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';

import { EVENT, PLAYERS } from './data';
import { type } from './theme';

/** The match, with the broadcaster's score in the corner. It never stops for the pages under it. */
export const Footage = memo(function Footage({ width }: { width: number }) {
  const player = useVideoPlayer(require('@/assets/polymarket/match.mp4'), (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers';
    p.play();
  });
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => state === 'active' && player.play());
    return () => sub.remove();
  }, [player]);
  return (
    <View style={[styles.frame, { height: (width * 9) / 16 }]} accessible accessibilityLabel={`Live: ${PLAYERS[0].name} against ${PLAYERS[1].name}`}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} />
      <Text style={styles.event}>{EVENT.toUpperCase().replace(' ', '\n')}</Text>
      <View style={styles.board}>
        {PLAYERS.map((p, i) => (
          <View key={p.short} style={styles.line}>
            <View style={[styles.serve, i === 1 && styles.serving]} />
            <Text style={[styles.tiny, styles.name]}>{p.short.toUpperCase()}</Text>
            <Text style={[styles.tiny, styles.set, i === 1 && styles.won]}>{p.sets[0]}</Text>
            <View style={styles.now}>
              <Text style={[styles.tiny, styles.nowText]}>{p.sets[1]}</Text>
            </View>
            <Text style={[styles.tiny, styles.points]}>15</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  frame: { width: '100%', backgroundColor: '#4A4540', overflow: 'hidden' },
  event: {
    position: 'absolute',
    top: 6,
    right: 7,
    textAlign: 'right',
    fontFamily: type.condensed,
    fontSize: 8,
    lineHeight: 8.5,
    letterSpacing: 0.4,
    color: 'rgba(255,255,255,0.88)',
  },
  board: { position: 'absolute', left: 26.7, bottom: 18, backgroundColor: 'rgba(12,14,14,0.94)', borderRadius: 1 },
  line: { height: 12, flexDirection: 'row', alignItems: 'center' },
  serve: { width: 2, height: 2, borderRadius: 1, marginLeft: 4, marginRight: 3.7 },
  serving: { backgroundColor: '#3CCB8F' },
  tiny: { fontFamily: type.semibold, fontSize: 6, lineHeight: 8, color: '#F2F4F3', letterSpacing: 0.4 },
  name: { width: 55 },
  set: { width: 9, textAlign: 'center' },
  won: { color: '#3CCB8F' },
  now: { width: 11, height: 12, marginLeft: 4, backgroundColor: '#3CC48A', alignItems: 'center', justifyContent: 'center' },
  nowText: { color: '#0B2A1D' },
  points: { width: 16, textAlign: 'center' },
});
