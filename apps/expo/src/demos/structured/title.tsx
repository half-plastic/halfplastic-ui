import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { T } from './bits';
import { Glass } from './glass';
import { st } from './theme';
import { AVATAR, AVATAR_ROOM, TITLE_HEIGHT, type AvatarProps, type RollProps, type TitleProps } from './title.types';

/** Without SwiftUI the old date rises out and the new one comes up from below. */
export function Title({ text, year, width }: TitleProps) {
  return (
    <View style={{ width, height: TITLE_HEIGHT, justifyContent: 'center' }}>
      <Animated.View key={text + year} entering={FadeInDown.duration(260)} exiting={FadeOutUp.duration(200)} style={{ position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 6.4 }}>
        <T size={28} weight="bold">
          {text}
        </T>
        <T size={28} weight="bold" color={st.accent}>
          {year}
        </T>
        <Icon sf="chevron.compact.right" ion="chevron-forward" size={20} color={st.accent} weight="bold" />
      </Animated.View>
    </View>
  );
}

export function Roll({ text, size, color, width, height }: RollProps) {
  return (
    <T size={size} color={color} numberOfLines={1} style={{ width, height }}>
      {text}
    </T>
  );
}

export function Avatar({ hidden }: AvatarProps) {
  return (
    <Animated.View style={{ padding: AVATAR_ROOM, opacity: hidden ? 0 : 1, transitionProperty: 'opacity', transitionDuration: 300 }}>
      <Glass style={{ width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, alignItems: 'center', justifyContent: 'center' }}>
        <Icon sf="person.3.fill" ion="people" size={22} color="#000000" />
      </Glass>
    </Animated.View>
  );
}
