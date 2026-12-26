import { Host, HStack, Image, Text, ZStack } from '@expo/ui/swift-ui';
import {
  animation,
  Animation,
  blur,
  contentTransition,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  kerning,
  lineLimit,
  opacity,
  padding,
  scaleEffect,
} from '@expo/ui/swift-ui/modifiers';

import { HAS_GLASS } from './glass';
import { st } from './theme';
import { AVATAR, AVATAR_ROOM, TITLE_HEIGHT, type AvatarProps, type RollProps, type TitleProps } from './title.types';

/** SwiftUI wants a number to watch for changes. */
function hash(text: string) {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return h;
}

const ROLL = Animation.smooth({ duration: 0.5 });

/**
 * The date, whose letters blur and roll over one after another while the year
 * makes room. That is SwiftUI's own `numericText`, as in the app, and it runs on
 * its own clock: the drag only decides when.
 */
export function Title({ text, year, width }: TitleProps) {
  return (
    <Host style={{ width, height: TITLE_HEIGHT }} pointerEvents="none" ignoreSafeArea="all" colorScheme="light">
      <HStack spacing={4} modifiers={[frame({ width, height: TITLE_HEIGHT, alignment: 'leading' }), animation(ROLL, hash(text + year))]}>
        <Text modifiers={[font({ size: 28, weight: 'bold' }), foregroundStyle(st.text), lineLimit(1), fixedSize(), contentTransition('numericText', { countsDown: true })]}>{text}</Text>
        <Text modifiers={[font({ size: 28, weight: 'bold' }), foregroundStyle(st.accent), lineLimit(1), fixedSize(), contentTransition('numericText', { countsDown: true })]}>{year}</Text>
        <Image systemName="chevron.compact.right" modifiers={[font({ size: 22, weight: 'bold' }), foregroundStyle(st.accent), padding({ leading: 1.4 })]} />
      </HStack>
    </Host>
  );
}

/** One small line that rolls to its new value. */
export function Roll({ text, size, color, width, height }: RollProps) {
  return (
    <Host style={{ width, height }} pointerEvents="none" ignoreSafeArea="all" colorScheme="light">
      <Text
        modifiers={[
          font({ size }),
          kerning(0.1),
          foregroundStyle(color),
          lineLimit(1),
          fixedSize(),
          contentTransition('numericText', { countsDown: true }),
          animation(Animation.smooth({ duration: 0.4 }), hash(text)),
          frame({ width, height, alignment: 'leading' }),
        ]}>
        {text}
      </Text>
    </Host>
  );
}

/** Who else is on this day. Goes out of focus as the week comes. */
export function Avatar({ hidden }: AvatarProps) {
  const size = AVATAR + AVATAR_ROOM * 2;
  return (
    <Host style={{ width: size, height: size }} pointerEvents="none" ignoreSafeArea="all" colorScheme="light">
      <ZStack
        modifiers={[
          frame({ width: AVATAR, height: AVATAR }),
          ...(HAS_GLASS ? [glassEffect({ glass: { variant: 'regular' }, shape: 'circle' })] : []),
          blur(hidden ? 9 : 0),
          scaleEffect(hidden ? 1.08 : 1),
          opacity(hidden ? 0 : 1),
          animation(Animation.smooth({ duration: 0.45 }), hidden),
          frame({ width: size, height: size }),
        ]}>
        <Image systemName="person.3.fill" modifiers={[font({ size: 15.5, weight: 'medium' }), foregroundStyle('#7D7C81')]} />
        <Image systemName="person.fill" modifiers={[font({ size: 23, weight: 'semibold' }), foregroundStyle('#000000')]} />
      </ZStack>
    </Host>
  );
}
