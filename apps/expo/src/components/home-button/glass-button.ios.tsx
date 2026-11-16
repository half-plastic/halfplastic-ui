import { Host, RNHostView, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityLabel,
  frame,
  glassEffect,
  onTapGesture,
} from '@expo/ui/swift-ui/modifiers';
import { isLiquidGlassAvailable } from 'expo-glass-effect';

import { HOME_GLASS_TINT, HOME_ICON_RATIO } from './constants';
import { FlatHomeButton } from './flat-button';
import { GlassRim } from './glass-rim';
import { HomeIcon } from './home-icon';

const HAS_GLASS = isLiquidGlassAvailable();

type Props = { size: number; onPress: () => void };

/**
 * Real SwiftUI liquid glass: `.glassEffect(.clear.tint(chelsea).interactive(), in: .circle)`,
 * with a lit hairline rim on top. The lensing and the squish-and-glow on touch
 * are the system's; the icon and rim live inside the glass (via RNHostView) so
 * they move with it.
 */
export function GlassHomeButton({ size, onPress }: Props) {
  if (!HAS_GLASS) return <FlatHomeButton size={size} onPress={onPress} />;

  return (
    <Host style={{ width: size, height: size }}>
      <ZStack
        modifiers={[
          frame({ width: size, height: size }),
          glassEffect({
            glass: { variant: 'clear', interactive: true, tint: HOME_GLASS_TINT },
            shape: 'circle',
          }),
          onTapGesture(onPress),
          accessibilityLabel('Back to all animations'),
          accessibilityAddTraits(['isButton']),
        ]}>
        <RNHostView matchContents>
          <HomeIcon size={size * HOME_ICON_RATIO} />
        </RNHostView>
        <RNHostView matchContents>
          <GlassRim size={size} strength={1} />
        </RNHostView>
      </ZStack>
    </Host>
  );
}
