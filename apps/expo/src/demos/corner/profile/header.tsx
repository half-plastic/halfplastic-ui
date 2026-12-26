import { ActionSheetIOS, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { withTap } from '@/utils/haptics';

import { IconButton } from '../bits';
import { cf, co } from '../theme';
import { PERSON } from './data';
import { NUDGE, PAGE } from './layout';
import { lift, wide } from './type';

type Props = {
  top: number;
  /** 0 on the profile, 1 on the photos. */
  open: SharedValue<number>;
  /** 1 once the name beside the portrait has gone under the title row. */
  named: SharedValue<number>;
  following: boolean;
  onFollow: (on: boolean) => void;
  onBack: () => void;
  covered: boolean;
};

/** The profile's title row. The name fades in here as the one on the page goes out of sight. */
export function Header({ top, open, named, following, onFollow, onBack, covered }: Props) {
  const row = useAnimatedStyle(() => ({ opacity: 1 - open.get(), transform: [{ translateX: -NUDGE * open.get() }] }));
  const name = useAnimatedStyle(() => ({ opacity: named.get() }));

  const follow = () => {
    if (!following) return onFollow(true);
    if (process.env.EXPO_OS !== 'ios') return onFollow(false);
    ActionSheetIOS.showActionSheetWithOptions(
      { options: [`Unfollow @${PERSON.name}`, 'Keep following'], destructiveButtonIndex: 0, cancelButtonIndex: 1 },
      withTap((i: number) => {
        if (i === 0) onFollow(false);
      }),
    );
  };

  return (
    <Animated.View style={[styles.row, { top }, row]} pointerEvents={covered ? 'none' : 'box-none'} accessibilityElementsHidden={covered}>
      <IconButton sf="chevron.left" ion="chevron-back" icon={23} label="Back" weight="medium" onPress={onBack} style={styles.back} />
      <Animated.Text style={[styles.name, name]} allowFontScaling={false}>
        {PERSON.name}
      </Animated.Text>
      <View style={styles.right}>
        <Pressable
          onPress={follow}
          accessibilityRole="button"
          accessibilityLabel={following ? 'Following' : 'Follow'}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 4 }}
          style={({ pressed }) => [styles.button, styles.follow, lift.low, !following && styles.dark, pressed && styles.pressed]}>
          <Text style={[styles.label, !following && { color: co.paper }]} allowFontScaling={false}>
            {following ? 'following' : 'follow'}
          </Text>
          <Icon sf={following ? 'chevron.down' : 'plus'} ion={following ? 'chevron-down' : 'add'} size={11} color={following ? co.ink : co.paper} weight="medium" />
        </Pressable>
        <Pressable
          onPress={() => {
            Share.share({ message: `${PERSON.name}'s places on corner` }).catch(() => {});
          }}
          accessibilityRole="button"
          accessibilityLabel="Share"
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 10 }}
          style={({ pressed }) => [styles.button, styles.share, lift.low, pressed && styles.pressed]}>
          <Icon sf="square.and.arrow.up" ion="share-outline" size={18.5} color={co.ink} weight="medium" />
        </Pressable>
      </View>
    </Animated.View>
  );
}

/** The photos page has a row of its own, which comes in as the other leaves. */
export function PhotosHeader({ top, open, onBack, shown }: { top: number; open: SharedValue<number>; onBack: () => void; shown: boolean }) {
  const row = useAnimatedStyle(() => ({ opacity: open.get(), transform: [{ translateX: NUDGE * (1 - open.get()) }] }));
  return (
    <Animated.View style={[styles.row, { top }, row]} pointerEvents={shown ? 'box-none' : 'none'} accessibilityElementsHidden={!shown}>
      <IconButton sf="chevron.left" ion="chevron-back" icon={23} label="Back to the profile" weight="medium" onPress={onBack} style={styles.back} />
      <Text style={styles.title} allowFontScaling={false} accessibilityRole="header">
        {PERSON.name}’s photos
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, height: PAGE.head },
  back: { position: 'absolute', left: -1, top: 0 },
  name: { position: 'absolute', left: 51, top: 3.5, lineHeight: 36, ...wide(27.8) },
  title: { position: 'absolute', left: 60, right: 60, top: 7, lineHeight: 30, textAlign: 'center', ...wide(20.9) },
  right: { position: 'absolute', right: 16, top: 5.5, flexDirection: 'row', gap: 9 },
  button: { height: 32.5, borderRadius: 9, borderCurve: 'continuous', backgroundColor: '#FDFCFE', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  follow: { width: 106, gap: 11 },
  dark: { backgroundColor: co.ink },
  share: { width: 32 },
  label: { fontFamily: cf.text, fontSize: 14.6, letterSpacing: -0.4, color: '#2A282C' },
  pressed: { opacity: 0.6 },
});
