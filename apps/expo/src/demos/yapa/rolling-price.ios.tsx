import { Host, HStack, Text } from '@expo/ui/swift-ui';
import { animation, Animation, background, contentTransition, fixedSize, font, foregroundStyle, frame, lineLimit, padding, shapes } from '@expo/ui/swift-ui/modifiers';

import type { RollingPriceProps } from './rolling-price.types';
import { colors } from './theme';

function hash(text: string) {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return h;
}

/**
 * The price and its badge. They share one SwiftUI row, so while the digits
 * roll (`numericText`) the badge slides along to wherever the price now ends,
 * and turns green or red on the way.
 */
export function RollingPrice({ price, change, up, width }: RollingPriceProps) {
  const roll = animation(Animation.smooth({ duration: 0.42 }), hash(price + change));
  const tone = up ? colors.up : colors.down;
  return (
    <Host style={{ width, height: 30 }} pointerEvents="none" ignoreSafeArea="all" colorScheme="light">
      <HStack spacing={9.5} modifiers={[roll, frame({ width, height: 30, alignment: 'leading' })]}>
        <Text modifiers={[font({ size: 20.4, weight: 'bold' }), foregroundStyle(colors.ink), lineLimit(1), fixedSize(), contentTransition('numericText'), roll]}>{price}</Text>
        <Text
          modifiers={[
            font({ size: 12.5, weight: 'semibold' }),
            foregroundStyle(tone),
            lineLimit(1),
            fixedSize(),
            contentTransition('numericText'),
            padding({ horizontal: 8, vertical: 3 }),
            background(up ? '#40D86A38' : '#DC1F523A', shapes.capsule()),
            roll,
          ]}>
          {change}
        </Text>
      </HStack>
    </Host>
  );
}
