import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { LumaEvent } from './data';
import { EventPage } from './event-page';
import { Home } from './home';
import { RegisterSheet } from './register-sheet';
import { TabBar } from './tab-bar';
import { lm, type Rect } from './theme';

type Open = { event: LumaEvent; from: Rect; key: number };

/**
 * Luma's events tab: a list whose bar shows the day you have scrolled to, an
 * event page that grows out of the thumbnail you tapped (and shrinks back
 * into it when you swipe away), a glass Share button that stretches to make
 * room for the pass, and a registration sheet.
 */
export function LumaScreen() {
  const [open, setOpen] = useState<Open | null>(null);
  const [sheet, setSheet] = useState<LumaEvent | null>(null);
  const [registered, setRegistered] = useState<Set<string>>(new Set());
  const keys = useRef(0);

  // Both live up here because two screens read them: the page drives `zoom`
  // and the list dims by it; the page's poster stands in for the `lifted` row.
  const zoom = useSharedValue(0);
  const lifted = useSharedValue('');
  const dim = useAnimatedStyle(() => ({ opacity: zoom.get() * 0.62 }));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Home
        hidden={!!open}
        lifted={lifted}
        registered={registered}
        onOpen={(event, from) => {
          if (!open) setOpen({ event, from, key: ++keys.current });
        }}
      />
      <Animated.View style={[styles.dim, dim]} pointerEvents="none" />
      {open ? (
        <EventPage
          key={open.key}
          event={open.event}
          from={open.from}
          zoom={zoom}
          lifted={lifted}
          registered={registered.has(open.event.id)}
          onRegister={() => setSheet(open.event)}
          onClosed={() => setOpen(null)}
        />
      ) : null}
      <TabBar />
      {sheet ? (
        <RegisterSheet
          event={sheet}
          registered={registered.has(sheet.id)}
          onRegistered={(id) => setRegistered((r) => new Set(r).add(id))}
          onClosed={() => setSheet(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: lm.bg, overflow: 'hidden' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: '#000' },
});
