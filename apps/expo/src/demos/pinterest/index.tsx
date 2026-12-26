import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useSharedValue } from 'react-native-reanimated';

import { BottomBar, type Tab } from './bottom-bar';
import { savedAtStart, type Pin } from './data';
import { Feed, type FeedHandle } from './feed';
import { PlayerProvider } from './media';
import { PinHost } from './pin-host';
import { Saved } from './saved';
import { resetMarks } from './store';
import { fontSources, pn } from './theme';
import { ToastProvider } from './toast';

/**
 * Pinterest's home: boards side by side under one strip of tabs, and pins that
 * grow out of the grid into their own page and fly back into it.
 */
export function PinterestScreen() {
  const [fontsLoaded] = useFonts(fontSources);
  const [tab, setTab] = useState<Tab>('home');
  const [picture, setPicture] = useState<Pin['image'] | null>(null);
  const covered = useSharedValue(false);
  const feed = useRef<FeedHandle>(null);

  useEffect(() => resetMarks(savedAtStart), []);

  const onTab = (next: Tab) => {
    if (next === 'home' && tab === 'home') feed.current?.home();
    setTab(next);
  };
  const onOpen = useCallback((pin: Pin) => setPicture(pin.image), []);

  if (!fontsLoaded) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <PlayerProvider>
        <ToastProvider>
          {/* the feed stays put underneath, scrolled where you left it */}
          <View style={StyleSheet.absoluteFill}>
            <PinHost covered={covered} onOpen={onOpen}>
              <Feed ref={feed} />
            </PinHost>
          </View>
          {tab === 'saved' && (
            <Animated.View entering={FadeIn.duration(140)} style={StyleSheet.absoluteFill}>
              <PinHost covered={covered} onOpen={onOpen}>
                <Saved />
              </PinHost>
            </Animated.View>
          )}
          <BottomBar tab={tab} onTab={onTab} covered={covered} picture={picture} />
        </ToastProvider>
      </PlayerProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: pn.bg, overflow: 'hidden' },
});
