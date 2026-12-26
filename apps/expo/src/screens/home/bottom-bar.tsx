import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';

import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { colors, fonts } from '@/theme';
import { BAR_HEIGHT, MAX_FONT_SCALE, SIDE } from './layout';

/** Clear glass goes pale over the off-white stages and takes the white icons with it. */
const GLASS = 'rgba(58,58,58,0.7)';
const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

type BottomBarProps = {
  bottom: number;
  /** One large card to a row rather than two small ones. */
  large: boolean;
  onToggleLayout: () => void;
  /** Whether the list is far enough down to offer the way back up. */
  far: boolean;
  onScrollTop: () => void;
};

/** Floating over the list: how it is laid out, the search, and the way back up. */
export function BottomBar({ bottom, large, onToggleLayout, far, onScrollTop }: BottomBarProps) {
  return (
    <View pointerEvents="box-none" style={[styles.bar, { bottom }]}>
      <PressableScale
        onPress={onToggleLayout}
        accessibilityRole="button"
        accessibilityLabel={large ? 'Show two to a row' : 'Show one to a row'}>
        <GlassSurface tintColor={GLASS} style={styles.round} interactive>
          <Icon
            sf={large ? 'square.grid.2x2' : 'rectangle.grid.1x2'}
            ion={large ? 'grid-outline' : 'square-outline'}
            size={22}
            color={colors.text}
            weight="medium"
          />
        </GlassSurface>
      </PressableScale>

      <PressableScale onPress={() => router.push('/search')} accessibilityRole="button" accessibilityLabel="Search">
        <GlassSurface tintColor={GLASS} style={styles.search} interactive>
          <Icon sf="magnifyingglass" ion="search" size={20} color={colors.text} weight="semibold" />
          <Text style={styles.searchLabel} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            Search
          </Text>
        </GlassSurface>
      </PressableScale>

      <Animated.View
        pointerEvents={far ? 'auto' : 'none'}
        accessibilityElementsHidden={!far}
        importantForAccessibility={far ? 'auto' : 'no-hide-descendants'}
        style={{
          opacity: far ? 1 : 0,
          transform: [{ scale: far ? 1 : 0.9 }],
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: 200,
          transitionTimingFunction: EASE_OUT,
        }}>
        <PressableScale onPress={onScrollTop} accessibilityRole="button" accessibilityLabel="Scroll to top">
          <GlassSurface tintColor={GLASS} style={styles.round} interactive>
            <Icon sf="arrow.up" ion="arrow-up" size={22} color={colors.text} weight="semibold" />
          </GlassSurface>
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  round: {
    width: BAR_HEIGHT,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
  },
  search: {
    flexDirection: 'row',
    gap: 8,
    width: 168,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
  },
  searchLabel: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 17,
  },
});
