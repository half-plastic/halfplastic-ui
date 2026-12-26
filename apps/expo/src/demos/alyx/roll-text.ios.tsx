import { Host, Text } from '@expo/ui/swift-ui';
import {
  animation,
  Animation,
  blur,
  contentTransition,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  opacity,
} from '@expo/ui/swift-ui/modifiers';

import type { RollTextProps } from './roll-text.types';

/** SwiftUI wants a number to watch for changes. */
function hash(text: string) {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return h;
}

/**
 * Text whose characters roll over to their new values one after another,
 * blurring as they go. That is SwiftUI's `numericText` transition and it
 * works on words as well as figures, so the button labels use it too.
 */
export function RollText({ children, width, height, size, color, weight = 'semibold', align = 'center', hidden = false, style }: RollTextProps) {
  return (
    <Host style={[{ width, height }, style]} pointerEvents="none" ignoreSafeArea="all">
      <Text
        modifiers={[
          font({ size, weight }),
          foregroundStyle(color),
          lineLimit(1),
          fixedSize(),
          contentTransition('numericText'),
          animation(Animation.smooth({ duration: 0.5 }), hash(children)),
          frame({ width, height, alignment: align }),
          blur(hidden ? 7 : 0),
          opacity(hidden ? 0 : 1),
          animation(Animation.easeOut({ duration: 0.28 }), hidden),
        ]}>
        {children}
      </Text>
    </Host>
  );
}
