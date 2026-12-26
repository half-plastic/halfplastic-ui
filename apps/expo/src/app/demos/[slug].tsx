import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { HintsHere, HintsOn } from '@/components/hint';
import { FloatingHomeButton } from '@/components/home-button';
import { HOME_START } from '@/components/home-button/constants';
import { HomeIntro } from '@/components/home-button/intro';
import type { HomeOption } from '@/components/home-button/types';
import { demos } from '@/data/demos';
import { demoScreens } from '@/demos/registry';
import { colors, fonts } from '@/theme';
import { hintsOff, homeMet, useFlag } from '@/utils/flags';
import { count } from '@/utils/usage';

export default function DemoRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const Screen = slug ? demoScreens[slug] : undefined;
  const { height } = useWindowDimensions();
  const demo = demos.find((d) => d.slug === slug);
  const startAt = demo?.homeAt ?? HOME_START;
  const hints = !useFlag(hintsOff);
  const met = useFlag(homeMet);
  const meet = () => homeMet.set(true);
  const [leaving, setLeaving] = useState(false);
  const [hinted, setHinted] = useState(false);
  const found = useCallback(() => setHinted(true), []);
  const [run, setRun] = useState(0);
  const restart = () => setRun((n) => n + 1);

  useEffect(() => {
    if (demo) count('animation opened', { animation: demo.slug, app: demo.app });
  }, [demo]);

  // The demo starts over behind the introduction, so nothing of its opening is missed.
  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    restart();
  };

  // A hint goes for good once it has been done, so seeing it again means starting the demo afresh.
  const show = () => {
    Keyboard.dismiss();
    meet();
    hintsOff.set(false);
    if (hinted) restart();
  };
  const turnOff = () => {
    meet();
    hintsOff.set(true);
  };
  const options: HomeOption[] = [];
  if (hinted || !hints) options.push({ label: 'Show hints', sf: 'lightbulb', onPress: show });
  if (hints) options.push({ label: 'Turn hints off', sf: 'lightbulb.slash', onPress: turnOff });

  return (
    <View style={styles.root}>
      {Screen ? (
        <HintsOn value={hints && met}>
          <HintsHere value={found}>
            <Screen key={run} />
          </HintsHere>
        </HintsOn>
      ) : (
        <View style={styles.missing}>
          <Text style={styles.missingText}>No demo called “{slug}” yet.</Text>
        </View>
      )}
      {met ? null : <HomeIntro buttonY={height * startAt} leaving={leaving} onLeave={leave} onGone={meet} />}
      <FloatingHomeButton startAt={startAt} options={options} onDrag={met ? undefined : leave} onHome={meet} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  missingText: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
});
