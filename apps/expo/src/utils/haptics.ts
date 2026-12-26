import * as Native from 'expo-haptics';

export { ImpactFeedbackStyle, NotificationFeedbackType } from 'expo-haptics';

/**
 * expo-haptics, counted. Buttons play a light tick by default (see
 * `@/components/pressable`), and the count is how one knows that its handler
 * has already played something of its own. Import haptics from here, not from
 * expo-haptics, or a button will buzz twice.
 */
let played = 0;
export const hapticsPlayed = () => played;

export function impactAsync(style?: Native.ImpactFeedbackStyle) {
  played += 1;
  return Native.impactAsync(style);
}

export function notificationAsync(type?: Native.NotificationFeedbackType) {
  played += 1;
  return Native.notificationAsync(type);
}

export function selectionAsync() {
  played += 1;
  return Native.selectionAsync();
}

/** What every button plays: the lightest tick there is. Change it here to change it everywhere. */
export function tapHaptic() {
  return selectionAsync();
}

/** Gives a handler the button tick, for buttons that aren't a `Pressable` (SwiftUI ones, tap gestures). */
export function withTap<A extends unknown[]>(handler?: (...args: A) => void) {
  return (...args: A) => {
    const before = played;
    handler?.(...args);
    if (played === before) tapHaptic();
  };
}
