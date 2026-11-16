import Ionicons from '@expo/vector-icons/Ionicons';
import { SymbolView, type SFSymbol, type SymbolWeight } from 'expo-symbols';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type IconProps = {
  /** SF Symbol, used on iOS. */
  sf: SFSymbol;
  /** Ionicons fallback, used on Android and web. */
  ion: IoniconName;
  size?: number;
  color: ColorValue;
  weight?: SymbolWeight;
};

/** SF Symbols on iOS, Ionicons everywhere else. */
export function Icon({ sf, ion, size = 22, color, weight = 'regular' }: IconProps) {
  if (process.env.EXPO_OS === 'ios') {
    return (
      <SymbolView
        name={sf}
        size={size}
        tintColor={color}
        weight={weight}
        resizeMode="scaleAspectFit"
        style={{ width: size, height: size }}
      />
    );
  }
  return <Ionicons name={ion} size={size} color={color as string} />;
}
