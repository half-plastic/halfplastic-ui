import { Pressable } from '@/components/pressable';
import type { MenuProps } from './menu.types';

/** Without the system's menu a tap moves on to the next choice. */
export function Menu({ label, items, children }: MenuProps) {
  const next = items[(items.findIndex((i) => i.on) + 1) % items.length];
  return (
    <Pressable onPress={next.onPress} accessibilityRole="button" accessibilityLabel={label}>
      {children}
    </Pressable>
  );
}
