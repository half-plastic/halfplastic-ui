import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import type { DemoIcon } from '@/data/demos';

/** iPhone screen aspect (portrait, points). */
const SCREEN_ASPECT = 402 / 874;
/** Corner radius as a fraction of screen width (62pt on a 402pt display). */
const CORNER_RATIO = 62 / 402;
const BEZEL = 5;

type PhoneMockupProps = {
  height: number;
  preview?: ImageSource;
  icon: DemoIcon;
};

/** A drawn iPhone: black bezel, continuous corners, the preview inside. */
export function PhoneMockup({ height, preview, icon }: PhoneMockupProps) {
  const screenHeight = height - BEZEL * 2;
  const screenWidth = screenHeight * SCREEN_ASPECT;
  const screenRadius = screenWidth * CORNER_RATIO;

  return (
    <View
      style={[
        styles.body,
        {
          width: screenWidth + BEZEL * 2,
          height,
          borderRadius: screenRadius + BEZEL,
        },
      ]}>
      <View
        style={[
          styles.screen,
          { width: screenWidth, height: screenHeight, borderRadius: screenRadius },
        ]}>
        {preview ? (
          <Image source={preview} style={StyleSheet.absoluteFill} contentFit="cover" />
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
