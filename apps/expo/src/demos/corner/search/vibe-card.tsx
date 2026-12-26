import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { cf, co } from '../theme';
import { IDEAS } from './data';
import { CARD, VIBE_HEIGHT } from './layout';
import type { Shared } from './use-stage';

type Props = { shown: Shared; active: boolean; dragged: { get: () => boolean }; onPick: (words: string) => void };

/** A piece of sky with a few things to ask for. */
export function VibeCard({ shown, active, dragged, onPick }: Props) {
  const style = useAnimatedStyle(() => ({ opacity: shown.get() }));
  return (
    <Animated.View style={[styles.card, style]} pointerEvents={active ? 'auto' : 'none'} accessibilityElementsHidden={!active}>
      <Image source={require('@/assets/corner/search/sky.webp')} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="bottom" transition={0} />
      <Text style={styles.title} allowFontScaling={false} accessibilityRole="header">
        vibe search
      </Text>
      <Text style={styles.sub} allowFontScaling={false}>
        ai powered search
      </Text>
      <View style={styles.ideas}>
        {IDEAS.map((idea) => (
          <Pressable
            key={idea}
            accessibilityRole="button"
            accessibilityLabel={idea}
            onPress={() => {
              if (!dragged.get()) onPick(idea);
            }}
            style={({ pressed }) => [styles.idea, pressed && styles.pressed]}>
            <Text style={styles.words} allowFontScaling={false}>
              {idea}
            </Text>
            <Icon sf="arrow.up.right" ion="arrow-up" size={16} color={co.paper} weight="semibold" />
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: CARD.side,
    right: CARD.side,
    top: CARD.head,
    height: VIBE_HEIGHT,
    borderRadius: CARD.radius,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#4688DA',
  },
  title: { position: 'absolute', left: 24, top: 23, fontFamily: cf.wide, fontSize: 21.5, lineHeight: 28, letterSpacing: -0.55, color: co.paper },
  sub: { position: 'absolute', left: 24, top: 61, fontFamily: cf.text, fontSize: 15, lineHeight: 20, color: co.paper },
  ideas: { position: 'absolute', left: 18, top: 95, gap: 12.5, alignItems: 'flex-start' },
  idea: { height: 46, borderRadius: 23, paddingLeft: 14, paddingRight: 18, gap: 26, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.13)' },
  pressed: { backgroundColor: 'rgba(255,255,255,0.26)' },
  words: { fontFamily: cf.text, fontSize: 15, color: co.paper },
});
