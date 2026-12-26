import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

type Flag = { get: () => boolean; set: (next: boolean) => void; subscribe: (tell: () => void) => () => void };

/** A yes or no that is kept on the phone: an empty file that is there while the answer is yes. */
function createFlag(name: string): Flag {
  const listeners = new Set<() => void>();
  let raised: boolean | null = null;
  const file = () => new File(Paths.document, name);

  const get = () => {
    if (raised === null) {
      try {
        raised = file().exists;
      } catch {
        // No file system on the web.
        raised = false;
      }
    }
    return raised;
  };
  const set = (next: boolean) => {
    if (next === get()) return;
    raised = next;
    try {
      if (next) file().create({ overwrite: true });
      else file().delete();
    } catch {
      // It still holds until the app is closed.
    }
    listeners.forEach((tell) => tell());
  };
  const subscribe = (tell: () => void) => {
    listeners.add(tell);
    return () => {
      listeners.delete(tell);
    };
  };
  return { get, set, subscribe };
}

/** A flag's answer, kept up to date. A function of its own because the React Compiler only takes `use…` names for hooks. */
export function useFlag(flag: Flag) {
  return useSyncExternalStore(flag.subscribe, flag.get, () => false);
}

/** Demos show no hints. */
export const hintsOff = createFlag('hints-off');
/** The home button has been introduced. */
export const homeMet = createFlag('home-button-met');
/** The gallery shows one large card to a row instead of two small ones. */
export const largeCards = createFlag('large-cards');
