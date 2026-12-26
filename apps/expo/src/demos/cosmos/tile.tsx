import { Image } from 'expo-image';
import { memo, useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Several } from './bits';
import type { Item } from './data';
import { useHost } from './stage';
import { co, RADIUS } from './theme';

type Props = { item: Item; width: number; height: number; style?: StyleProp<ViewStyle>; children?: ReactNode };

/** A picture that grows into its page. While it is away, its own place is empty. */
export const Tile = memo(function Tile({ item, width, height, style, children }: Props) {
  const { open, hidden } = useHost();
  const picture = useRef<ComponentRef<typeof View>>(null);
  const { id } = item;
  const pictureStyle = useAnimatedStyle(() => ({ opacity: hidden.get() === id ? 0 : 1 }));

  const press = () => picture.current?.measureInWindow((x, y, w, h) => open(item, { x, y, width: w, height: h }));

  return (
    <Pressable onPress={press} style={[{ width }, style]} accessibilityRole="button" accessibilityLabel={item.title}>
      <View ref={picture} collapsable={false} style={{ width, height }}>
        <Animated.View style={[styles.picture, pictureStyle]}>
          <Image source={item.pictures[0]} style={StyleSheet.absoluteFill} contentFit="cover" />
          {item.pictures.length > 1 && <Several />}
        </Animated.View>
      </View>
      {children}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  picture: { flex: 1, borderRadius: RADIUS, overflow: 'hidden', backgroundColor: co.hold },
});
