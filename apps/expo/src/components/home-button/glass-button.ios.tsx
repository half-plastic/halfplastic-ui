import { Button, Host, Image, Menu, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  contentShape,
  frame,
  glassEffect,
  menuOrder,
  shadow,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { isLiquidGlassAvailable } from 'expo-glass-effect';

import { withTap } from '@/utils/haptics';
import { HOME_GLASS_TINT } from './constants';
import { FlatHomeButton } from './flat-button';
import type { HomeButtonProps } from './types';

const HAS_GLASS = isLiquidGlassAvailable();

/**
 * Real SwiftUI liquid glass: `.glassEffect(.clear.tint(sky).interactive(), in: .circle)`.
 * The rim light, the lensing of whatever is underneath, and the squish-and-glow
 * on touch are all the system's. Clear glass with a strong sky tint reads as a
 * vivid blue over the dark demos and turns pale and glossy over light ones.
 *
 * It is the label of a system menu with a primary action: a tap goes home, and
 * holding it lets the options grow out of the glass.
 */
export function GlassHomeButton({ size, onPress, options }: HomeButtonProps) {
  if (!HAS_GLASS) return <FlatHomeButton size={size} onPress={onPress} options={options} />;

  return (
    <Host style={{ width: size, height: size }}>
      <Menu
        onPrimaryAction={withTap(onPress)}
        modifiers={[menuOrder('fixed'), accessibilityLabel('Back to all animations')]}
        label={
          <ZStack
            modifiers={[
              frame({ width: size, height: size }),
              contentShape(shapes.circle()),
              glassEffect({
                glass: { variant: 'clear', interactive: true, tint: HOME_GLASS_TINT },
                shape: 'circle',
              }),
            ]}>
            <Image
              systemName="house.fill"
              size={size * 0.38}
              color="#FFFFFF"
              modifiers={[shadow({ radius: 6, color: 'rgba(255,255,255,0.85)' })]}
            />
          </ZStack>
        }>
        {options.map((option) => (
          <Button key={option.label} label={option.label} systemImage={option.sf} onPress={withTap(option.onPress)} />
        ))}
      </Menu>
    </Host>
  );
}
