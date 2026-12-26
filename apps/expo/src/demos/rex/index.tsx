import { useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { scheduleOnRN } from 'react-native-worklets';

import { Home } from './home';
import type { Tab } from './model';
import { LookContext, palettes, PUSH, type Scheme } from './theme';
import { locate, useRex } from './use-rex';
import { Workspace } from './workspace';

/**
 * Rex: terminals on other machines, by session, tab and pane. The list is one
 * end; a tab is pushed over it, and shrinks into the overview of its session.
 * Dark and light are its own setting (the gear), so nothing outside changes.
 */
export function RexScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { hosts, act } = useRex();
  const [scheme, setScheme] = useState<Scheme>('dark');
  const [selected, setSelected] = useState<string>(() => hosts[0].sessions[0].tabs[0].id);
  const push = useSharedValue(0);
  const still = useSharedValue(false);

  // The tab on screen can be closed; the first one there is takes over behind the list.
  const place = locate(hosts, selected) ?? locate(hosts, hosts.flatMap((h) => h.sessions.flatMap((s) => s.tabs))[0]?.id ?? null);

  const open = (tab: Tab) => {
    setSelected(tab.id);
    still.set(true);
    requestAnimationFrame(() => push.set(withSpring(1, PUSH)));
  };

  /* A change of look dissolves from a picture of the old one, as the system's does. */
  const stage = useRef<ViewInstance>(null);
  const [shot, setShot] = useState<{ uri: string; to: Scheme } | null>(null);
  const veil = useSharedValue(0);
  const dissolve = useAnimatedStyle(() => ({ opacity: veil.get() }));
  const change = async (to: Scheme) => {
    if (to === scheme || shot) return;
    try {
      const uri = await captureRef(stage, { format: 'jpg', quality: 0.95 });
      veil.set(1);
      setShot({ uri, to });
    } catch {
      setScheme(to);
    }
  };
  // The picture is up, so what is under it can change; two frames on, the new look is drawn and the old one can go.
  const uncover = () => {
    if (!shot || shot.to === scheme) return;
    setScheme(shot.to);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => veil.set(withTiming(0, { duration: 420, easing: Easing.inOut(Easing.quad) }, (done) => done && scheduleOnRN(setShot, null)))),
    );
  };

  if (!place) return null;
  return (
    <LookContext value={{ palette: palettes[scheme], setScheme: change }}>
      <View style={styles.root}>
        <View ref={stage} collapsable={false} style={StyleSheet.absoluteFill}>
          <Home
            hosts={hosts}
            width={width}
            inset={insets.top}
            bottom={insets.bottom}
            push={push}
            onOpen={open}
            onAddTab={(host, session) => open(act.addTab(host, session))}
          />
          <Workspace
            hosts={hosts}
            act={act}
            place={place}
            onSelect={setSelected}
            push={push}
            still={still}
            width={width}
            height={height}
            inset={insets.top}
            bottom={insets.bottom}
          />
        </View>
        {shot && (
          <Animated.Image
            source={{ uri: shot.uri }}
            fadeDuration={0}
            onLoad={uncover}
            onError={uncover}
            style={[StyleSheet.absoluteFill, styles.shot, { width, height }, dissolve]}
          />
        )}
      </View>
    </LookContext>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 }, shot: { pointerEvents: 'none' } });
