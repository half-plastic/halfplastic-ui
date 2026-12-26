import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { CheckCircle, GoogleG, Tick } from './icons';
import { TenTenLogo } from './logo';
import { font, t } from './theme';
import { Header, Pill, StepLayout, Title } from './ui';

/** Re-focuses an input whenever `token` changes (dialog closed, etc.). */
function useRefocus(ref: RefObject<TextInputInstance | null>, token: number) {
  useEffect(() => {
    if (token > 0) ref.current?.focus();
  }, [ref, token]);
}

const inputProps = {
  keyboardAppearance: 'dark',
  selectionColor: t.white,
  cursorColor: t.white,
  placeholderTextColor: t.placeholder,
  autoFocus: true,
} as const;

/* ───────────────────────────── welcome ───────────────────────────── */

export function WelcomeStep({
  onCreate,
  onLogIn,
  intro,
}: {
  onCreate: () => void;
  onLogIn: () => void;
  /** Pop the bolt in (first open, and each time the flow loops back). */
  intro: boolean;
}) {
  const pop = useSharedValue(intro ? 0 : 1);

  useEffect(() => {
    if (!intro) return;
    pop.set(withDelay(120, withSpring(1, { duration: 650, dampingRatio: 0.55 })));
  }, [intro, pop]);

  const logo = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.get() * 3),
    transform: [{ scale: 0.4 + 0.6 * pop.get() }, { rotate: `${(1 - pop.get()) * -18}deg` }],
  }));

  return (
    <StepLayout
      restingBottom={38}
      footer={
        <View style={styles.welcomeFooter}>
          <Pill label="create account" height={60} fontSize={18} onPress={onCreate} />
          <Pressable onPress={onLogIn} hitSlop={12}>
            {({ pressed }) => (
              <Text style={[styles.logIn, { opacity: pressed ? 0.5 : 1 }]}>log in</Text>
            )}
          </Pressable>
        </View>
      }>
      <Animated.View style={[styles.logo, logo]}>
        <TenTenLogo size={112} />
      </Animated.View>
    </StepLayout>
  );
}

/* ─────────────────────────────── age ─────────────────────────────── */

export function AgeStep({
  age,
  setAge,
  onBack,
  onContinue,
}: {
  age: string;
  setAge: (v: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <StepLayout
      header={<Header onBack={onBack} />}
      footer={
        <View style={styles.footer}>
          <Pill label="continue" variant={age ? 'white' : 'disabled'} onPress={onContinue} />
        </View>
      }>
      <Title>how old are you?</Title>
      <TextInput
        {...inputProps}
        value={age}
        onChangeText={(v) => setAge(v.replace(/[^0-9]/g, ''))}
        placeholder="13"
        keyboardType="number-pad"
        maxLength={3}
        style={styles.bigInput}
      />
    </StepLayout>
  );
}

/* ──────────────────────────── sign-in options ──────────────────────────── */

export function OptionsStep({
  mode,
  onBack,
  onHelp,
  onProvider,
  onEmail,
}: {
  mode: 'signup' | 'login';
  onBack: () => void;
  onHelp: () => void;
  onProvider: () => void;
  onEmail: () => void;
}) {
  const verb = mode === 'signup' ? 'continue with' : 'sign in with';
  return (
    <StepLayout
      header={<Header onBack={onBack} onHelp={onHelp} />}
      restingBottom={22}
      footer={
        <View style={styles.options}>
          <Pill
            label={`${verb} Apple`}
            height={58}
            icon={<Ionicons name="logo-apple" size={21} color="#000" style={styles.appleIcon} />}
            onPress={onProvider}
          />
          <Pill label={`${verb} Google`} height={58} icon={<GoogleG size={18} />} onPress={onProvider} />
          <Pill
            label={`${verb} TikTok`}
            height={58}
            icon={<Ionicons name="logo-tiktok" size={18} color="#000" />}
            onPress={onProvider}
          />
          <Pill
            label={mode === 'signup' ? 'continue with email' : 'use email'}
            variant="softer"
            height={58}
            onPress={onEmail}
          />
          <Text style={styles.terms}>
            by continuing you agree to our{'\n'}
            <Text onPress={Haptics.withTap()} suppressHighlighting accessibilityRole="link">
              terms & privacy ↗
            </Text>
          </Text>
        </View>
      }
    />
  );
}

/* ────────────────────────────── email ────────────────────────────── */

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function EmailStep({
  email,
  setEmail,
  onBack,
  onHelp,
  onSend,
  focusToken,
  inputRef,
}: {
  email: string;
  setEmail: (v: string) => void;
  onBack: () => void;
  onHelp: () => void;
  onSend: () => void;
  focusToken: number;
  inputRef: RefObject<TextInputInstance | null>;
}) {
  useRefocus(inputRef, focusToken);
  const valid = EMAIL_OK.test(email.trim());

  return (
    <StepLayout
      header={<Header onBack={onBack} onHelp={onHelp} />}
      footer={
        <View style={styles.footer}>
          <Pill label="send code" variant={valid ? 'white' : 'disabled'} onPress={onSend} />
        </View>
      }>
      <Title size={24}>email</Title>
      <View style={styles.dot} />
      <TextInput
        {...inputProps}
        ref={inputRef}
        value={email}
        onChangeText={setEmail}
        placeholder="rachel@example.com"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="send"
        onSubmitEditing={() => valid && onSend()}
        style={[styles.bigInput, styles.emailInput]}
      />
    </StepLayout>
  );
}

/* ─────────────────────────────── code ─────────────────────────────── */

const CODE_LENGTH = 6;

export function CodeStep({
  email,
  onBack,
  onHelp,
  onChange,
  onCantFind,
  onVerified,
  focusToken,
}: {
  email: string;
  onBack: () => void;
  onHelp: () => void;
  onChange: () => void;
  onCantFind: () => void;
  onVerified: () => void;
  focusToken: number;
}) {
  const inputRef = useRef<TextInputInstance>(null);
  // Held from mount so "change" (which clears the address) doesn't blank
  // this line while the page slides away.
  const [sentTo] = useState(email);
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  useRefocus(inputRef, focusToken);

  // "an email has been sent" gives way to the instruction once typing starts.
  const typed = code.length > 0;
  const sent = useSharedValue(1);
  useEffect(() => {
    sent.set(withTiming(typed ? 0 : 1, { duration: typed ? 220 : 180 }));
  }, [typed, sent]);

  const sentStyle = useAnimatedStyle(() => ({
    opacity: sent.get(),
    transform: [{ scale: 0.55 + 0.45 * sent.get() }],
  }));
  const enterStyle = useAnimatedStyle(() => ({
    opacity: 1 - sent.get(),
    transform: [{ scale: 0.9 + 0.1 * (1 - sent.get()) }],
  }));

  // Every box pulses white once the sixth digit lands, then we move on.
  const flash = useSharedValue(0);
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));

  const onCode = (v: string) => {
    const digits = v.replace(/[^0-9]/g, '').slice(0, CODE_LENGTH);
    if (verifying) return;
    setCode(digits);
    if (digits.length === CODE_LENGTH) {
      setVerifying(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      flash.set(withSequence(withTiming(1, { duration: 140 }), withTiming(0.35, { duration: 260 })));
      setTimeout(onVerified, 520);
    }
  };

  return (
    <StepLayout
      header={<Header onBack={onBack} onHelp={onHelp} />}
      footer={
        <View style={styles.footer}>
          <Pill label="can’t find the mail?" variant="soft" onPress={onCantFind} />
        </View>
      }>
      <View style={styles.codeTitle}>
        <Animated.View style={[styles.codeTitleLayer, sentStyle]}>
          <CheckCircle />
          <Title>an email has been sent</Title>
        </Animated.View>
        <Animated.View style={[styles.codeTitleLayer, enterStyle]}>
          <Title>{'enter the code i sent\nyou by email'}</Title>
        </Animated.View>
      </View>

      <Pressable haptic={false} style={styles.boxes} onPress={() => inputRef.current?.focus()}>
        {Array.from({ length: CODE_LENGTH }, (_, i) => {
          const current = i === code.length && !verifying;
          return (
            <View key={i} style={[styles.box, current && styles.boxCurrent]}>
              <Animated.View style={[StyleSheet.absoluteFill, styles.boxFlash, flashStyle]} />
              <Text style={styles.digit}>{code[i] ?? ''}</Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={onCode}
        keyboardType="number-pad"
        keyboardAppearance="dark"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        autoFocus
        caretHidden
        style={styles.hiddenInput}
      />

      <Text style={styles.sentTo}>code sent to {sentTo}</Text>
      <Pressable onPress={onChange} hitSlop={10}>
        {({ pressed }) => <Text style={[styles.change, { opacity: pressed ? 0.5 : 1 }]}>change</Text>}
      </Pressable>
    </StepLayout>
  );
}

/* ─────────────────────────── permissions ─────────────────────────── */

const PERMISSIONS = [
  {
    key: 'mic',
    label: 'mic',
    blurb: 'so your friends can hear you when you talk…',
    icon: 'mic' as const,
    tint: '#FF9F0A',
  },
  {
    key: 'notifications',
    label: 'notifications',
    blurb: 'so you know when a friend is talking to you',
    icon: 'notifications' as const,
    tint: '#FF2D55',
  },
];

export function PermissionsStep({ onDone }: { onDone: () => void }) {
  const [granted, setGranted] = useState<string[]>([]);
  const next = PERMISSIONS.find((p) => !granted.includes(p.key))?.key;

  const grant = (key: string) => {
    if (granted.includes(key)) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const all = [...granted, key];
    setGranted(all);
    if (all.length === PERMISSIONS.length) setTimeout(onDone, 650);
  };

  return (
    <StepLayout
      background={t.black}
      restingBottom={18}
      footer={<Text style={styles.footnote}>*we need those for ten ten to work</Text>}>
      <View style={styles.permsTop}>
        <Title size={26}>{'let’s get those\nover with:'}</Title>
      </View>
      <View style={styles.perms}>
        {PERMISSIONS.map((p) => {
          const done = granted.includes(p.key);
          const open = p.key === next;
          return (
            <Pressable key={p.key} onPress={() => grant(p.key)}>
              {({ pressed }) => (
                <Animated.View
                  style={[
                    styles.perm,
                    {
                      opacity: pressed ? 0.7 : 1,
                      transitionProperty: 'opacity',
                      transitionDuration: 120,
                    },
                  ]}>
                  <View style={styles.permText}>
                    <View style={styles.permHead}>
                      <View style={[styles.permIcon, { backgroundColor: p.tint }]}>
                        <Ionicons name={p.icon} size={13} color="#fff" />
                      </View>
                      <Text style={styles.permLabel}>{p.label}</Text>
                    </View>
                    {open ? <Text style={styles.permBlurb}>{p.blurb}</Text> : null}
                  </View>
                  <View style={[styles.check, done && styles.checkOn]}>
                    {done ? <Tick /> : null}
                  </View>
                </Animated.View>
              )}
            </Pressable>
          );
        })}
      </View>
    </StepLayout>
  );
}

/* ─────────────────────────── add by #pin ─────────────────────────── */

export function PinStep({ onBack, onAdd }: { onBack: () => void; onAdd: (pin: string) => void }) {
  const [pin, setPin] = useState('');
  const ready = pin.length >= 4;
  const submit = () => {
    if (!ready) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd(pin);
  };

  return (
    <StepLayout
      background={t.black}
      header={<Header onBack={onBack} />}
      footer={
        <View style={styles.pinFooter}>
          <Pressable onPress={submit} disabled={!ready}>
            {({ pressed }) => (
              <Animated.View
                style={[
                  styles.pinGo,
                  {
                    backgroundColor: ready ? t.white : '#3A3A3A',
                    opacity: pressed ? 0.7 : 1,
                    transitionProperty: 'backgroundColor',
                    transitionDuration: 180,
                  },
                ]}>
                <Ionicons name="arrow-forward" size={24} color={ready ? '#000' : '#fff'} />
              </Animated.View>
            )}
          </Pressable>
        </View>
      }>
      <View style={styles.pinTop}>
        <Title size={26}>add by #pin</Title>
        <Text style={styles.pinSub}>ask your friend for their pin</Text>
        <View style={styles.pinField}>
          <Text style={styles.pinHash}>#</Text>
          <TextInput
            {...inputProps}
            value={pin}
            onChangeText={(v) => setPin(v.replace(/[^a-z0-9]/gi, '').toLowerCase())}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={10}
            returnKeyType="go"
            onSubmitEditing={submit}
            style={styles.pinInput}
          />
        </View>
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  pinTop: {
    alignSelf: 'stretch',
    alignItems: 'center',
    flex: 1,
    paddingTop: 30,
  },
  pinSub: {
    marginTop: 4,
    color: '#8E8E8E',
    fontFamily: font.medium,
    fontSize: 17,
  },
  pinField: {
    marginTop: 26,
    alignSelf: 'stretch',
    height: 66,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: t.row,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 6,
  },
  pinHash: {
    color: '#7A7A7A',
    fontFamily: font.semibold,
    fontSize: 24,
  },
  pinInput: {
    flex: 1,
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 22,
    height: '100%',
  },
  pinFooter: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
  },
  pinGo: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    marginTop: 40,
  },
  welcomeFooter: {
    paddingHorizontal: 36,
    gap: 30,
    alignItems: 'stretch',
  },
  logIn: {
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 19,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 16,
  },
  bigInput: {
    marginTop: 44,
    minWidth: 120,
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 30,
    textAlign: 'center',
    paddingVertical: 4,
  },
  emailInput: {
    marginTop: 40,
    alignSelf: 'stretch',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: t.white,
    marginTop: 6,
  },
  options: {
    paddingHorizontal: 23,
    gap: 17,
  },
  appleIcon: {
    marginTop: -3,
  },
  terms: {
    marginTop: 13,
    color: t.textFaint,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
  },
  codeTitle: {
    alignSelf: 'stretch',
    height: 92,
    justifyContent: 'flex-end',
  },
  codeTitleLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  boxes: {
    marginTop: 30,
    flexDirection: 'row',
    gap: 7,
  },
  box: {
    width: 47,
    height: 56,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: t.soft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  boxCurrent: {
    borderColor: 'rgba(255,255,255,0.75)',
  },
  boxFlash: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  digit: {
    color: t.white,
    fontFamily: font.bold,
    fontSize: 26,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  sentTo: {
    marginTop: 24,
    color: t.textFaint,
    fontFamily: font.medium,
    fontSize: 15,
  },
  change: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.85)',
    fontFamily: font.semibold,
    fontSize: 15,
  },
  permsTop: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 56,
  },
  perms: {
    flex: 1,
    alignSelf: 'stretch',
    gap: 10,
  },
  perm: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: t.row,
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  permText: {
    flex: 1,
    gap: 8,
  },
  permHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  permIcon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permLabel: {
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 17,
  },
  permBlurb: {
    color: '#8A8A8A',
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 18,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: t.white,
    borderColor: t.white,
  },
  footnote: {
    color: '#6F6F6F',
    fontFamily: font.regular,
    fontSize: 13,
    textAlign: 'center',
  },
});
