import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, StyleSheet, useWindowDimensions, View, type TextInputInstance } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import {
  CantFindDialog,
  ConfirmEmailDialog,
  DangerSheet,
  DeleteAccountDialog,
  FeedbackSheet,
} from './dialogs';
import { HomeStep } from './home';
import { useKeyboardMotion } from './keyboard-motion';
import type { Friend } from './profile';
import {
  AgeStep,
  CodeStep,
  EmailStep,
  OptionsStep,
  PermissionsStep,
  PinStep,
  WelcomeStep,
} from './steps';
import { PUSH, t } from './theme';
import { KeyboardContext } from './ui';

type Route =
  | 'welcome'
  | 'age'
  | 'signup'
  | 'login'
  | 'email'
  | 'code'
  | 'permissions'
  | 'home'
  | 'pin';
type Entry = { route: Route; key: number; fresh: boolean };
type Transition = { from: Entry; dir: 1 | -1; id: number };
type Overlay = 'confirm' | 'cantFind' | 'help' | 'danger' | 'delete' | null;

/** Pages that open the keyboard themselves (their input autofocuses on mount). */
const TYPING: Route[] = ['age', 'email', 'code', 'pin'];
const RESEND_SECONDS = 30;

const FIRST_FRIEND: Friend = { name: 'maya', emoji: '🧑🏽', tint: '#C2734E' };
const FRIEND_LOOKS: Omit<Friend, 'name'>[] = [
  { emoji: '👩🏻‍🦰', tint: '#7E5BD6' },
  { emoji: '🧔🏾', tint: '#2E8B7A' },
  { emoji: '👱🏼‍♀️', tint: '#D6A24E' },
  { emoji: '🧑🏻‍🎤', tint: '#D64E7A' },
];

let nextKey = 1;
const entry = (route: Route, fresh = false): Entry => ({ route, key: nextKey++, fresh });

/**
 * ten ten onboarding.
 *
 * welcome → age → sign-up options → email → confirm dialog → code → permissions
 * → home (camera, with the profile in a sheet above it), or welcome → log in
 * options → email → … . Logging out or deleting the account from the
 * profile's danger zone loops back to a fresh welcome.
 *
 * Pages push as whole screens, header and all, on an ease-out cubic; the
 * keyboard rises or drops with them and every footer rides on top of it.
 * Only the visible page (and the one sliding away) is mounted, so answers
 * live up here.
 */
export function TenTenScreen() {
  const { width } = useWindowDimensions();
  const { height: keyboard } = useKeyboardMotion();

  const [stack, setStack] = useState<Entry[]>(() => [entry('welcome', true)]);
  const [transition, setTransition] = useState<Transition | null>(null);
  const transitionId = useRef(0);
  /** 1 → 0 across a push: how far the incoming page still has to travel. */
  const remaining = useSharedValue(0);
  /** Transition id parked until the keyboard starts moving (0 = none). */
  const waitingFor = useSharedValue(0);

  const [overlay, setOverlay] = useState<Overlay>(null);
  const [focusToken, setFocusToken] = useState(0);
  const emailRef = useRef<TextInputInstance>(null);

  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const [friends, setFriends] = useState<Friend[]>([FIRST_FRIEND]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [silent, setSilent] = useState(false);
  const [vibrations, setVibrations] = useState(false);
  const local = email.trim().split('@')[0];
  const me: Friend = { name: local || 'rachel', emoji: '😎', tint: '#1F8A70' };

  const top = stack[stack.length - 1];

  const go = useCallback(
    (nextStack: Entry[], dir: 1 | -1) => {
      const from = stack[stack.length - 1];
      const to = nextStack[nextStack.length - 1];
      if (!TYPING.includes(to.route)) Keyboard.dismiss();
      cancelAnimation(remaining);
      remaining.set(1);
      waitingFor.set(0);
      transitionId.current += 1;
      setTransition({ from, dir, id: transitionId.current });
      setStack(nextStack);
      setOverlay(null);
    },
    [stack, remaining, waitingFor],
  );

  const push = (route: Route) => go([...stack, entry(route)], 1);
  const pop = () => {
    if (stack.length < 2) return;
    const below = stack.slice(0, -1);
    below[below.length - 1] = { ...below[below.length - 1], fresh: false };
    go(below, -1);
  };
  const restart = () => {
    setAge('');
    setEmail('');
    setResendAt(0);
    setFriends([FIRST_FRIEND]);
    setProfileOpen(false);
    setSilent(false);
    go([entry('welcome', true)], 1);
  };

  const endTransition = useCallback((id: number) => {
    setTransition((current) => (current?.id === id ? null : current));
  }, []);

  // Bringing the keyboard up stalls the main thread for a beat (badly on the
  // simulator), and a slide started before it would finish inside the stall
  // and just jump. So a page that opens the keyboard waits for the keyboard
  // to actually start rising (see `waitingFor`), then slides in alongside it.
  const slide = useCallback(
    (id: number) => {
      'worklet';
      remaining.set(
        withTiming(0, PUSH, (finished) => {
          if (finished) scheduleOnRN(endTransition, id);
        }),
      );
    },
    [remaining, endTransition],
  );

  useAnimatedReaction(
    () => (keyboard.get() > 0 ? waitingFor.get() : 0),
    (id) => {
      if (!id) return;
      waitingFor.set(0);
      slide(id);
    },
  );

  useEffect(() => {
    if (!transition) return;
    const { id } = transition;
    const opensKeyboard = TYPING.includes(top.route) && keyboard.get() < 1;
    if (!opensKeyboard) {
      slide(id);
      return;
    }
    waitingFor.set(id);
    const fallback = setTimeout(() => {
      if (waitingFor.get() !== id) return;
      waitingFor.set(0);
      slide(id);
    }, 450);
    return () => clearTimeout(fallback);
    // `top` changes with every transition; keyed on the transition alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transition]);

  // The resend countdown only needs to tick while its badge is on screen.
  useEffect(() => {
    if (overlay !== 'cantFind') return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [overlay]);
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  const openHelp = () => {
    Keyboard.dismiss();
    setOverlay('help');
  };
  const closeOverlay = (refocus: boolean) => {
    setOverlay(null);
    if (refocus) setFocusToken((n) => n + 1);
  };

  const render = (e: Entry): ReactNode => {
    switch (e.route) {
      case 'welcome':
        return (
          <WelcomeStep
            intro={e.fresh}
            onCreate={() => push('age')}
            onLogIn={() => push('login')}
          />
        );
      case 'age':
        return <AgeStep age={age} setAge={setAge} onBack={pop} onContinue={() => push('signup')} />;
      case 'signup':
      case 'login':
        return (
          <OptionsStep
            mode={e.route}
            onBack={pop}
            onHelp={openHelp}
            onProvider={() => push('permissions')}
            onEmail={() => push('email')}
          />
        );
      case 'email':
        return (
          <EmailStep
            email={email}
            setEmail={setEmail}
            inputRef={emailRef}
            focusToken={focusToken}
            onBack={pop}
            onHelp={openHelp}
            onSend={() => {
              Keyboard.dismiss();
              setOverlay('confirm');
            }}
          />
        );
      case 'code':
        return (
          <CodeStep
            email={email.trim()}
            focusToken={focusToken}
            onBack={pop}
            onHelp={openHelp}
            onChange={() => {
              setEmail('');
              pop();
            }}
            onCantFind={() => {
              setNow(Date.now());
              setOverlay('cantFind');
            }}
            onVerified={() => push('permissions')}
          />
        );
      case 'permissions':
        return <PermissionsStep onDone={() => go([entry('home')], 1)} />;
      case 'home':
        return (
          <HomeStep
            me={me}
            friends={friends}
            profileOpen={profileOpen}
            setProfileOpen={setProfileOpen}
            onAddFriends={() => push('pin')}
            profile={{
              silent,
              setSilent,
              vibrations,
              setVibrations,
              onAddFriends: () => push('pin'),
              onFeedback: () => setOverlay('help'),
              onDanger: () => setOverlay('danger'),
            }}
          />
        );
      case 'pin':
        return (
          <PinStep
            onBack={pop}
            onAdd={(pin) => {
              const look = FRIEND_LOOKS[friends.length % FRIEND_LOOKS.length];
              if (!friends.some((f) => f.name === pin)) setFriends([...friends, { name: pin, ...look }]);
              pop();
            }}
          />
        );
    }
  };

  const showing: { e: Entry; role: Role }[] = [];
  if (transition && transition.from.key !== top.key) showing.push({ e: transition.from, role: 'out' });
  showing.push({ e: top, role: transition ? 'in' : 'rest' });

  return (
    <KeyboardContext.Provider value={keyboard}>
      <View style={styles.root}>
        <StatusBar style="light" />
        {showing.map(({ e, role }) => (
          <Page key={e.key} role={role} dir={transition?.dir ?? 1} width={width} remaining={remaining}>
            {render(e)}
          </Page>
        ))}

        <ConfirmEmailDialog
          visible={overlay === 'confirm'}
          email={email}
          onCancel={() => closeOverlay(true)}
          onSend={() => {
            setResendAt(Date.now() + RESEND_SECONDS * 1000);
            push('code');
          }}
        />
        <CantFindDialog
          visible={overlay === 'cantFind'}
          secondsLeft={secondsLeft}
          onCancel={() => closeOverlay(false)}
          onResend={() => {
            setResendAt(Date.now() + RESEND_SECONDS * 1000);
            closeOverlay(false);
          }}
        />
        <DangerSheet
          visible={overlay === 'danger'}
          onClose={() => setOverlay(null)}
          onSilent={() => {
            setSilent(true);
            setOverlay(null);
          }}
          onBug={() => setOverlay('help')}
          onLogOut={restart}
          onDelete={() => setOverlay('delete')}
        />
        <DeleteAccountDialog
          visible={overlay === 'delete'}
          onCancel={() => setOverlay(null)}
          onDelete={restart}
        />
        <FeedbackSheet
          visible={overlay === 'help'}
          onClose={() => closeOverlay(TYPING.includes(top.route))}
        />
      </View>
    </KeyboardContext.Provider>
  );
}

type Role = 'in' | 'out' | 'rest';

function Page({
  role,
  dir,
  width,
  remaining,
  children,
}: {
  role: Role;
  dir: 1 | -1;
  width: number;
  remaining: SharedValue<number>;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const r = remaining.get();
    const x = role === 'in' ? dir * width * r : role === 'out' ? -dir * width * (1 - r) : 0;
    return { transform: [{ translateX: x }] };
  });

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, style]}
      pointerEvents={role === 'out' ? 'none' : 'auto'}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: t.red,
    overflow: 'hidden',
  },
});
