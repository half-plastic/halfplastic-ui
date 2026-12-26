import { setStringAsync } from 'expo-clipboard';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Hint } from '@/components/hint';
import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { RECIPE, STEPS } from './data';
import { BarButton, Glass, GlassButton, RoundButton } from './glass';
import { IngredientCard } from './ingredients';
import { DisplayMenu, ShareMenu } from './menus';
import { Runs } from './runs';
import { decimal, listText, servingsAt } from './scaling/quantity';
import { ScalePanel } from './scaling/scale-panel';
import { TabBar } from './tab-bar';
import { cr, metrics, PANEL, rounded } from './theme';
import type { Recipe } from './use-recipe';

type Props = {
  recipe: Recipe;
  /** Point at Scale, in the demo that is about it. */
  hint: boolean;
  onStart: () => void;
  onPhoto: () => void;
  onTimer: () => void;
};

/** How far the scale panel pushes the ingredient card down. */
const PUSH = 127;

export function RecipePage({ recipe, hint, onStart, onPhoto, onTimer }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [scaling, setScaling] = useState(false);
  const [found, setFound] = useState(false);
  /** Where the Scale button starts, along its row. */
  const [pill, setPill] = useState(0);
  const { scale, units } = recipe;
  const scaled = Math.abs(scale - 1) > 0.0001;

  const open = useSharedValue(0);
  useEffect(() => {
    open.set(withSpring(scaling ? 1 : 0, PANEL));
  }, [scaling, open]);
  const gap = useAnimatedStyle(() => ({ height: 10 + open.get() * PUSH }));
  // It stays where it will end up and fades in as the card slides off it.
  const panel = useAnimatedStyle(() => ({ opacity: Math.min(1, open.get() * 1.15) }));

  const text = `${RECIPE.title}\n\n${listText(scale, units)}\n\n${STEPS.map((s, i) => `${i + 1}. ${s.map((r) => r.text).join('')}`).join('\n')}`;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.ScrollView
        style={StyleSheet.absoluteFill}
        contentContainerStyle={{ paddingTop: insets.top + 70, paddingBottom: insets.bottom + 88 }}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        indicatorStyle="white">
        <Pressable onPress={onPhoto} accessibilityRole="imagebutton" accessibilityLabel={`Photo of ${RECIPE.title}`} style={styles.hero}>
          <Image source={RECIPE.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.shade} />
          <Text style={styles.title}>{RECIPE.title}</Text>
        </Pressable>

        <View style={styles.actions}>
          <GlassButton label="Start cooking" onPress={onStart} tint={cr.green} style={styles.start}>
            <Icon sf="play.fill" ion="play" size={25} color="#EFFFFA" />
            <Text style={styles.startText}>Start</Text>
          </GlassButton>
          <RoundButton sf="basket.fill" ion="basket" label="Add to groceries" size={52} icon={28} color={cr.basketInk} tint={cr.basket} style={styles.basket} />
          <ShareMenu
            onLink={() => setStringAsync('https://apps.apple.com/app/id1461650987')}
            onText={() => Share.share({ message: text })}
            onMarkdown={() => Share.share({ message: `# ${RECIPE.title}\n\n${listText(scale, units, '- ')}` })}
          />
        </View>

        <View style={styles.facts}>
          <Fact sf="person" ion="person-outline" value={String(servingsAt(scale))} label="Servings" />
          <Fact sf="timer" ion="timer-outline" value={RECIPE.prep} label="Prep" />
        </View>

        <View style={styles.header}>
          <Text style={[styles.heading, styles.flex]}>Ingredients</Text>
          <Pressable
            onLayout={(e) => setPill(e.nativeEvent.layout.x)}
            onPress={() => {
              setFound(true);
              setScaling((s) => !s);
            }}
            hitSlop={{ top: 10, bottom: 10 }}
            accessibilityRole="button"
            accessibilityState={{ expanded: scaling }}
            accessibilityLabel={scaled ? `Scale, times ${decimal(scale)}` : 'Scale'}
            style={[styles.scale, scaled && { backgroundColor: cr.blue }]}>
            <Text style={[styles.scaleText, scaled && { color: cr.text }]}>{scaled ? `Scale: x ${decimal(scale)}` : scaling ? 'Default' : 'Scale'}</Text>
          </Pressable>
          <DisplayMenu recipe={recipe} onCopy={() => setStringAsync(listText(scale, units))} />
          <Hint show={hint && !found && pill > 0} on="dark" at={{ x: pill + 14, y: 0 }} words={{ x: -70, y: -34 }} text="tap here" />
        </View>

        <View>
          <Animated.View style={[styles.panel, panel]} pointerEvents={scaling ? 'auto' : 'none'} accessibilityElementsHidden={!scaling}>
            <ScalePanel recipe={recipe} />
          </Animated.View>
          <Animated.View style={gap} pointerEvents="none" />
          <View style={styles.gutter}>
            <IngredientCard recipe={recipe} picking={scaling && recipe.mode === 'ingredient'} />
          </View>
        </View>

        <Text style={[styles.heading, styles.method]}>Method</Text>
        <View style={styles.steps}>
          {STEPS.map((step, i) => (
            <View key={i} style={styles.step}>
              <View style={[styles.number, { backgroundColor: recipe.color }]}>
                <Text style={styles.numberText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>
                <Runs step={step} ink={recipe.color} />
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.shared}>
          <Text style={styles.sharedText}>Shared by Crouton</Text>
          <Icon sf="heart.fill" ion="heart" size={15} color="#8E0F33" />
        </View>
      </Animated.ScrollView>

      <View style={[styles.nav, { top: insets.top }]} pointerEvents="box-none">
        <RoundButton sf="chevron.left" ion="chevron-back" label="Back" icon={21} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <Glass interactive style={styles.navBar}>
          <BarButton sf="timer" ion="timer-outline" label="Timer" onPress={onTimer} icon={26} />
          <BarButton sf="ellipsis" ion="ellipsis-horizontal" label="More" icon={23} />
        </Glass>
      </View>
      <TabBar width={width} ink={cr.blue} />
    </View>
  );
}

function Fact({ sf, ion, value, label }: { sf: 'person' | 'timer'; ion: 'person-outline' | 'timer-outline'; value: string; label: string }) {
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <Icon sf={sf} ion={ion} size={20} color={cr.dim} weight="medium" />
      <View>
        <Text style={styles.factValue}>{value}</Text>
        <Text style={styles.factLabel}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gutter: { paddingHorizontal: metrics.gutter },
  hero: { height: metrics.hero, marginHorizontal: metrics.gutter, borderRadius: 27, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#3A3938' },
  shade: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.2)' },
  title: { color: cr.text, fontFamily: rounded, fontSize: 26, fontWeight: '700', marginTop: 10, marginHorizontal: 15 },
  actions: { flexDirection: 'row', alignItems: 'center', marginTop: 17, marginHorizontal: metrics.gutter },
  start: { width: 140, height: 52, borderRadius: 26 },
  startText: { color: '#EFFFFA', fontFamily: rounded, fontSize: 17, fontWeight: '600', marginLeft: 10 },
  basket: { marginLeft: 'auto', marginRight: 14 },
  facts: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 17, marginHorizontal: 24 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  factValue: { color: cr.text, fontFamily: rounded, fontSize: 15, lineHeight: 18, fontWeight: '600' },
  factLabel: { color: cr.dim, fontFamily: rounded, fontSize: 15, lineHeight: 18, fontWeight: '500' },
  header: { height: 25, marginTop: 15.5, marginHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  heading: { color: cr.text, fontFamily: rounded, fontSize: 17, lineHeight: 21, fontWeight: '500' },
  scale: { height: 25, paddingHorizontal: 18, borderRadius: 12.5, backgroundColor: cr.blueDim, justifyContent: 'center' },
  scaleText: { color: cr.blue, fontFamily: rounded, fontSize: 15, fontWeight: '500' },
  panel: { position: 'absolute', left: metrics.gutter, right: metrics.gutter, top: 8 },
  method: { marginTop: 26, marginBottom: 12, marginHorizontal: 24 },
  steps: { paddingHorizontal: metrics.gutter, gap: 18.5 },
  step: {
    flexDirection: 'row',
    backgroundColor: cr.card,
    borderRadius: 27,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: cr.cardLine,
    paddingVertical: 13.5,
    paddingHorizontal: 14,
    gap: 10,
  },
  number: { width: 25, height: 25, borderRadius: 12.5, alignItems: 'center', justifyContent: 'center' },
  numberText: { color: cr.text, fontFamily: rounded, fontSize: 14, fontWeight: '700' },
  stepText: { flex: 1, color: cr.text, fontFamily: rounded, fontSize: 17, lineHeight: 20.3 },
  shared: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 35 },
  sharedText: { color: cr.dim, fontFamily: rounded, fontSize: 15, fontWeight: '500' },
  nav: { position: 'absolute', left: metrics.gutter, right: metrics.gutter, flexDirection: 'row', justifyContent: 'space-between' },
  navBar: { height: metrics.nav, width: 102, borderRadius: metrics.nav / 2, flexDirection: 'row', justifyContent: 'center' },
});
