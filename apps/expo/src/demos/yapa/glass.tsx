import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, use, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

/** The package's class typings predate React 19's; same component, usable types. */
const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

/** True once the demo's own push has finished: a blur laid out before that can stick at full strength (SDK 59). */
const Settled = createContext(false);
export const useSettled = () => use(Settled);

export function SettledProvider({ children }: { children: ReactNode }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(id);
  }, []);
  return <Settled value={settled}>{children}</Settled>;
}

type GlassProps = {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  interactive?: boolean;
};

/** Light liquid glass, or a milky fill where the system has none. */
export function Glass({ style, children, interactive = false }: GlassProps) {
  if (!HAS_GLASS) return <View style={[styles.glass, styles.flat, style]}>{children}</View>;
  return (
    <GlassView glassEffectStyle="regular" colorScheme="light" isInteractive={interactive} style={[styles.glass, style]}>
      {children}
    </GlassView>
  );
}

/** What slides under the bar goes out of focus and dissolves into the page's own background. */
export function Veil({ height, strength, blur, children }: { height: number; strength: number; blur: number; children: ReactNode }) {
  const settled = useSettled();
  return (
    <View pointerEvents="none" style={[styles.veil, { height }]}>
      {settled ? (
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={<LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />}>
          <BlurView intensity={blur} tint="light" style={StyleSheet.absoluteFill} />
        </MaskedView>
      ) : null}
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <LinearGradient
            colors={[`rgba(0,0,0,${strength})`, `rgba(0,0,0,${strength * 0.8})`, `rgba(0,0,0,${strength * 0.42})`, 'transparent']}
            locations={[0, 0.36, 0.72, 1]}
            style={StyleSheet.absoluteFill}
          />
        }>
        {children}
      </MaskedView>
    </View>
  );
}

const styles = StyleSheet.create({
  glass: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: { backgroundColor: 'rgba(250,249,253,0.88)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.9)' },
  veil: { position: 'absolute', left: 0, right: 0, top: 0 },
});
