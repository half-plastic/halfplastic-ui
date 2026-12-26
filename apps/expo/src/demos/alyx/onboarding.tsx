import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming, Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { BottomButtons, Haze, Highlight, thud } from './bits';
import { Blobs, type Scene } from './blobs';
import { HealthSheet } from './health-sheet';
import { StepBedtime } from './step-bedtime';
import { StepClub } from './step-club';
import { StepHealth } from './step-health';
import { StepLimit } from './step-limit';
import { StepPill } from './step-pill';
import { StepTheme } from './step-theme';
import { StepWired } from './step-wired';
import { ax, ramp, themes } from './theme';

type Copy = { scene: Scene; title: [string, string, string]; colors: [string, string]; note: string; button: string; width: number };

const STEPS: Copy[] = [
  {
    scene: 'limit',
    title: ['What’s your daily ', 'caffeine', ' limit?'],
    colors: ['#8A45E8', '#2C86F2'],
    note: 'For healthy adults, around 400 mg is pretty average.',
    button: 'About Right',
    width: 191,
  },
  {
    scene: 'bed',
    title: ['When do you usually go to ', 'bed?', ''],
    colors: ['#8F4BEE', '#5D63F2'],
    note: 'Discover how much caffeine you’ll have in your body around bed time.',
    button: 'Lights Out, Baby',
    width: 240,
  },
  {
    scene: 'health',
    title: ['Alyx connects with ', 'Health', ''],
    colors: ['#F0521C', '#E63A6B'],
    note: 'We use this for caffeine and sleep data. This stuff never leaves your device.',
    button: 'Continue',
    width: 162,
  },
  {
    scene: 'theme',
    title: ['Pick out a ', 'theme', ''],
    colors: ['#4C86F0', '#2FB37A'],
    note: 'Each one adapts to light and dark mode.',
    button: 'That’s the One',
    width: 220,
  },
  {
    scene: 'wired',
    title: ['Alyx is fully ', 'wired in!', ''],
    colors: ['#E8662A', '#E0447F'],
    note: 'Try Alyx out with Siri Shortcuts, search drinks with Visual Look Up, widgets, and more.',
    button: 'Okay, Nerd',
    width: 181,
  },
  { scene: 'club', title: ['Join the ', 'caffeine club!', ''], colors: ['#4C82F0', '#35B58A'], note: '', button: 'Continue', width: 162 },
];
const CLUB = STEPS.length - 1;

type Props = {
  limit: number;
  onLimit: (mg: number) => void;
  bedtime: number;
  onBedtime: (minutes: number) => void;
  theme: number;
  onTheme: (i: number) => void;
  onDone: () => void;
};

/**
 * The onboarding. Nothing here is pushed or slid: the pill at the top, the
 * lights behind and the buttons at the bottom belong to the whole flow and
 * only change shape, while the step between them goes out of focus and comes
 * back as the next one.
 */
export function Onboarding({ limit, onLimit, bedtime, onBedtime, theme: themeIndex, onTheme, onDone }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = themes[themeIndex];

  const [step, setStep] = useState(0);
  // Steps on screen: the current one, and any still dissolving.
  const [mounted, setMounted] = useState([0]);
  const [asking, setAsking] = useState(false);
  // Until the first move the screen is simply there, with nothing to fade in.
  const [first, setFirst] = useState(true);
  const haze = useSharedValue(0);

  const go = (next: number) => {
    setFirst(false);
    setStep(next);
    setMounted((m) => [...m.filter((s) => s !== next), next]);
    haze.set(withSequence(withTiming(19, { duration: 130 }), withTiming(0, { duration: 330, easing: Easing.out(Easing.quad) })));
  };
  const next = () => {
    thud();
    if (step === 2) setAsking(true);
    else if (step === CLUB) onDone();
    else go(step + 1);
  };

  const pillTop = insets.top - 2;
  const copyTop = pillTop + 31 + 19;
  const buttonBottom = Math.max(insets.bottom + 34, 60);
  const bodyTop = copyTop + 80;

  const body = (i: number) => {
    switch (i) {
      case 0:
        return <StepLimit limit={limit} onLimit={onLimit} theme={theme} height={H - bodyTop - buttonBottom - 62 - 22} />;
      case 1:
        return <StepBedtime minutes={bedtime} onMinutes={onBedtime} width={W} />;
      case 2:
        return <StepHealth />;
      case 3:
        return <StepTheme index={themeIndex} onPick={onTheme} />;
      default:
        return <StepWired />;
    }
  };

  return (
    <View style={styles.root}>
      <Blobs scene={STEPS[step].scene} width={W} />
      {mounted.map((i) => (
        <Layer key={i} active={i === step} shown={first} onGone={() => setMounted((m) => m.filter((s) => s !== i))}>
          {i === CLUB ? (
            <StepClub theme={theme} top={insets.top + 58} bottom={buttonBottom + 62 + 6} />
          ) : (
            <>
              <View style={[styles.copy, { top: copyTop }]}>
                <Title copy={STEPS[i]} />
                <Text style={styles.note}>{STEPS[i].note}</Text>
              </View>
              <View style={[styles.body, { top: bodyTop }]}>{body(i)}</View>
            </>
          )}
        </Layer>
      ))}
      <Haze amount={haze} />

      <StepPill step={step} theme={theme} width={W} top={pillTop} />
      {step === CLUB ? (
        <Animated.View entering={FadeIn.delay(160).duration(260)} exiting={FadeOut.duration(120)} style={[styles.clubBar, { height: insets.top + 50 }]}>
          <Pressable onPress={onDone} hitSlop={14} accessibilityRole="button" accessibilityLabel="Close" style={styles.close}>
            <Icon sf="xmark" ion="close" size={19} color="#7C7B81" weight="bold" />
          </Pressable>
          <Title copy={STEPS[CLUB]} />
        </Animated.View>
      ) : null}

      <BottomButtons
        label={STEPS[step].button}
        width={STEPS[step].width}
        theme={theme}
        back={step > 0 && step < CLUB}
        disabled={step === 0 && limit === 0}
        bottom={buttonBottom}
        onNext={next}
        onBack={() => {
          thud();
          go(step - 1);
        }}
      />
      {step === CLUB ? (
        <Animated.View entering={FadeIn.delay(200)} exiting={FadeOut.duration(120)} style={[styles.restore, { bottom: buttonBottom - 32 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Restore Purchases" hitSlop={10}>
            <Text style={styles.restoreText}>Restore Purchases</Text>
          </Pressable>
        </Animated.View>
      ) : null}

      {asking ? <HealthSheet height={H} top={insets.top - 3} onLeave={() => go(3)} onClosed={() => setAsking(false)} /> : null}
    </View>
  );
}

function Title({ copy }: { copy: Copy }) {
  const [before, word, after] = copy.title;
  return (
    <View style={styles.title} accessibilityRole="header">
      <Text style={styles.titleText}>{before}</Text>
      <Highlight colors={copy.colors} style={styles.titleText}>
        {word}
      </Highlight>
      {after ? <Text style={styles.titleText}>{after}</Text> : null}
    </View>
  );
}

/** One step's worth of screen. It fades by its own hand, so a step can be called back while it is still leaving. */
function Layer({ active, shown, onGone, children }: { active: boolean; shown: boolean; onGone: () => void; children: ReactNode }) {
  const seen = useSharedValue(shown ? 1 : 0);
  useEffect(() => {
    if (active) {
      seen.set(withDelay(30, withTiming(1, { duration: 330, easing: Easing.linear })));
    } else {
      seen.set(
        withTiming(0, { duration: 240, easing: Easing.linear }, (done) => {
          if (done) scheduleOnRN(onGone);
        }),
      );
    }
    // `onGone` is new on every render; only a change of direction matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, seen]);
  const style = useAnimatedStyle(() => {
    const k = ramp(seen.get(), 0, 1);
    return { opacity: k, transform: [{ scale: 0.975 + 0.025 * k }] };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents={active ? 'auto' : 'none'}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ax.bg, overflow: 'hidden' },
  copy: { position: 'absolute', left: 15, right: 15 },
  title: { flexDirection: 'row', alignItems: 'flex-start' },
  titleText: { color: ax.ink, fontSize: 21, lineHeight: 26, fontWeight: '600', letterSpacing: -0.4 },
  note: { color: ax.soft, fontSize: 16.5, lineHeight: 25.5, fontWeight: '600', letterSpacing: -0.2, marginTop: 4 },
  body: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  clubBar: { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8 },
  close: { position: 'absolute', left: 28, bottom: 18 },
  restore: { position: 'absolute', alignSelf: 'center' },
  restoreText: { color: ax.soft, fontSize: 12.5, fontWeight: '500' },
});
