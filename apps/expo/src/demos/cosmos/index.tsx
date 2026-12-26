import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bar } from './bar';
import { Host } from './host';
import { Shop, type ShopHandle } from './shop';
import { StageContext, useNewStage } from './stage';
import { co, fontSources } from './theme';

/**
 * Cosmos's shop. A tile's picture grows into its page while the tab bar turns
 * into that page's buttons; the page slides off whole, or goes back into its
 * tile when you pull the picture down.
 */
export function CosmosScreen() {
  const [fontsLoaded] = useFonts(fontSources);
  const stage = useNewStage();
  const shop = useRef<ShopHandle>(null);
  if (!fontsLoaded) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <StageContext value={stage}>
        <Host>
          <Shop ref={shop} />
        </Host>
        <Bar onShop={() => shop.current?.toTop()} />
      </StageContext>
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: co.bg, overflow: 'hidden' } });
