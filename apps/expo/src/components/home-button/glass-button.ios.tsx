import { Host, Image, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityLabel,
  frame,
  glassEffect,
  onTapGesture,
  shadow,
} from '@expo/ui/swift-ui/modifiers';
import { isLiquidGlassAvailable } from 'expo-glass-effect';

import { HOME_GLASS_TINT } from './constants';
import { FlatHomeButton } from './flat-button';

const HAS_GLASS = isLiquidGlassAvailable();

type Props = { size: number; onPress: () => void };

/**
 * Real SwiftUI liquid glass: `.glassEffect(.clear.tint(sky).interactive(), in: .circle)`.
 * The rim light, the lensing of whatever is underneath, and the squish-and-glow
 * on touch are all the system's. Clear glass with a strong sky tint reads as a
 * vivid blue over the dark demos and turns pale and glossy over light ones.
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
        <Image
          systemName="house.fill"
          size={size * 0.38}
          color="#FFFFFF"
          modifiers={[shadow({ radius: 6, color: 'rgba(255,255,255,0.85)' })]}
        />
      </ZStack>
    </Host>
  );
}
