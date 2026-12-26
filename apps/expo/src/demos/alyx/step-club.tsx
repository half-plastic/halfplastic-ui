import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { tap, Toggle } from './bits';
import { HeartFace, Mascot, Soda, StarFace, ToGoCup } from './characters';
import { MaskedView } from './masked';
import { ax, clamp, smooth, type Theme } from './theme';

const PLANS = [
  { name: 'Forever, Pay Once', price: '$24.99, no recurring charge.' },
  { name: 'Monthly', price: '$1.99 per month' },
  { name: 'Annual', price: '$9.99 per year.' },
];
const REVIEWS = [
  { stars: 4, color: '#4C82F0', text: '“Yo, love your app! Hey, by the way, could we catch up soon? I have a killer app idea, but I don’t wanna say it so nobody steals it.”', by: 'Friend from high school' },
  { stars: 5, color: '#F0602A', text: '“I don’t drink coffee, but the little cup is so happy to see me that I started. I am now awake at all times.”', by: 'My sister' },
  { stars: 3, color: '#37B871', text: '“Told me to go to bed. Rude. Correct, but rude. I’ll think about the other two stars tomorrow.”', by: 'A barista' },
];

/** The paywall. For show: nothing here can charge anyone. */
export function StepClub({ theme, top, bottom }: { theme: Theme; top: number; bottom: number }) {
  const [plan, setPlan] = useState(2);
  const [trial, setTrial] = useState(false);
  return (
    <MaskedView
      style={styles.fill}
      maskElement={
        <View style={styles.fill}>
          <LinearGradient colors={['transparent', '#000']} style={{ marginTop: top - 12, height: 12 }} />
          <View style={styles.solid} />
          <LinearGradient colors={['#000', 'transparent']} style={{ marginBottom: bottom - 6, height: 26 }} />
        </View>
      }>
      <ScrollView contentContainerStyle={{ paddingTop: top, paddingBottom: bottom + 24, paddingHorizontal: 15 }} showsVerticalScrollIndicator={false}>
        <View style={styles.letter}>
          <Text style={styles.letterText}>
            Unlock all the stuff! Independent research (from me, just now) proves paying users are statistically hotter.
          </Text>
          <Text style={[styles.letterText, styles.sign]}>{'Trust me,\nAlyx'}</Text>
          <Admirers />
        </View>

        <View style={styles.plans}>
          {PLANS.map((p, i) => (
            <Pressable
              key={p.name}
              onPress={() => {
                tap();
                setPlan(i);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: plan === i }}
              accessibilityLabel={`${p.name}, ${p.price}`}>
              <Animated.View style={[styles.plan, { borderColor: plan === i ? theme.main : 'rgba(255,255,255,0.5)' }]}>
                <View style={styles.planText}>
                  <Text style={styles.planName}>{p.name}</Text>
                  <Text style={styles.planPrice}>{p.price}</Text>
                </View>
                <Radio on={plan === i} color={theme.main} />
              </Animated.View>
            </Pressable>
          ))}
          <View style={styles.trial}>
            <Text style={[styles.planPrice, styles.trialText]}>{'Iffy? Start a 7\nday trial!'}</Text>
            <Toggle value={trial} onChange={setTrial} color={theme.main} label="Start with a 7 day trial" />
          </View>
        </View>

        <Text style={styles.aside}>But for real, you’ll get…</Text>
        <View style={styles.perks}>
          <Perk text="Access to every chart!">
            <StarFace size={46} />
          </Perk>
          <Perk text="Unlock every feature!">
            <ToGoCup size={44} />
          </Perk>
          <Perk text="Plus, #AllTheWidgets too!">
            <Soda size={44} />
          </Perk>
        </View>

        <Text style={styles.aside}>Don’t believe me? How about now:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={344} decelerationRate="fast" style={styles.reviews} contentContainerStyle={styles.reviewRow}>
          {REVIEWS.map((r) => (
            <View key={r.by} style={styles.review}>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Icon key={n} sf="star.fill" ion="star" size={20} color={n <= r.stars ? r.color : '#CFCED4'} />
                ))}
              </View>
              <Text style={styles.reviewText}>{r.text}</Text>
              <Text style={styles.by}>- {r.by}</Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </MaskedView>
  );
}

function Perk({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <View style={styles.perk}>
      {children}
      <Text style={styles.perkText}>{text}</Text>
    </View>
  );
}

function Radio({ on, color }: { on: boolean; color: string }) {
  return (
    <View style={styles.radio}>
      <Animated.View style={[styles.ring, { borderColor: color, opacity: on ? 0 : 1 }]} />
      <Animated.View style={[styles.ringOn, { opacity: on ? 1 : 0, transform: [{ scale: on ? 1 : 0.6 }] }]}>
        <View style={[StyleSheet.absoluteFill, styles.wash, { backgroundColor: color }]} />
        <Icon sf="checkmark" ion="checkmark" size={14} color={color} weight="bold" />
      </Animated.View>
    </View>
  );
}

/** The cup with three hearts that rise up behind it. */
function Admirers() {
  const sway = useSharedValue(0);
  useEffect(() => {
    sway.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [sway]);
  const cup = useAnimatedStyle(() => ({ transform: [{ rotate: `${-7 + 5 * sway.get()}deg` }] }));
  return (
    <View style={styles.admirers} pointerEvents="none">
      <Admirer x={0} y={17} turn={-16} wait={420} />
      <Admirer x={41} y={2} turn={0} wait={500} />
      <Admirer x={83} y={9} turn={16} wait={580} />
      <Animated.View style={[styles.mascot, cup]}>
        <Mascot size={88} />
      </Animated.View>
    </View>
  );
}

function Admirer({ x, y, turn, wait }: { x: number; y: number; turn: number; wait: number }) {
  const up = useSharedValue(0);
  const bob = useSharedValue(0);
  useEffect(() => {
    up.set(withDelay(wait, withSpring(1, smooth(520, 0.34))));
    bob.set(withDelay(wait, withRepeat(withTiming(1, { duration: 900 + wait, easing: Easing.inOut(Easing.sin) }), -1, true)));
  }, [bob, up, wait]);
  const style = useAnimatedStyle(() => ({
    opacity: clamp(up.get() * 2, 0, 1),
    transform: [{ translateY: 34 * (1 - up.get()) - 3 * bob.get() }, { rotate: `${turn + 5 * bob.get()}deg` }, { scale: 0.7 + 0.3 * up.get() }],
  }));
  return (
    <Animated.View style={[styles.heart, { left: x, top: y }, style]}>
      <HeartFace size={33} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  solid: { flex: 1, backgroundColor: '#000' },
  letter: {
    height: 254,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(110,120,125,0.45)',
    backgroundColor: 'rgba(247,249,251,0.5)',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  letterText: { color: ax.ink, fontSize: 20.5, lineHeight: 32, fontWeight: '600', letterSpacing: -0.35 },
  sign: { marginTop: 31 },
  admirers: { position: 'absolute', right: 15, bottom: 10, width: 118, height: 104 },
  heart: { position: 'absolute' },
  mascot: { position: 'absolute', left: 14, top: 12 },
  plans: { marginTop: 33, gap: 18 },
  plan: {
    height: 81,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: 2.4,
    backgroundColor: 'rgba(246,245,249,0.88)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 16,
    transitionProperty: 'borderColor',
    transitionDuration: '220ms',
  },
  planText: { flex: 1, gap: 7 },
  planName: { color: ax.ink, fontSize: 16.5, fontWeight: '500', letterSpacing: -0.2 },
  planPrice: { color: ax.soft, fontSize: 16.5, fontWeight: '500', letterSpacing: -0.2 },
  radio: { width: 30, height: 30 },
  ring: { ...StyleSheet.absoluteFill, borderRadius: 15, borderWidth: 3.6, transitionProperty: 'opacity', transitionDuration: '200ms' },
  ringOn: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', transitionProperty: ['opacity', 'transform'], transitionDuration: '240ms' },
  wash: { borderRadius: 15, opacity: 0.26 },
  trial: {
    height: 78,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(110,120,125,0.42)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 14,
  },
  trialText: { flex: 1, lineHeight: 24 },
  aside: { marginTop: 58, textAlign: 'center', color: ax.soft, fontSize: 16.5, fontWeight: '500', letterSpacing: -0.2 },
  perks: { marginTop: 32, alignItems: 'center', gap: 22 },
  perk: { height: 45, flexDirection: 'row', alignItems: 'center', gap: 17 },
  perkText: { color: ax.ink, fontSize: 20.5, fontWeight: '600', letterSpacing: -0.35 },
  reviews: { marginTop: 32, marginHorizontal: -15 },
  reviewRow: { paddingHorizontal: 15, gap: 14 },
  review: { width: 330, height: 206, borderRadius: 26, borderCurve: 'continuous', backgroundColor: 'rgba(248,247,250,0.94)', paddingHorizontal: 17, paddingTop: 28 },
  stars: { flexDirection: 'row', gap: 5 },
  reviewText: { marginTop: 19, color: ax.ink, fontSize: 14.5, lineHeight: 21.5, fontWeight: '500', letterSpacing: -0.15 },
  by: { marginTop: 18, textAlign: 'right', color: ax.soft, fontSize: 16, fontWeight: '500', letterSpacing: -0.2 },
});
