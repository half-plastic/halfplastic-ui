import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, type TextInputInstance } from 'react-native';
import { Easing, useDerivedValue, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { at, clamp, CLOSE, GROW, mix, OPEN, TRADE } from './theme';

export type Stage = 'pill' | 'card' | 'full';
export type Section = 0 | 1 | 2;

export interface Screen {
  width: number;
  height: number;
  top: number;
  bottom: number;
}
export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

const LINEAR = Easing.linear;
const fade = (to: number, duration: number) => withTiming(to, { duration, easing: LINEAR });

/** How tall each card is when it is the open one. */
export function openHeights({ height, bottom }: Screen, top: number) {
  const room = height - bottom - at.footer - top - at.card - at.gap - 2 * (at.row + at.gap);
  return [at.whereHeight, room, Math.min(room, 372)] as const;
}

/**
 * The search as one stage. Three numbers place everything: `open`, from the
 * pill (0) to the card (1); `full`, from the card to the whole screen; and
 * `shares`, how much each of the three cards is the open one. They are springs,
 * so any step can be turned round at any moment. What fades has its own clock,
 * because in the app it does too: the pill's words are gone in 80 ms, the
 * card's take 450 to arrive.
 */
export function useSearch(screen: Screen) {
  const [stage, setStage] = useState<Stage>('pill');
  const [section, setSection] = useState<Section>(0);
  const input = useRef<TextInputInstance>(null);

  const open = useSharedValue(0);
  const full = useSharedValue(0);
  const drag = useSharedValue(0);
  /** The touch in progress turned into a pull, so what it began on wasn't tapped. */
  const pulling = useSharedValue(false);
  const where = useSharedValue(1);
  const when = useSharedValue(0);
  const who = useSharedValue(0);
  const fades = {
    /** The words in the pill. */
    pill: useSharedValue(1),
    /** The title and the tiles. */
    body: useSharedValue(0),
    field: useSharedValue(0),
    recents: useSharedValue(0),
    when: useSharedValue(0),
    who: useSharedValue(0),
  };

  const { width, height, top } = screen;
  const heights = useMemo(() => openHeights(screen, top), [screen, top]);
  const shares = [where, when, who] as const;

  const frames = useDerivedValue(() => {
    const p = open.get();
    const f = full.get();
    const share = [where.get(), when.get(), who.get()];
    const out: Frame[] = [];
    let y = top + at.card;
    for (let i = 0; i < 3; i++) {
      const e = share[i];
      const h = mix(e, at.row, heights[i]);
      const inset = mix(e, at.rowInset, at.cardInset);
      // All three fold into the pill, which is also where they come out of.
      const pillW = width - at.margin - at.pillRight;
      let frame = {
        x: mix(p, at.margin, inset),
        y: mix(p, top + at.pill, y),
        w: Math.max(0, mix(p, pillW, width - inset * 2)),
        h: Math.max(0, mix(p, at.pillHeight, h)),
        r: mix(clamp(p, 0, 1), at.pillHeight / 2, mix(e, 20, 26)),
      };
      if (i === 0 && f !== 0) {
        frame = {
          x: mix(f, frame.x, 0),
          y: mix(f, frame.y, top),
          w: mix(f, frame.w, width),
          h: Math.max(0, mix(f, frame.h, height - top + 40)),
          r: mix(f, frame.r, 28),
        };
      }
      out.push(frame);
      y += h + at.gap;
    }
    return out;
  });

  const show = useCallback(
    (to: Section, animated = true) => {
      setSection(to);
      [where, when, who].forEach((s, i) => s.set(animated ? withSpring(i === to ? 1 : 0, TRADE) : i === to ? 1 : 0));
    },
    [where, when, who],
  );

  // Once it has folded up, the next time starts with Where again.
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);

  const { pill, body, field, recents, when: whenFade, who: whoFade } = fades;
  const unfold = () => {
    clearTimeout(reset.current);
    setStage('card');
    open.set(withSpring(1, OPEN));
    drag.set(withSpring(0, OPEN));
    pill.set(fade(0, 80));
    body.set(fade(1, 450));
    field.set(fade(1, 450));
    whenFade.set(withDelay(200, fade(1, 230)));
    whoFade.set(withDelay(250, fade(1, 210)));
  };
  const fold = (velocity = 0) => {
    Keyboard.dismiss();
    setStage('pill');
    open.set(withSpring(0, CLOSE));
    full.set(withSpring(0, GROW));
    drag.set(withSpring(0, { ...CLOSE, velocity }));
    body.set(withDelay(20, fade(0, 120)));
    field.set(withDelay(20, fade(0, 120)));
    recents.set(fade(0, 80));
    whoFade.set(fade(0, 85));
    whenFade.set(withDelay(75, fade(0, 60)));
    pill.set(withDelay(80, fade(1, 480)));
    clearTimeout(reset.current);
    reset.current = setTimeout(() => show(0, false), 600);
  };
  const grow = () => {
    setStage('full');
    full.set(withSpring(1, GROW));
    body.set(fade(0, 35));
    field.set(fade(1, 35));
    recents.set(fade(1, 230));
    input.current?.focus();
  };
  const shrink = (next: Section = 0) => {
    input.current?.blur();
    setStage('card');
    full.set(withSpring(0, GROW));
    recents.set(fade(0, 110));
    body.set(withDelay(25, fade(1, 200)));
    if (next !== 0) show(next);
  };

  /** For what sits on the cards: a tap, unless the finger was pulling them. */
  const tap =
    <A extends unknown[]>(run: (...args: A) => void) =>
    (...args: A) => {
      if (!pulling.get()) run(...args);
    };

  return { screen, stage, section, input, open, full, drag, pulling, tap, shares, fades, frames, heights, show, unfold, fold, grow, shrink };
}
export type Search = ReturnType<typeof useSearch>;
export type Share = SharedValue<number>;
