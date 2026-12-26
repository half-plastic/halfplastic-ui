import { Image } from 'expo-image';
import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Heart, Rating, Shot, T } from './bits';
import { alsoLike, OTHER_STORE, STORE, type Product } from './data';
import { useStage } from './stage';
import { metrics, money, sh } from './theme';

const COLUMNS_GAP = 15.6;

/** Everything under the buttons: the folding sections and what else there is. */
export function Details({ product, pageId, foot }: { product: Product; pageId: number; foot: boolean }) {
  return (
    <View style={styles.root}>
      <Section title="Highlights" open>
        <View style={styles.bullets}>
          {product.highlights.map((text) => (
            <View key={text} style={styles.bullet}>
              <T size={13.2} color={sh.body} line={19.7} style={styles.dot}>
                •
              </T>
              <T size={13.2} color={sh.body} line={19.7} style={styles.flex}>
                {text}
              </T>
            </View>
          ))}
        </View>
        <View style={styles.summary}>
          <Icon sf="sparkles" ion="sparkles" size={13} color="#8A8A8A" weight="semibold" />
          <T size={11.8} weight="medium" color="#8F8F8F">
            Summarized by Shop
          </T>
        </View>
      </Section>
      <Section title="Description">
        <T size={13.2} color={sh.body} line={19.7} style={styles.words}>
          {product.description}
        </T>
      </Section>
      <Section title="Specifications">
        <View style={styles.specs}>
          {product.specs.map(([name, value]) => (
            <View key={name} style={styles.spec}>
              <T size={13.2} color={sh.soft} line={22} style={styles.flex}>
                {name}
              </T>
              <T size={13.2} line={22}>
                {value}
              </T>
            </View>
          ))}
        </View>
      </Section>
      <Section title="Delivery & Returns" open last>
        <View style={styles.delivery}>
          <Pressable style={styles.ship} accessibilityRole="button" accessibilityLabel="Ship to 60625">
            <View style={styles.sign}>
              <Icon sf="mappin.circle.fill" ion="location" size={17} color="#111111" />
            </View>
            <T size={13.2} color={sh.soft}>
              Ship to{' '}
              <T size={13} weight="semibold">
                60625
              </T>
            </T>
            <Icon sf="chevron.down" ion="chevron-down" size={9} color={sh.text} weight="semibold" />
          </Pressable>
          <View style={styles.ship}>
            <View style={styles.sign}>
              <Icon sf="truck.box.fill" ion="car" size={18} color="#111111" />
            </View>
            <T size={13.2} color={sh.soft}>
              Shipping calculated at checkout
            </T>
          </View>
          <View style={styles.policies}>
            <Policy label="Return policy" />
            <Policy label="Shipping policy" />
          </View>
          <Policy label={`Visit ${STORE.name}`} link />
        </View>
      </Section>
      {foot && <AlsoLike product={product} pageId={pageId} />}
    </View>
  );
}

function Section({ title, open = false, last, children }: { title: string; open?: boolean; last?: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(open);
  const height = useSharedValue(0);
  const p = useDerivedValue(() => withTiming(shown ? 1 : 0, { duration: 260 }));
  // Until its contents have been measured an open section simply has its own height.
  const body = useAnimatedStyle(() => ({ height: height.get() ? height.get() * p.get() : open ? undefined : 0, opacity: p.get() }));
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotateX: `${p.get() * 180}deg` }] }));
  return (
    <View style={[styles.section, last && styles.last]}>
      <Pressable
        onPress={() => setShown((s) => !s)}
        style={styles.head}
        accessibilityRole="button"
        accessibilityState={{ expanded: shown }}
        accessibilityLabel={title}>
        <T size={16.2} weight="semibold">
          {title}
        </T>
        <Animated.View style={arrow}>
          <Icon sf="chevron.down" ion="chevron-down" size={12} color={sh.text} weight="semibold" />
        </Animated.View>
      </Pressable>
      <Animated.View style={[styles.hide, body]} pointerEvents={shown ? 'auto' : 'none'} accessibilityElementsHidden={!shown}>
        <View style={styles.inner} onLayout={(e) => height.set(e.nativeEvent.layout.height)}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

function Policy({ label, link }: { label: string; link?: boolean }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.policy, !link && styles.flex, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}>
      {link && <Icon sf="link" ion="link" size={12} color={sh.text} weight="medium" />}
      <T size={13} weight="semibold">
        {label}
      </T>
    </Pressable>
  );
}

function AlsoLike({ product, pageId }: { product: Product; pageId: number }) {
  const { width: W } = useWindowDimensions();
  const side = (W - metrics.gutter * 2 - COLUMNS_GAP) / 2;
  const [a, b, c] = alsoLike(product);
  return (
    <View>
      <T size={16.2} weight="semibold" line={24} style={styles.also}>
        You might also like
      </T>
      <View style={styles.columns}>
        <View style={{ width: side }}>
          <Suggestion product={a} side={side} pageId={pageId} />
          <Suggestion product={b} side={side} pageId={pageId} />
        </View>
        <View style={{ width: side }}>
          <Pressable style={[styles.other, { height: side * 1.6 }]} accessibilityRole="button" accessibilityLabel={OTHER_STORE.name}>
            <Image source={OTHER_STORE.front} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={[StyleSheet.absoluteFill, styles.shade]} />
            <View style={styles.otherNames}>
              <T size={15} weight="semibold" color="#FFFFFF" center style={styles.otherSign}>
                {OTHER_STORE.sign}
              </T>
              <T size={13} weight="medium" color="#FFFFFF" center style={styles.otherName}>
                {OTHER_STORE.name}
              </T>
              <Rating score={OTHER_STORE.score} count={OTHER_STORE.ratings} size={11.6} color="#FFFFFF" />
            </View>
            <Image source={OTHER_STORE.picture} style={{ width: side - 16, height: side - 16, borderRadius: 18, margin: 8 }} contentFit="cover" />
          </Pressable>
          <View style={styles.after}>
            <Suggestion product={c} side={side} pageId={pageId} />
          </View>
        </View>
      </View>
    </View>
  );
}

/** Opens its page over this one, the same way. */
function Suggestion({ product, side, pageId }: { product: Product; side: number; pageId: number }) {
  const { open, hidden } = useStage();
  const tile = useRef<ViewInstance>(null);
  const name = `${pageId}>${product.id}`;
  const seen = useAnimatedStyle(() => ({ opacity: hidden.get() === name ? 0 : 1 }));
  return (
    <View style={styles.suggestion}>
      <Animated.View style={seen}>
        <View ref={tile} collapsable={false}>
          <Pressable
            onPress={() => tile.current?.measureInWindow((x, y, width, height) => open(product, name, { x, y, width, height }))}
            style={({ pressed }) => [styles.square, { width: side, height: side }, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${product.title}, ${money(product.price)}`}>
            <Shot product={product} size={side} />
          </Pressable>
        </View>
        <Heart product={product} />
      </Animated.View>
      <View style={styles.about}>
        <T size={11.8} color={sh.soft} line={15.6} numberOfLines={1}>
          {STORE.name}
        </T>
        <T size={11.6} weight="semibold" line={16} numberOfLines={1}>
          {product.title}
        </T>
        <T size={11.6} weight="semibold" line={18}>
          {money(product.price)}
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { marginHorizontal: metrics.gutter, marginTop: 24.5 },
  section: { borderTopWidth: 1, borderColor: sh.line },
  last: { borderBottomWidth: 1 },
  head: { height: 51.6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 1, paddingRight: 1.5 },
  hide: { overflow: 'hidden' },
  inner: { position: 'absolute', left: 0, right: 0, top: 0 },
  bullets: { gap: 2, marginTop: -1 },
  bullet: { flexDirection: 'row' },
  dot: { width: 12.7 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 5.5, marginTop: 13, marginBottom: 16 },
  words: { paddingBottom: 18 },
  specs: { paddingBottom: 16 },
  spec: { flexDirection: 'row' },
  delivery: { marginTop: -5.5, paddingBottom: 16.5 },
  ship: { height: 31.4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  sign: { width: 23.3 },
  policies: { flexDirection: 'row', gap: 8.8, marginTop: 9.5, marginBottom: 16.5 },
  policy: {
    height: 38,
    borderRadius: 19,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5.5,
    backgroundColor: sh.chip,
  },
  pressed: { opacity: 0.6 },
  also: { marginTop: 23, marginBottom: 10 },
  columns: { flexDirection: 'row', justifyContent: 'space-between' },
  suggestion: { marginBottom: 15 },
  square: { borderRadius: 22, borderCurve: 'continuous', borderWidth: 1, borderColor: '#F0F0F0', backgroundColor: sh.tile, overflow: 'hidden' },
  about: { height: 54, paddingHorizontal: 4, paddingTop: 7 },
  after: { marginTop: 15.6 },
  other: { borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#6F6C69' },
  shade: { backgroundColor: 'rgba(70,66,64,0.55)' },
  otherNames: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 3 },
  otherSign: { letterSpacing: 1.1, marginBottom: 18 },
  otherName: { marginBottom: 1.5 },
});
