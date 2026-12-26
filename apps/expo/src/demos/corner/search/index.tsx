import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import type MapView from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { co, fontFiles } from '../theme';
import { Drawer } from './drawer';
import { Header, type HeaderHandle } from './header';
import { restsFor } from './layout';
import { CityMap, homeFor } from './map';
import { useStage } from './use-stage';

/**
 * Corner's vibe search: ask for a mood, watch the places pop up on the map,
 * and pull their photos up from the bottom while the map makes room.
 */
export function CornerSearchScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const safeTop = Math.max(insets.top, 20);
  const rests = useMemo(() => restsFor(height, safeTop), [height, safeTop]);
  const motion = useStage(rests);
  const [loaded] = useFonts(fontFiles);
  const map = useRef<MapView>(null);
  const header = useRef<HeaderHandle>(null);

  // The map and the glass are slow to make and don't take well to being moved about while they are, so they wait for the push.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 550);
    return () => clearTimeout(t);
  }, []);

  if (!loaded) return <View style={styles.screen} />;
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      {ready ? (
        <CityMap
          found={motion.stage === 'found'}
          map={map}
          mapShift={motion.mapShift}
          pins={motion.pins}
          names={motion.names}
          places={motion.places}
          show={motion.show}
          logo={motion.up ? height - rests.open + 72 - (rests.shut - rests.open) / 2 : height - rests.shut + 72}
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(250,249,251,0.95)', 'rgba(250,249,251,0.66)', 'rgba(250,249,251,0)']}
        locations={[0, 0.5, 1]}
        style={[styles.haze, { height: safeTop + 58 }]}
      />
      <Drawer motion={motion} rests={rests} ready={ready} onLocate={() => map.current?.animateToRegion(homeFor(width, height), 450)} />
      <Header
        ref={header}
        top={safeTop - 1}
        field={motion.field}
        typing={motion.stage === 'search'}
        query={motion.query}
        onOpen={() => {
          header.current?.focus();
          motion.openSearch();
        }}
        onClose={motion.closeSearch}
        onClear={motion.clear}
        onSubmit={motion.submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: co.ground, overflow: 'hidden' },
  haze: { position: 'absolute', left: 0, right: 0, top: 0 },
});
