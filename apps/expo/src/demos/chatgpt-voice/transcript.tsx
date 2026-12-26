import { useState, type RefObject } from 'react';
import { StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import type { Turn } from './data';
import { gv, metrics } from './theme';

type Props = {
  turns: Turn[];
  /** 0 hidden, 1 readable. */
  shown: SharedValue<number>;
  interactive: boolean;
  scroller: RefObject<ScrollViewInstance | null>;
  height: number;
  paddingBottom: number;
};

const ACTIONS: Pick<IconProps, 'sf' | 'ion'>[] = [
  { sf: 'square.on.square', ion: 'copy-outline' },
  { sf: 'speaker.wave.2', ion: 'volume-medium-outline' },
  { sf: 'hand.thumbsup', ion: 'thumbs-up-outline' },
  { sf: 'hand.thumbsdown', ion: 'thumbs-down-outline' },
  { sf: 'square.and.arrow.up', ion: 'share-outline' },
  { sf: 'ellipsis', ion: 'ellipsis-horizontal' },
];

/**
 * What has been said so far. The last exchange is always given a screenful of
 * its own, so its question starts at the top with room for the orb below.
 */
export function Transcript({ turns, shown, interactive, scroller, height, paddingBottom }: Props) {
  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * -30 }],
  }));
  return (
    <Animated.View
      style={[styles.root, style]}
      pointerEvents={interactive ? 'auto' : 'none'}
      accessibilityElementsHidden={!interactive}
      importantForAccessibility={interactive ? 'auto' : 'no-hide-descendants'}>
      <Animated.ScrollView
        ref={scroller}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        scrollIndicatorInsets={{ bottom: paddingBottom }}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: false })}>
        {turns.map((t, i) => (
          <View key={t.id} style={[styles.turn, i === turns.length - 1 && { minHeight: height, paddingBottom }]}>
            <View style={styles.bubble}>
              <Text style={styles.body}>{t.ask}</Text>
            </View>
            {t.reply ? (
              <Animated.View entering={i > 5 ? FadeIn.duration(350) : undefined}>
                <Text style={[styles.body, styles.reply]}>{t.reply}</Text>
                <View style={styles.actions}>
                  {ACTIONS.map((a) => (
                    <Action key={a.sf} {...a} />
                  ))}
                </View>
              </Animated.View>
            ) : null}
          </View>
        ))}
      </Animated.ScrollView>
    </Animated.View>
  );
}

function Action({ sf, ion }: Pick<IconProps, 'sf' | 'ion'>) {
  const [on, setOn] = useState(false);
  const thumb = sf === 'hand.thumbsup' || sf === 'hand.thumbsdown';
  return (
    <Pressable onPress={() => thumb && setOn(!on)} hitSlop={6} accessibilityRole="button" style={[styles.action, on && styles.actionOn]}>
      <Icon sf={on ? (`${sf}.fill` as IconProps['sf']) : sf} ion={ion} size={17} color={gv.icon} weight="medium" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  turn: { paddingHorizontal: metrics.side, paddingTop: 24 },
  bubble: {
    alignSelf: 'flex-end',
    maxWidth: '76%',
    minHeight: 45,
    justifyContent: 'center',
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 22.5,
    borderCurve: 'continuous',
    backgroundColor: gv.fill,
  },
  body: { color: gv.text, fontSize: 17, lineHeight: 26, letterSpacing: -0.25 },
  reply: { marginTop: 25 },
  actions: { flexDirection: 'row', gap: 4.5, marginTop: 11, marginLeft: -5 },
  action: { width: 27, height: 27, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  actionOn: { backgroundColor: gv.fill },
});
