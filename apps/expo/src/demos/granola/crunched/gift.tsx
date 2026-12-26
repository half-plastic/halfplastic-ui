import { Image } from 'expo-image';
import { ActionSheetIOS, Alert, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { withTap } from '@/utils/haptics';
import { Lines } from './bits';
import { GIFT_SHOWN } from './book';
import { GIFT } from './data';
import type { Fit } from './fit';
import { colors, fonts, settle } from './theme';

function more(onClose: () => void) {
  const about = withTap(() => Alert.alert('How this is made', 'Counted from the notes of your own meetings in 2026. Nothing leaves your account unless you share it.'));
  const later = withTap(onClose);
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions({ options: ['How this is made', 'Not now', 'Cancel'], cancelButtonIndex: 2 }, (i) => (i === 0 ? about() : i === 1 ? later() : undefined));
  } else {
    Alert.alert('Crunched', undefined, [{ text: 'How this is made', onPress: about }, { text: 'Not now', onPress: later }, { text: 'Cancel', style: 'cancel' }]);
  }
}

/** The white card on the sheet of letters. */
export function GiftCard({ fit, clock, onGo, onClose }: { fit: Fit; clock: SharedValue<number>; onGo: () => void; onClose: () => void }) {
  const { k, y } = fit;
  const style = useAnimatedStyle(() => {
    const p = settle(clock.get(), GIFT_SHOWN, 88);
    return { opacity: p, transform: [{ translateY: 14 * (1 - p) }] };
  });
  return (
    <Animated.View style={[styles.card, { left: 15.5 * k, top: y(452.5) - 169.5 * k, width: 371 * k, height: 339 * k, borderRadius: 28 * k }, style]}>
      <Image source={require('@/assets/granola-crunched/present.webp')} style={{ position: 'absolute', left: 155.5 * k, top: 25.5 * k, width: 60 * k, height: 60 * k }} contentFit="contain" accessible={false} />
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 0, right: 0, top: 104.5 * k, textAlign: 'center', fontFamily: fonts.serif, fontSize: 29.6 * k, lineHeight: 38 * k, letterSpacing: -0.15 * k, color: colors.ink }}>
        {GIFT.title}
      </Text>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 158.5 * k }}>
        <Lines lines={GIFT.lines} style={{ textAlign: 'center', fontFamily: fonts.sans, fontSize: 15.6 * k, lineHeight: 19.7 * k, letterSpacing: 0.15 * k, color: colors.ink }} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="More" hitSlop={10} onPress={() => more(onClose)} style={({ pressed }) => [{ position: 'absolute', left: 12 * k, top: 274 * k, width: 46 * k, height: 36 * k, alignItems: 'center', justifyContent: 'center' }, pressed && styles.pressed]}>
        <Icon sf="ellipsis" ion="ellipsis-horizontal" size={29 * k} weight="regular" color="#2B2B2A" />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Let’s go" onPress={onGo} style={({ pressed }) => [styles.go, { left: 133.5 * k, top: 270 * k, width: 104 * k, height: 45 * k, borderRadius: 23 * k }, pressed && styles.pressed]}>
        <Text allowFontScaling={false} style={{ fontFamily: fonts.sans, fontSize: 15 * k, letterSpacing: -0.1, color: '#F7F6F2' }}>
          {GIFT.button}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', backgroundColor: '#FFFFFF' },
  go: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink, boxShadow: '0 2px 5px rgba(0,0,0,0.2)' },
  pressed: { opacity: 0.72 },
});
