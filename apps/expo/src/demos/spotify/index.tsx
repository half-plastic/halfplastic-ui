import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LIKED } from './data';
import { Player } from './player';
import { Sheet } from './sheet';
import { colors, fontFiles, type } from './theme';
import { useSaved } from './use-saved';
import { useSheet } from './use-sheet';

/**
 * Spotify's player with its "Saved in" sheet. The green tick brings the sheet
 * up just far enough for a quick choice; pulled further it becomes the whole
 * list, with Cancel, Done and a search field arriving on the way.
 */
export function SpotifyScreen() {
  const [fontsLoaded] = useFonts(fontFiles);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lists, saved, begin, toggle, cancel, create, news } = useSaved();

  const [note, setNote] = useState<{ text: string; key: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = useCallback((text: string) => {
    setNote((n) => ({ text, key: (n?.key ?? 0) + 1 }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(null), 2200);
  }, []);

  // Read when the sheet sets off downwards, whichever way that came about.
  const latest = useRef<string | null>(null);
  useEffect(() => {
    latest.current = news;
  }, [news]);
  const onLeave = useCallback(() => {
    const text = latest.current;
    latest.current = null;
    if (text) timer.current = setTimeout(() => say(text), 260);
  }, [say]);
  const sheet = useSheet(onLeave);
  const [found, setFound] = useState(false);

  const onTick = () => {
    setFound(true);
    begin();
    setNote(null);
    if (saved.length) return sheet.open();
    toggle(LIKED);
    say('Added to Liked Songs');
  };
  const onCancel = () => {
    latest.current = null;
    cancel();
    sheet.go('away');
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!fontsLoaded) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={StyleSheet.absoluteFill} accessibilityElementsHidden={sheet.stage !== 'away'} importantForAccessibility={sheet.stage === 'away' ? 'auto' : 'no-hide-descendants'}>
        <Player saved={saved.length > 0} onTick={onTick} onBack={back} hint={!found && sheet.stage === 'away'} />
      </View>
      <Sheet sheet={sheet} lists={lists} saved={saved} onToggle={toggle} onCreate={create} onCancel={onCancel} />
      {note ? (
        <Animated.View
          key={note.key}
          entering={FadeInDown.duration(240)}
          exiting={FadeOut.duration(180)}
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[styles.note, { bottom: insets.bottom + 10 }]}>
          <Text style={styles.noteText} numberOfLines={1}>
            {note.text}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#524F48', overflow: 'hidden' },
  note: { position: 'absolute', left: 12, right: 12, height: 48, borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: colors.white, boxShadow: '0 4px 16px rgba(0,0,0,0.3)' },
  noteText: { fontFamily: type.semibold, fontSize: 14.5, color: '#121212' },
});
