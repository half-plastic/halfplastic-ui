import { Image } from 'expo-image';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cover } from './cover';
import { RECIPE } from './data';
import { RoundButton } from './glass';
import { metrics } from './theme';

/** The recipe's photo on its own, uncropped. Pinch to zoom. */
export function PhotoView({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  return (
    <Cover open={open}>
      <ScrollView
        maximumZoomScale={4}
        minimumZoomScale={1}
        bouncesZoom
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ width, height, justifyContent: 'center' }}>
        <Image source={RECIPE.photo} style={{ width, height: width * 1.5 }} contentFit="cover" accessibilityLabel={`Photo of ${RECIPE.title}`} />
      </ScrollView>
      <View style={[styles.close, { top: insets.top }]}>
        <RoundButton sf="xmark" ion="close" label="Close photo" onPress={onClose} />
      </View>
    </Cover>
  );
}

const styles = StyleSheet.create({ close: { position: 'absolute', left: metrics.gutter } });
