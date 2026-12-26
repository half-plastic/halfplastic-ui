import { Image } from 'expo-image';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from './bits';
import type { Pin } from './data';
import { pn } from './theme';

const ToastContext = createContext<(pin: Pin) => void>(() => {});
export const useToast = () => use(ToastContext);

const SHOWN_MS = 1800;

/** "Saved", with the pin's picture, above everything. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ pin: Pin; id: number } | null>(null);
  const show = useCallback((pin: Pin) => setToast({ pin, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), SHOWN_MS);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <View pointerEvents="none" style={[styles.place, { bottom: insets.bottom + 72 }]}>
        {toast && (
          <Animated.View
            key={toast.id}
            entering={FadeInDown.springify().duration(380).dampingRatio(0.85)}
            exiting={FadeOutDown.duration(180)}
            style={styles.toast}
            accessibilityLiveRegion="polite">
            <Image source={toast.pin.image} style={styles.picture} contentFit="cover" />
            <T size={15} weight="medium" color="#111111">
              Saved to your pins
            </T>
          </Animated.View>
        )}
      </View>
    </ToastContext>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    paddingRight: 18,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: pn.text,
  },
  picture: { width: 40, height: 40, borderRadius: 11 },
});
