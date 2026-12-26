import { Image } from 'expo-image';
import { useVideoPlayer, VideoView, type VideoPlayer } from 'expo-video';
import { createContext, use, useEffect, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { shoppingClip, type Pin } from './data';

const Player = createContext<VideoPlayer | null>(null);

/**
 * The one playing clip. The feed's pin and its page both draw this player, so
 * the picture never restarts on the way between them.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const player = useVideoPlayer(shoppingClip, (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers';
  });
  useEffect(() => {
    player.play();
  }, [player]);
  return <Player value={player}>{children}</Player>;
}

/** A pin's picture, filling whatever it is put in. */
export function PinMedia({ pin, onDisplay }: { pin: Pin; onDisplay?: () => void }) {
  const player = use(Player);
  return (
    <>
      <Image source={pin.image} style={StyleSheet.absoluteFill} contentFit="cover" onDisplay={onDisplay} />
      {pin.video && player && (
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          nativeControls={false}
          pointerEvents="none"
        />
      )}
    </>
  );
}
