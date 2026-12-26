import { useSyncExternalStore } from 'react';

/** What you've done to a pin. Read pin by pin, so a tap on one redraws only that one. */
type Mark = { liked: boolean; saved: boolean };

const NONE: Mark = { liked: false, saved: false };
let marks: Record<string, Mark> = {};
/** Saved pins, newest first. */
let savedIds: string[] = [];
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const emit = () => listeners.forEach((fn) => fn());

export const useMark = (id: string) => useSyncExternalStore(subscribe, () => marks[id] ?? NONE);
export const useSavedIds = () => useSyncExternalStore(subscribe, () => savedIds);

export function toggleLike(id: string) {
  const m = marks[id] ?? NONE;
  marks = { ...marks, [id]: { ...m, liked: !m.liked } };
  emit();
}

/** Returns whether the pin is saved now. */
export function toggleSave(id: string) {
  const m = marks[id] ?? NONE;
  marks = { ...marks, [id]: { ...m, saved: !m.saved } };
  savedIds = m.saved ? savedIds.filter((s) => s !== id) : [id, ...savedIds];
  emit();
  return !m.saved;
}

/** Every visit starts from the same boards. */
export function resetMarks(saved: string[]) {
  marks = Object.fromEntries(saved.map((id) => [id, { liked: false, saved: true }]));
  savedIds = saved;
  emit();
}
