import { Image, type ImageSource } from 'expo-image';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { pn } from './theme';

const SIZE = 60;
/** Search grows to this around the open pin's picture. */
const WIDE = 118;

export type Tab = 'home' | 'saved';

type Props = {
  tab: Tab;
  onTab: (tab: Tab) => void;
  /** A pin is open. */
  covered: SharedValue<boolean>;
  /** That pin's picture. */
  picture: ImageSource | number | null;
};

/**
 * Home, Search and Saved, floating. As a pin opens, Search takes on its
 * picture and starts to widen while the row slides off; on the way back the
 * row returns with Search still wide, closing up as it lands.
 */
export function BottomBar({ tab, onTab, covered, picture }: Props) {
  const insets = useSafeAreaInsets();
  const away = useSharedValue(0);
  const wide = useSharedValue(0);
  const swapped = useSharedValue(0);

  useAnimatedReaction(
    () => covered.get(),
    (now, before) => {
      if (before === null || now === before) return;
      if (now) {
        swapped.set(withTiming(1, { duration: 60 }));
        wide.set(withDelay(60, withTiming(1, { duration: 320 })));
        away.set(withDelay(110, withTiming(1, { duration: 190 })));
      } else {
        swapped.set(0);
        wide.set(withSpring(0, { duration: 460, dampingRatio: 0.9 }));
        away.set(withSpring(0, { duration: 260, dampingRatio: 1 }));
      }
    },
  );

  const drop = insets.bottom + SIZE + 12;
  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateY: away.get() * drop }] }));
  const searchStyle = useAnimatedStyle(() => ({ width: interpolate(wide.get(), [0, 1], [SIZE, WIDE]) }));
  const faceStyle = useAnimatedStyle(() => ({ opacity: 1 - swapped.get() }));
  const pictureStyle = useAnimatedStyle(() => ({ opacity: swapped.get() }));

  return (
    <Animated.View pointerEvents="box-none" style={[styles.row, { bottom: Math.max(insets.bottom - 1, 14) }, rowStyle]}>
      <BarButton label="Home" sf="house.fill" ion="home" on={tab === 'home'} onPress={() => onTab('home')} />
      <Pressable accessibilityRole="button" accessibilityLabel="Search">
        <Animated.View style={[styles.button, styles.search, searchStyle]}>
          <Animated.View style={[styles.face, faceStyle]}>
            <Icon sf="magnifyingglass" ion="search" size={24} color={pn.text} weight="regular" />
            <T size={11.5} weight="medium">
              Search
            </T>
          </Animated.View>
          <Animated.View style={[styles.picture, pictureStyle]}>
            {picture !== null && <Image source={picture} style={StyleSheet.absoluteFill} contentFit="cover" />}
          </Animated.View>
        </Animated.View>
      </Pressable>
      <BarButton
        label="Saved"
        sf={tab === 'saved' ? 'person.fill' : 'person'}
        ion={tab === 'saved' ? 'person' : 'person-outline'}
        on={tab === 'saved'}
        onPress={() => onTab('saved')}
      />
    </Animated.View>
  );
}

function BarButton({ label, on, onPress, ...icon }: Pick<IconProps, 'sf' | 'ion'> & { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, styles.face]}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}>
      <Icon {...icon} size={24} color={pn.text} weight="regular" />
      <T size={11.5} weight="medium">
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 8 },
  button: { height: SIZE, borderRadius: 18, borderCurve: 'continuous', backgroundColor: pn.bar },
  face: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', gap: 4 },
  search: { overflow: 'hidden' },
  picture: { position: 'absolute', left: 6, top: 6, width: 48, height: 48, borderRadius: 13, borderCurve: 'continuous', overflow: 'hidden' },
});
