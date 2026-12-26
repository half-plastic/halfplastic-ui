import { createContext, use, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { bk } from './theme';

type Cart = {
  count: (id: string) => number;
  add: (id: string) => void;
  remove: (id: string) => void;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<string, number>>({});
  const cart: Cart = {
    count: (id) => items[id] ?? 0,
    add: (id) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setItems((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }));
    },
    remove: (id) => {
      Haptics.selectionAsync();
      setItems((s) => ({ ...s, [id]: Math.max(0, (s[id] ?? 0) - 1) }));
    },
  };
  return <CartContext value={cart}>{children}</CartContext>;
}

export function useCart() {
  const cart = use(CartContext);
  if (!cart) throw new Error('useCart outside CartProvider');
  return cart;
}

/** Outlined ADD that turns into a filled − n + stepper. */
export function AddButton({ id, options, width = 64 }: { id: string; options?: number; width?: number }) {
  const cart = useCart();
  const n = cart.count(id);
  if (n > 0) {
    return (
      <View style={[styles.add, styles.stepper, { width }]}>
        <Pressable hitSlop={6} onPress={() => cart.remove(id)} style={styles.stepHit} accessibilityLabel="Remove one">
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.stepCount}>{n}</Text>
        <Pressable hitSlop={6} onPress={() => cart.add(id)} style={styles.stepHit} accessibilityLabel="Add one">
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable onPress={() => cart.add(id)} style={[styles.add, { width }]} accessibilityRole="button" accessibilityLabel="Add">
      <Text style={styles.addText}>ADD</Text>
      {options && options > 1 ? <Text style={styles.options}>{options} options</Text> : null}
    </Pressable>
  );
}

/** The big green button in the product page's bottom bar. */
export function AddToCart({ id }: { id: string }) {
  const cart = useCart();
  const n = cart.count(id);
  if (n > 0) {
    return (
      <View style={[styles.big, styles.bigStepper]}>
        <Pressable hitSlop={8} onPress={() => cart.remove(id)} style={styles.bigHit} accessibilityLabel="Remove one">
          <Text style={styles.bigText}>−</Text>
        </Pressable>
        <Text style={styles.bigText}>{n}</Text>
        <Pressable hitSlop={8} onPress={() => cart.add(id)} style={styles.bigHit} accessibilityLabel="Add one">
          <Text style={styles.bigText}>+</Text>
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable onPress={() => cart.add(id)} style={styles.big} accessibilityRole="button">
      <Text style={styles.bigText}>Add to cart</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  add: {
    height: 36,
    borderRadius: 8,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: bk.green,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: bk.green, fontSize: 13.5, fontWeight: '800' },
  options: { color: bk.green, fontSize: 8, fontWeight: '500', marginTop: -1 },
  stepper: { flexDirection: 'row', backgroundColor: bk.green, justifyContent: 'space-between' },
  stepHit: { width: 22, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  stepText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  stepCount: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  big: {
    height: 46,
    minWidth: 122,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: bk.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigStepper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6 },
  bigHit: { width: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  bigText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
