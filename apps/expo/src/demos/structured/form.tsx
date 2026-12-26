import { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { GlyphIcon, T, Tick } from './bits';
import { minutesNow, spanAndLength, SUGGESTIONS, type GlyphName, type Suggestion, type Task } from './data';
import { Glass } from './glass';
import { IconPanel } from './icon-panel';
import type { Grab, NewTaskRequest } from './new-task';
import { StepDetails } from './step-details';
import { StepIdeas } from './step-ideas';
import { StepTime } from './step-time';
import { lit, mix, MOVE, shade, st } from './theme';
import { Roll } from './title';
import { useKeyboard } from './use-keyboard';
import type { Planner } from './use-planner';

type Props = {
  active: boolean;
  request: NewTaskRequest | null;
  width: number;
  height: number;
  bottom: number;
  planner: Planner;
  grab: Grab;
  /** The header is being pulled, which is no tap on what is in it. */
  dragged: SharedValue<boolean>;
  onClose: () => void;
};

/** The header's height while naming and timing, and once it shows the task on its line. */
const HEAD = 169.8;
const HEAD_TALL = 255.4;
const PILL = 78;
const PILL_TALL = 165;

/** A new task in three steps: its name, its time, and everything else. The header stays and carries what is known so far. */
export function Form({ active, request, width, height, bottom, planner, grab, dragged, onClose }: Props) {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [hint, setHint] = useState<Suggestion>(SUGGESTIONS[0]);
  const [look, setLook] = useState<{ color: string; glyph: GlyphName }>({ color: st.accent, glyph: 'list' });
  /** What was chosen by hand stays, whatever the name suggests. */
  const [chosen, setChosen] = useState({ color: false, glyph: false });
  const [start, setStart] = useState(600);
  const [length, setLength] = useState(30);
  const [finished, setFinished] = useState(false);
  const [panel, setPanel] = useState(false);
  const input = useRef<TextInputInstance>(null);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(later.current), []);

  const day = request?.day ?? 0;
  useEffect(() => {
    if (!active) return;
    // Fetching the keyboard can hold up a few frames. This is when the drop hangs in the air.
    const t = setTimeout(() => input.current?.focus(), 90);
    return () => clearTimeout(t);
  }, [active]);

  const tone = useSharedValue<string>(st.accent);
  const tint = (color: string) => tone.set(withTiming(color, { duration: 340 }));
  const grown = useSharedValue(0);

  const settle = (name: string, idea: Suggestion | undefined, own = chosen) => {
    setTitle(name);
    if (idea) {
      setStart(request?.start ?? idea.start);
      setLength(idea.length);
    } else {
      const soon = day === 0 ? Math.min(Math.ceil((minutesNow() + 1) / 15) * 15, 1410) : 540;
      setStart(request?.start ?? soon);
    }
    setStep(1);
    // The page changes first; then the keyboard goes, and the header takes the task's colours with it.
    clearTimeout(later.current);
    later.current = setTimeout(() => {
      Keyboard.dismiss();
      if (!idea) return;
      const next = { color: own.color ? look.color : idea.color, glyph: own.glyph ? look.glyph : idea.glyph };
      setLook(next);
      tint(next.color);
    }, 260);
  };

  const next = () => {
    if (step === 0) {
      const name = title.trim() || hint.title;
      settle(name, SUGGESTIONS.find((s) => s.title.toLowerCase() === name.toLowerCase()));
    } else if (step === 1) {
      Keyboard.dismiss();
      setStep(2);
      grown.set(withSpring(1, MOVE));
    } else {
      const task: Omit<Task, 'id'> = { title: title.trim() || hint.title, start, length, ...look };
      onClose();
      // It is written into the day while the sheet is still on its way down.
      requestAnimationFrame(() => planner.add(day, task));
    }
  };
  const back = () => {
    setStep(1);
    grown.set(withSpring(0, MOVE));
  };

  const keyboard = useKeyboard();
  const rest = bottom + 16;
  const button = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(keyboard.get() + 16.5, rest) }] }));

  const head = useAnimatedStyle(() => ({ height: mix(grown.get(), HEAD, HEAD_TALL), backgroundColor: shade(tone.get()) }));
  const pill = useAnimatedStyle(() => {
    const h = mix(grown.get(), PILL, PILL_TALL);
    return { height: h, top: mix(grown.get(), 112, 150.5) - h / 2, backgroundColor: tone.get() };
  });
  const words = useAnimatedStyle(() => ({ transform: [{ translateY: 37.4 * grown.get() }] }));
  const close = useAnimatedStyle(() => ({ backgroundColor: lit(tone.get()) }));

  const tasks = planner.tasksOf(day);
  const before = [...tasks].reverse().find((t) => t.start <= start);
  const openPanel = () => {
    if (dragged.get()) return;
    Keyboard.dismiss();
    clearTimeout(later.current);
    later.current = setTimeout(() => setPanel(true), 160);
  };

  return (
    <View style={styles.fill}>
      <View style={[styles.fill, styles.page]}>
        {step === 0 && (
          <Animated.View key="ideas" exiting={FadeOut.duration(260)} style={[styles.body, { top: HEAD }]}>
            <StepIdeas width={width} foot={bottom + 90} onPick={(s) => settle(s.title, s, { color: false, glyph: false })} />
          </Animated.View>
        )}
        {step === 1 && (
          <Animated.View key="time" entering={FadeIn.duration(260)} exiting={FadeOut.duration(260)} style={[styles.body, { top: HEAD }]}>
            <StepTime width={width} foot={bottom + 90} day={day} start={start} length={length} onStart={setStart} onLength={setLength} />
          </Animated.View>
        )}
        {step === 2 && (
          <Animated.View key="details" entering={FadeIn.duration(280)} style={[styles.body, { top: HEAD_TALL }]}>
            <StepDetails width={width} foot={bottom + 40} day={day} start={start} length={length} color={st.accent} onTime={back} />
          </Animated.View>
        )}
      </View>

      <GestureDetector gesture={grab}>
        <Animated.View style={[styles.head, head]}>
          {step === 2 && (
            <Animated.View entering={FadeIn.duration(300)} style={StyleSheet.absoluteFill} pointerEvents="none">
              {before && (
                <>
                  <View style={[styles.earlier, { backgroundColor: before.color }]}>
                    <GlyphIcon name={before.glyph} size={29} color="#FFFFFF" weight="semibold" />
                  </View>
                  <View style={[styles.path, { top: 44, height: 28, backgroundColor: before.color }]} />
                </>
              )}
              {[234.5, 242, 249.5].map((top) => (
                <Path key={top} tone={tone} top={top} />
              ))}
            </Animated.View>
          )}
          <Animated.View style={[styles.pill, pill]}>
            <Pressable onPress={openPanel} style={styles.pillButton} accessibilityRole="button" accessibilityLabel="Colour and icon">
              <Swap name={look.glyph} />
            </Pressable>
          </Animated.View>
          <Animated.View style={[styles.words, { width: width - 122.6 - 16 }, words]}>
            {step > 0 && (
              <Animated.View entering={FadeIn.duration(260).delay(240)} style={styles.when}>
                <Roll text={spanAndLength(start, length)} size={13.4} color="rgba(255,255,255,0.55)" width={230} height={20} />
              </Animated.View>
            )}
            <TextInput
              ref={input}
              value={title}
              onChangeText={setTitle}
              onSubmitEditing={() => (step === 0 ? next() : Keyboard.dismiss())}
              submitBehavior="submit"
              placeholder={hint.title}
              placeholderTextColor="rgba(255,255,255,0.6)"
              selectionColor="#FFFFFF"
              keyboardAppearance="light"
              returnKeyType="next"
              allowFontScaling={false}
              maxLength={40}
              editable={active}
              style={[styles.input, { right: 65 - 16 + 8 }]}
              accessibilityLabel="Title"
            />
            <View style={[styles.underline, { right: 46.5 }]} />
            {step > 0 && (
              <Animated.View entering={FadeIn.duration(260).delay(240)} style={styles.ring}>
                <Tick color="#FFFFFF" on={finished} label="Done" onPress={() => setFinished(!finished)} />
              </Animated.View>
            )}
          </Animated.View>
          <Animated.View style={[styles.close, close]}>
            <Pressable onPress={onClose} style={styles.round} hitSlop={6} accessibilityRole="button" accessibilityLabel="Close">
              <Icon sf="xmark" ion="close" size={21.5} color="#000000" weight="medium" />
            </Pressable>
          </Animated.View>
          {step === 2 && (
            <Animated.View entering={FadeIn.duration(260).delay(120)} style={[styles.close, styles.palette, close]}>
              <Pressable onPress={openPanel} style={styles.round} accessibilityRole="button" accessibilityLabel="Colour and icon">
                <Icon sf="paintpalette" ion="color-palette-outline" size={28} color="#000000" weight="semibold" />
              </Pressable>
            </Animated.View>
          )}
        </Animated.View>
      </GestureDetector>

      <Animated.View style={[styles.next, { top: height }, button]}>
        <Pressable onPress={next} accessibilityRole="button" accessibilityLabel={step === 2 ? 'Create task' : 'Continue'}>
          <Glass style={styles.nextGlass} tint={st.button} interactive>
            <T size={20} weight="semibold" color="#FFFFFF">
              {step === 2 ? 'Create Task' : 'Continue'}
            </T>
          </Glass>
        </Pressable>
      </Animated.View>

      <IconPanel
        open={panel}
        onClose={() => setPanel(false)}
        color={look.color}
        glyph={look.glyph}
        onColor={(color) => {
          setLook((now) => ({ ...now, color }));
          setChosen((now) => ({ ...now, color: true }));
          tint(color);
        }}
        onGlyph={(glyph) => {
          setLook((now) => ({ ...now, glyph }));
          setChosen((now) => ({ ...now, glyph: true }));
          // An icon can suggest a name, as in the app.
          const idea = SUGGESTIONS.find((s) => s.glyph === glyph);
          if (idea) setHint(idea);
        }}
      />
    </View>
  );
}

/** One dot of the line going on below the task. */
function Path({ tone, top }: { tone: SharedValue<string>; top: number }) {
  const style = useAnimatedStyle(() => ({ backgroundColor: tone.get() }));
  return <Animated.View style={[styles.path, { top, height: 4.4 }, style]} />;
}

/** The old icon shrinks away and the new one springs up in its place. */
function Swap({ name }: { name: GlyphName }) {
  const [shown, setShown] = useState(name);
  const scale = useSharedValue(1);
  useEffect(() => {
    if (name === shown) return;
    scale.set(withSequence(withTiming(0.2, { duration: 130 }), withSpring(1, { mass: 1, stiffness: 320, damping: 19 })));
    const t = setTimeout(() => setShown(name), 130);
    return () => clearTimeout(t);
  }, [name, shown, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }], opacity: Math.min(1, scale.get() * 1.4) }));
  return (
    <Animated.View style={style}>
      <GlyphIcon name={shown} size={35} color="#FFFFFF" weight="semibold" />
    </Animated.View>
  );
}

const PILL_X = 69 - PILL / 2;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { backgroundColor: st.page },
  body: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  head: { position: 'absolute', left: 0, right: 0, top: 0, overflow: 'hidden' },
  pill: { position: 'absolute', left: PILL_X, width: PILL, borderRadius: PILL / 2, borderWidth: 4, borderColor: '#FFFFFF' },
  pillButton: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  earlier: { position: 'absolute', left: PILL_X + 2, top: -28, width: PILL - 4, height: PILL - 4, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  path: { position: 'absolute', left: 69 - 2, width: 4 },
  words: { position: 'absolute', left: 122.6, top: 74, height: 60 },
  when: { position: 'absolute', left: 0, top: 1.2 },
  input: { position: 'absolute', left: 0, top: 20, height: 32, padding: 0, fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  underline: { position: 'absolute', left: 0, top: 52.6, height: StyleSheet.hairlineWidth * 1.5, backgroundColor: 'rgba(255,255,255,0.75)' },
  ring: { position: 'absolute', right: 6.3, top: 27 },
  close: {
    position: 'absolute',
    left: 15.8,
    top: 15.8,
    width: 44.4,
    height: 44.4,
    borderRadius: 22.2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.42)',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08), inset 0 1px 1px rgba(255,255,255,0.5), inset 0 -1px 1px rgba(255,255,255,0.35)',
  },
  palette: { left: 22.6, top: 197, width: 42, height: 42 },
  round: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  next: { position: 'absolute', left: 16, right: 16, marginTop: -56.6 },
  nextGlass: { height: 56.6, borderRadius: 28.3, alignItems: 'center', justifyContent: 'center' },
});
