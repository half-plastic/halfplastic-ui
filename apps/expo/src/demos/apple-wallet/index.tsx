import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

/**
 * PLACEHOLDER — a still of the Apple Wallet "Hold Near Reader" screen, so
 * the gallery has a second entry to lay out. Replace with the real animation.
 */
export function AppleWalletScreen() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Image
        source={require('@/assets/previews/apple-wallet.png')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
