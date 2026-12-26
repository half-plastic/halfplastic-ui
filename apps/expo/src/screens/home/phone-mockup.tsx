import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import type { DemoIcon, DemoPreview } from '@/data/demos';
import { PreviewVideo } from './preview-video';

/** iPhone screen aspect (portrait, points). */
const SCREEN_ASPECT = 402 / 874;
/** Corner radius as a fraction of screen width (62pt on a 402pt display). */
const CORNER_RATIO = 62 / 402;
/** Bezel of a phone 330 pt tall and up; smaller ones get a thinner one. */
const BEZEL = 5;

type PhoneMockupProps = {
  height: number;
  preview?: DemoPreview;
  /** Plays the recording; otherwise the phone shows its first frame. */
  live?: boolean;
  icon: DemoIcon;
  /** The still is drawn, or there is none to wait for. */
  onReady?: () => void;
};

/** A drawn iPhone: black bezel, continuous corners, the preview inside. */
export function PhoneMockup({ height, preview, icon, live = false, onReady }: PhoneMockupProps) {
  const waits = !!preview;
  useEffect(() => {
    if (!waits) onReady?.();
    // Once, as it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bezel = Math.min(BEZEL, Math.round((height / 330) * BEZEL * 2) / 2);
  const screenHeight = height - bezel * 2;
  const screenWidth = screenHeight * SCREEN_ASPECT;
  const screenRadius = screenWidth * CORNER_RATIO;

  return (
    <View
      style={[
        styles.body,
        {
          width: screenWidth + bezel * 2,
          height,
          borderRadius: screenRadius + bezel,
        },
      ]}>
      <View
        style={[
          styles.screen,
          { width: screenWidth, height: screenHeight, borderRadius: screenRadius },
        ]}>
        {preview ? (
          <>
            <Image source={preview.still} style={StyleSheet.absoluteFill} contentFit="cover" onDisplay={onReady} onError={onReady} />
            {live && preview.video ? <PreviewVideo source={preview.video} /> : null}
          </>
        ) : (
          <View style={styles.placeholder}>
            <AppIcon icon={icon} size={44} />
          </View>
        )}
        <View
          style={[
            styles.island,
            { width: screenWidth * 0.3, height: screenWidth * 0.085, top: screenWidth * 0.03 },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    backgroundColor: '#0B0B0B',
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#2A2A29',
    // boxShadow is drawn once into its own layer; the legacy shadow* props
    // re-render a path-less shadow every frame while the screen transitions.
    boxShadow: '0 14px 28px rgba(0, 0, 0, 0.28)',
  },
  screen: {
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: '#000',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  island: {
    position: 'absolute',
    alignSelf: 'center',
    borderRadius: 999,
    backgroundColor: '#000',
  },
});
