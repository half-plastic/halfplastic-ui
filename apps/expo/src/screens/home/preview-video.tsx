import { useIsFocused } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

/**
 * A demo's recording, looping without sound over its own first frame. It stays
 * invisible until it has a frame to show, so the still never flashes, and it
 * holds still while a demo is open on top of the list.
 */
export function PreviewVideo({ source }: { source: number }) {
  const focused = useIsFocused();
  const [ready, setReady] = useState(false);
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    // Never stops the music someone is listening to.
    p.audioMixingMode = 'mixWithOthers';
    // A phone left on the gallery should still go to sleep.
    p.keepScreenOnWhilePlaying = false;
  });

  useEffect(() => {
    if (focused) player.play();
    else player.pause();
  }, [focused, player]);

  return (
    <VideoView
      player={player}
      style={[StyleSheet.absoluteFill, { opacity: ready ? 1 : 0 }]}
      contentFit="cover"
      nativeControls={false}
      allowsPictureInPicture={false}
      allowsVideoFrameAnalysis={false}
      pointerEvents="none"
      onFirstFrameRender={() => setReady(true)}
    />
  );
}
