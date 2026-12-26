import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { SettledProvider } from './bits';
import { Home } from './home';
import { Onboarding } from './onboarding';
import { ax } from './theme';

const BEDTIME = 22 * 60 + 30;
const LIMIT = 240;

/** Alyx's home: a week of caffeine, and a + that swells into the sheet you log a drink from. */
export function AlyxScreen() {
  return (
    <SettledProvider>
      <View style={styles.root}>
        <StatusBar style="dark" />
        <Home theme={1} limit={LIMIT} bedtime={BEDTIME} hint />
      </View>
    </SettledProvider>
  );
}

/** Alyx from the start. What you choose on the way (limit, bedtime, theme) is what home opens with. */
export function AlyxOnboardingScreen() {
  const [limit, setLimit] = useState(LIMIT);
  const [bedtime, setBedtime] = useState(BEDTIME);
  const [theme, setTheme] = useState(0);
  const [stage, setStage] = useState<'asking' | 'leaving' | 'home'>('asking');

  // Home comes up over the paywall, which can go once it is covered.
  useEffect(() => {
    if (stage !== 'leaving') return;
    const id = setTimeout(() => setStage('home'), 700);
    return () => clearTimeout(id);
  }, [stage]);

  return (
    <SettledProvider>
      <View style={styles.root}>
        <StatusBar style="dark" />
        {stage === 'home' ? null : (
          <Onboarding
            limit={limit}
            onLimit={setLimit}
            bedtime={bedtime}
            onBedtime={setBedtime}
            theme={theme}
            onTheme={setTheme}
            onDone={() => setStage('leaving')}
          />
        )}
        {stage === 'asking' ? null : (
          <Animated.View entering={FadeIn.duration(480)} style={StyleSheet.absoluteFill}>
            <Home theme={theme} limit={limit} bedtime={bedtime} />
          </Animated.View>
        )}
      </View>
    </SettledProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ax.bg, overflow: 'hidden' },
});
