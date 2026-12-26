import { Image } from 'expo-image';
import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cubicBezier,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { More, T } from './bits';
import type { Pin } from './data';
import { useHost } from './flight';
import { COLLECTION_GAP, CTA_H, type Placed } from './layout';
import { PinMedia } from './media';
import { toggleSave, useMark } from './store';
import { MARGIN, pn, RADIUS } from './theme';
import { useToast } from './toast';

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

type Props = { placed: Placed; onOpen: (pin: Pin) => void };

/** One pin in a grid. While its copy is flying, its own picture is out of sight. */
export const PinCard = memo(function PinCard({ placed, onOpen }: Props) {
  const { pin, card, image } = placed;
  const { hidden } = useHost();
  const [pressed, setPressed] = useState(false);
  const { id } = pin;

  const pictureStyle = useAnimatedStyle(() => ({ opacity: hidden.get() === id ? 0 : 1 }));

  return (
    <Animated.View
      style={[
        styles.card,
        { left: card.x, top: card.y, width: card.width, height: card.height },
        {
          transform: [{ scale: pressed ? 0.97 : 1 }],
          transitionProperty: 'transform',
          transitionDuration: 140,
          transitionTimingFunction: EASE_OUT,
        },
      ]}>
      <Pressable
        onPress={() => onOpen(pin)}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        unstable_pressDelay={60}
        accessibilityRole="button"
        accessibilityLabel={pin.title}>
        <Animated.View style={[styles.picture, { height: image.height }, pin.ad?.cta && styles.pictureCta, pictureStyle]}>
          <PinMedia pin={pin} />
          {pin.badge && <SaveBadge pin={pin} />}
          {pin.collection && (
            <View style={styles.popular}>
              <T size={13.5} weight="medium" color="#111111">
                Popular
              </T>
            </View>
          )}
        </Animated.View>
        {pin.ad?.cta && (
          <View style={styles.cta}>
            <T size={13} weight="medium">
              {pin.ad.cta}
            </T>
            <Icon sf="arrow.up.right" ion="arrow-up-outline" size={12} color={pn.text} weight="semibold" />
          </View>
        )}
        {pin.collection && (
          <View style={styles.collection}>
            {pin.collection.map((source, i) => (
              <Image key={i} source={source} style={styles.small} contentFit="cover" />
            ))}
          </View>
        )}
      </Pressable>
      {pin.video && <Mute />}
      <Footer pin={pin} />
    </Animated.View>
  );
});

function Footer({ pin }: { pin: Pin }) {
  if (pin.ad) {
    return (
      <View style={styles.footer}>
        <View style={styles.adText}>
          <T size={12.5} weight="medium" numberOfLines={1}>
            {pin.ad.name}
          </T>
          {pin.ad.logo ? (
            <View style={styles.advertiser}>
              <Image source={pin.ad.logo} style={styles.logo} contentFit="cover" />
              <T size={12.5} color={pn.soft}>
                Sponsored
              </T>
            </View>
          ) : (
            <>
              <T size={12.5} numberOfLines={1}>
                {pin.ad.line}
              </T>
              <T size={12.5} color="#6F6F6A">
                Sponsored
              </T>
            </>
          )}
        </View>
        <More />
      </View>
    );
  }
  return (
    <View>
      {pin.dots && (
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: '#3D3D38' }]} />
          <View style={[styles.dot, { backgroundColor: pn.text }]} />
        </View>
      )}
      <View style={[styles.footer, !pin.caption && styles.footerBare]}>
        <T size={13} numberOfLines={1} style={styles.caption}>
          {pin.caption}
        </T>
        <More />
      </View>
    </View>
  );
}

/** The quick way to save: one tap, without opening the pin. */
function SaveBadge({ pin }: { pin: Pin }) {
  const { saved } = useMark(pin.id);
  const toast = useToast();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (toggleSave(pin.id)) toast(pin);
    scale.set(withSequence(withTiming(0.82, { duration: 80 }), withSpring(1, { duration: 380, dampingRatio: 0.5 })));
  };

  return (
    <Animated.View style={[styles.badge, style]}>
      <Pressable
        onPress={press}
        hitSlop={8}
        style={[styles.badgeFace, saved && { backgroundColor: pn.red }]}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }}
        accessibilityLabel={saved ? 'Saved' : 'Save'}>
        <View style={saved ? undefined : styles.tilt}>
          <Icon
            sf={saved ? 'checkmark' : 'pin.fill'}
            ion={saved ? 'checkmark' : 'pin'}
            size={saved ? 12 : 14}
            color={pn.text}
            weight="bold"
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

function Mute() {
  const [muted, setMuted] = useState(true);
  return (
    <Pressable
      onPress={() => setMuted((m) => !m)}
      hitSlop={10}
      style={styles.mute}
      accessibilityRole="button"
      accessibilityLabel={muted ? 'Unmute' : 'Mute'}>
      <Icon
        sf={muted ? 'speaker.slash.fill' : 'speaker.wave.2.fill'}
        ion={muted ? 'volume-mute' : 'volume-high'}
        size={20}
        color={pn.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute' },
  picture: { borderRadius: RADIUS, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: pn.skeletonLow },
  pictureCta: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  badge: { position: 'absolute', right: 8, bottom: 8 },
  badgeFace: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pn.badge,
  },
  tilt: { transform: [{ rotate: '45deg' }] },
  popular: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: 24,
    paddingLeft: 12,
    paddingRight: 13,
    justifyContent: 'center',
    borderBottomRightRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: pn.popular,
  },
  cta: {
    height: CTA_H,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: pn.line,
    borderBottomLeftRadius: RADIUS,
    borderBottomRightRadius: RADIUS,
    borderCurve: 'continuous',
  },
  collection: { flexDirection: 'row', gap: COLLECTION_GAP, marginTop: COLLECTION_GAP },
  small: { flex: 1, aspectRatio: 1, borderRadius: 9, borderCurve: 'continuous' },
  mute: { position: 'absolute', right: 11, top: 13 },
  footer: { flexDirection: 'row', paddingLeft: 6, paddingRight: 1, paddingTop: 4 },
  footerBare: { paddingTop: 3 },
  caption: { flex: 1, lineHeight: 19 },
  adText: { flex: 1, gap: 1, paddingTop: 2 },
  advertiser: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  logo: { width: 32, height: 32, borderRadius: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});

/** The grid's pins, each where the layout put it. */
export function Masonry({ placed, height, onOpen }: { placed: Placed[]; height: number; onOpen: (pin: Pin) => void }) {
  return (
    <View style={{ height: height + MARGIN }}>
      {placed.map((p) => (
        <PinCard key={p.pin.id} placed={p} onOpen={onOpen} />
      ))}
    </View>
  );
}
