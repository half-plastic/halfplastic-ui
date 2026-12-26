import { setStringAsync } from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Text, StyleSheet, useWindowDimensions, View, type TextLayoutEvent } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedRef, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { ingredient, STEPS, type Run } from '../data';
import { BarButton, Glass, RoundButton } from '../glass';
import { StepsMenu } from '../menus';
import { TEXT_SIZES, type TextSize } from '../menus.types';
import { Runs } from '../runs';
import { describe, listText } from '../scaling/quantity';
import { cr, metrics, rounded } from '../theme';
import type { Recipe } from '../use-recipe';
import { Bubble, type BubbleAt } from './bubble';
import { IngredientsSheet } from './sheets';
import { TimerPill } from './timer-pill';
import type { Sheets } from './use-sheets';
import type { Countdown } from './use-timer';

/** The pages turn inside this margin, fading out as they reach it. */
const MARGIN = 24;
const INSET = 12;
const FADE = 11;
const LAST = STEPS.length - 1;
/** The first step with an ingredient in it, which is where they are pointed out. */
const FIRST = STEPS.findIndex((s) => s.some((r) => r.kind === 'ingredient'));

type Line = TextLayoutEvent['nativeEvent']['lines'][number];

type Props = {
  recipe: Recipe;
  countdown: Countdown;
  sheets: Sheets;
  onClose: () => void;
  onTimer: (seconds: number) => void;
};

export function Cooking({ recipe, countdown, sheets, onClose, onTimer }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const page = width - MARGIN * 2;
  const top = insets.top + 115;

  const pager = useAnimatedRef<Animated.ScrollView>();
  const [step, setStep] = useState(0);
  const shown = useSharedValue(0);
  // Where the buttons have asked to go, which quick taps get ahead of the page on.
  const target = useRef(0);

  const [size, setSize] = useState<TextSize>('Default');
  const [handsFree, setHandsFree] = useState(false);
  const [ticked, setTicked] = useState<string[]>([]);
  const [bubble, setBubble] = useState<BubbleAt | null>(null);
  const [found, setFound] = useState(false);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      // The count changes as a page crosses the middle, not when it lands.
      const now = Math.min(LAST, Math.max(0, Math.round(e.contentOffset.x / page)));
      if (now === shown.get()) return;
      shown.set(now);
      scheduleOnRN(setStep, now);
    },
  });
  const settle = (x: number) => {
    target.current = Math.min(LAST, Math.max(0, Math.round(x / page)));
  };

  const go = (by: number) => {
    const next = Math.min(LAST, Math.max(0, target.current + by));
    target.current = next;
    setBubble(null);
    pager.current?.scrollTo({ x: next * page, animated: true });
  };

  const tap = (run: Run, word: { x: number; y: number }) => {
    if (run.kind === 'time') return onTimer(run.seconds);
    if (run.kind !== 'ingredient') return;
    setFound(true);
    const { quantity, name } = describe(ingredient(run.id), recipe.scale, recipe.units);
    setBubble((b) => ({ key: (b?.key ?? 0) + 1, quantity, name, x: MARGIN + INSET + word.x, y: top + word.y }));
  };

  const fontSize = TEXT_SIZES[size];
  const color = recipe.color;

  return (
    <View style={styles.fill}>
      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onScrollBeginDrag={() => setBubble(null)}
        onScrollEndDrag={(e) => settle(e.nativeEvent.targetContentOffset?.x ?? e.nativeEvent.contentOffset.x)}
        style={[styles.pager, { top }]}>
        {STEPS.map((s, i) => (
          <View key={i} style={{ width: page, paddingHorizontal: INSET }} accessibilityElementsHidden={i !== step}>
            <StepText step={s} fontSize={fontSize} color={color} onTap={tap} hint={i === FIRST && i === step && !found && sheets.current === null} />
          </View>
        ))}
      </Animated.ScrollView>
      <LinearGradient pointerEvents="none" colors={['#000000', 'rgba(0,0,0,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.edge, { top, left: MARGIN }]} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', '#000000']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.edge, { top, right: MARGIN }]} />

      <View style={[styles.count, { top: insets.top + 62 }]} accessible accessibilityLabel={`Step ${step + 1} of ${STEPS.length}`}>
        <Animated.Text key={step} entering={FadeIn.duration(140)} exiting={FadeOut.duration(110)} style={styles.countText}>
          {step + 1}
        </Animated.Text>
        <Text style={styles.countText}> of {STEPS.length}</Text>
      </View>

      <View style={[styles.nav, { top: insets.top }]} pointerEvents="box-none">
        <RoundButton sf="xmark" ion="close" label="Stop cooking" onPress={onClose} />
        <Glass interactive style={styles.bar}>
          <BarButton sf="list.bullet" ion="list" label="Ingredients" icon={27} onPress={() => (sheets.current === 'ingredients' ? sheets.hide() : sheets.show('ingredients'))} />
          <BarButton sf="timer" ion="timer-outline" label="Timer" icon={26} onPress={() => onTimer(0)} />
          <BarButton sf="plus" ion="add" label="Cook another recipe" icon={23} />
          <StepsMenu size={size} onSize={setSize} handsFree={handsFree} onHandsFree={setHandsFree} />
        </Glass>
      </View>

      <View style={[styles.foot, { bottom: insets.bottom + 12 }]} pointerEvents="box-none">
        <Turn label="Previous step" sf="arrow.left" ion="arrow-back" off={step === 0} onPress={() => go(-1)} color={color} />
        <TimerPill countdown={countdown} />
        <Turn label="Next step" sf="arrow.right" ion="arrow-forward" off={step === LAST} onPress={() => go(1)} color={color} />
      </View>

      {bubble && <Bubble key={bubble.key} at={bubble} color={color} onDone={() => setBubble(null)} />}

      <IngredientsSheet
        open={sheets.current === 'ingredients'}
        onClose={() => sheets.dismissed('ingredients')}
        onGone={sheets.gone}
        recipe={recipe}
        step={step}
        ticked={ticked}
        onTick={(id) => setTicked((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]))}
        onCopy={() => setStringAsync(listText(recipe.scale, recipe.units))}
      />
    </View>
  );
}

type StepTextProps = { step: Run[]; fontSize: number; color: string; onTap: (run: Run, word: { x: number; y: number }) => void; hint: boolean };

function StepText({ step, fontSize, color, onTap, hint }: StepTextProps) {
  const lines = useRef<Line[]>([]);
  const [last, setLast] = useState({ x: 0, y: 0, foot: 0 });
  return (
    <>
      <Text
        style={[styles.text, { fontSize, lineHeight: fontSize * 1.194 }]}
        onTextLayout={(e) => {
          lines.current = e.nativeEvent.lines;
          setLast(lastIngredient(step, e.nativeEvent.lines));
        }}>
        <Runs step={step} ink={color} onPress={(run, i) => onTap(run, locate(step, i, lines.current))} />
      </Text>
      <Hint
        show={hint && last.foot > 0}
        on="dark"
        at={{ x: INSET + last.x, y: last.y + fontSize * 0.6 }}
        words={{ x: 74, y: last.foot - last.y + 56 }}
        bend={0.2}
        text="tap an ingredient"
      />
    </>
  );
}

type TurnProps = { label: string; sf: 'arrow.left' | 'arrow.right'; ion: 'arrow-back' | 'arrow-forward'; off: boolean; onPress: () => void; color: string };

function Turn({ label, sf, ion, off, onPress, color }: TurnProps) {
  return <RoundButton sf={sf} ion={ion} label={label} size={50} icon={20} weight="semibold" disabled={off} tint={off ? undefined : color} color={off ? '#2E2E31' : cr.text} onPress={onPress} />;
}

/**
 * Where a run sits in its paragraph. React Native reports lines, not words,
 * so its place along the line is taken from its share of the line's letters.
 */
function locate(step: Run[], index: number, lines: Line[]) {
  let from = step.slice(0, index).reduce((n, r) => n + r.text.length, 0);
  for (const line of lines) {
    if (from < line.text.length) {
      const to = Math.min(line.text.trimEnd().length, from + step[index].text.length);
      const middle = (from + to) / 2 / Math.max(1, line.text.trimEnd().length);
      return { x: line.x + line.width * middle, y: line.y + line.height / 2 };
    }
    from -= line.text.length;
  }
  return { x: 0, y: 0 };
}

/** The ingredient nearest the end of the text, which can be pointed at from below, and where the text stops. */
function lastIngredient(step: Run[], lines: Line[]) {
  const end = lines[lines.length - 1];
  const index = step.findLastIndex((r) => r.kind === 'ingredient');
  if (!end || index < 0) return { x: 0, y: 0, foot: 0 };
  return { ...locate(step, index, lines), foot: end.y + end.height };
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pager: { position: 'absolute', left: MARGIN, right: MARGIN, bottom: 0 },
  edge: { position: 'absolute', bottom: 0, width: FADE },
  text: { color: cr.text, fontFamily: rounded },
  count: {
    position: 'absolute',
    left: 32,
    height: 34,
    paddingHorizontal: 12.5,
    borderRadius: 17,
    backgroundColor: cr.pill,
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: { color: cr.pillInk, fontFamily: rounded, fontSize: 16, fontWeight: '600' },
  nav: { position: 'absolute', left: metrics.gutter, right: metrics.gutter, flexDirection: 'row', justifyContent: 'space-between' },
  bar: { height: metrics.nav, borderRadius: metrics.nav / 2, flexDirection: 'row', width: 213, justifyContent: 'center' },
  foot: { position: 'absolute', left: 36, right: 36, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
