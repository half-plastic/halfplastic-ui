import { useMemo } from 'react';
import {
  cancelAnimation,
  Easing,
  useFrameCallback,
  useSharedValue,
  withDecay,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { cellCentre, cellNear, type Cell } from './board-map';
import { DIVE, GLOBE, GROW, SHRINK, SURPRISE, TRAVEL } from './theme';

/** What the board is up to: lying still for the finger, running through "Surprise me", or a globe in the hand. */
export const FREE = 0;
export const RUNNING = 1;
export const HELD = 2;

/** The snow's clock before it has ever run. */
export const CLOCK_START = 20;

export type Board = {
  focusX: SharedValue<number>;
  focusY: SharedValue<number>;
  /** Natural logarithm of the scale. */
  zoom: SharedValue<number>;
  hop: SharedValue<number>;
  roll: SharedValue<number>;
  squash: SharedValue<number>;
  /** Seconds, for the falling snow, and seconds since the globe threw some up; 0 before. */
  time: SharedValue<number>;
  since: SharedValue<number>;
  /** 1 while everything but the picked card is faint. */
  dim: SharedValue<number>;
  picked: SharedValue<Cell>;
  press: SharedValue<number>;
  pressed: SharedValue<Cell>;
  /** 1 on the way back from the globe, when the cards get their words only near the end. */
  quiet: SharedValue<number>;
  /** 0 the board, 1 inside a collection. */
  dive: SharedValue<number>;
  mode: SharedValue<number>;
  surprise: (to: Cell) => void;
  /** Straight on to the nearest card. */
  settle: (velocityX: number, velocityY: number) => void;
  hold: () => void;
  fling: (velocityX: number, velocityY: number) => void;
  glideTo: (to: Cell) => void;
  open: (cell: Cell) => void;
  close: () => void;
};

function knock() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}
function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

type Events = { onLand: (cell: Cell) => void; onClosed: () => void };

/** The board's numbers and everything that moves them. All of it runs on the UI thread and can be cut short at any point. */
export function useBoard(start: Cell, { onLand, onClosed }: Events): Board {
  const from = cellCentre(start.c, start.r);
  const focusX = useSharedValue(from.x);
  const focusY = useSharedValue(from.y);
  const zoom = useSharedValue(0);
  const hop = useSharedValue(0);
  const roll = useSharedValue(0);
  const squash = useSharedValue(1);
  const time = useSharedValue(CLOCK_START);
  const since = useSharedValue(0);
  const dim = useSharedValue(0);
  const picked = useSharedValue<Cell>(start);
  const press = useSharedValue(0);
  const pressed = useSharedValue<Cell>(start);
  const quiet = useSharedValue(0);
  const dive = useSharedValue(0);
  const mode = useSharedValue(FREE);

  // Only the snow needs a clock, so it stands still while there is none.
  useFrameCallback((frame) => {
    if (zoom.get() < -0.7) time.set(time.get() + Math.min(0.034, (frame.timeSincePreviousFrame ?? 16) / 1000));
  });

  return useMemo(() => {
    const calm = () => {
      'worklet';
      hop.set(withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) }));
      roll.set(withTiming(0, { duration: 180 }));
      squash.set(withTiming(1, { duration: 160 }));
    };

    /** From the globe to a card in the middle of the screen, after `wait`. */
    const land = (to: Cell, wait: number) => {
      'worklet';
      const at = cellCentre(to.c, to.r);
      picked.set(to);
      zoom.set(
        withDelay(
          wait,
          withTiming(0, { duration: SURPRISE.grow, easing: GROW }, (done) => {
            if (done) mode.set(FREE);
          }),
        ),
      );
      focusX.set(withDelay(wait, withTiming(at.x, { duration: SURPRISE.grow * 0.86, easing: TRAVEL })));
      focusY.set(withDelay(wait, withTiming(at.y, { duration: SURPRISE.grow * 0.86, easing: TRAVEL })));
      dim.set(
        withDelay(
          wait + SURPRISE.grow * 0.55,
          withTiming(1, { duration: 320 }, (done) => {
            if (done) scheduleOnRN(onLand, to);
          }),
        ),
      );
    };

    const board: Board = {
      focusX,
      focusY,
      zoom,
      hop,
      roll,
      squash,
      time,
      since,
      dim,
      picked,
      press,
      pressed,
      quiet,
      dive,
      mode,

      surprise: (to) => {
        'worklet';
        // Already a globe: straight to the shake.
        const skip = zoom.get() < -1.4 ? SURPRISE.crouch : 0;
        const at = (ms: number) => {
          'worklet';
          return Math.max(0, ms - skip);
        };
        mode.set(RUNNING);
        press.set(0);
        dim.set(withTiming(0, { duration: 160 }));
        quiet.set(skip ? 1 : 0);
        quiet.set(withDelay(at(SURPRISE.shrink), withTiming(1, { duration: 1 })));
        since.set(0);
        since.set(withDelay(at(SURPRISE.burst), withTiming(8, { duration: 8000, easing: Easing.linear })));

        const target = cellCentre(to.c, to.r);
        const wait = at(SURPRISE.dive);
        picked.set(to);
        zoom.set(
          withSequence(
            withTiming(GLOBE, { duration: Math.max(1, at(SURPRISE.shrink)), easing: SHRINK }),
            withDelay(
              wait - at(SURPRISE.shrink),
              withTiming(0, { duration: SURPRISE.grow, easing: GROW }, (done) => {
                if (done) mode.set(FREE);
              }),
            ),
          ),
        );
        focusX.set(withDelay(wait, withTiming(target.x, { duration: SURPRISE.grow * 0.86, easing: TRAVEL })));
        focusY.set(withDelay(wait, withTiming(target.y, { duration: SURPRISE.grow * 0.86, easing: TRAVEL })));
        dim.set(
          withSequence(
            withTiming(0, { duration: 160 }),
            withDelay(
              wait - 160 + SURPRISE.grow * 0.55,
              withTiming(1, { duration: 320 }, (done) => {
                if (done) scheduleOnRN(onLand, to);
              }),
            ),
          ),
        );

        squash.set(
          withDelay(
            at(SURPRISE.crouch),
            withSequence(
              withTiming(0.93, { duration: 95, easing: Easing.out(Easing.quad) }),
              withTiming(1.05, { duration: 80, easing: Easing.out(Easing.quad) }),
              withTiming(1, { duration: 130 }),
              withDelay(SURPRISE.land - SURPRISE.crouch - 305, withTiming(0.93, { duration: 55, easing: Easing.out(Easing.quad) })),
              withSpring(1, { mass: 1, stiffness: 520, damping: 26 }),
            ),
          ),
        );
        const up = SURPRISE.leap + 160;
        hop.set(
          withDelay(
            at(SURPRISE.leap),
            withSequence(
              withTiming(78, { duration: 160, easing: Easing.out(Easing.cubic) }),
              withTiming(83, { duration: SURPRISE.fall - up }),
              withTiming(0, { duration: SURPRISE.land - SURPRISE.fall, easing: Easing.in(Easing.quad) }, (done) => {
                if (done) scheduleOnRN(thud);
              }),
            ),
          ),
        );
        const tick = (done?: boolean) => {
          'worklet';
          if (done) scheduleOnRN(knock);
        };
        roll.set(
          withDelay(
            at(SURPRISE.shake),
            withSequence(
              withTiming(-0.125, { duration: 75, easing: Easing.inOut(Easing.quad) }, tick),
              withTiming(0.13, { duration: 105, easing: Easing.inOut(Easing.quad) }, tick),
              withTiming(-0.045, { duration: 90, easing: Easing.inOut(Easing.quad) }, tick),
              withTiming(0, { duration: 95, easing: Easing.inOut(Easing.quad) }),
            ),
          ),
        );
      },

      settle: (velocityX, velocityY) => {
        'worklet';
        calm();
        mode.set(RUNNING);
        const s = Math.exp(zoom.get());
        const reach = 0.14 / s;
        quiet.set(1);
        land(cellNear(focusX.get() - velocityX * reach, focusY.get() - velocityY * reach), 60);
      },

      hold: () => {
        'worklet';
        cancelAnimation(focusX);
        cancelAnimation(focusY);
        dim.set(withTiming(0, { duration: 220 }));
        if (mode.get() !== RUNNING) return;
        calm();
        if (zoom.get() > -0.9) {
          // Still, or nearly, the board: that is what the finger gets.
          mode.set(FREE);
          zoom.set(withTiming(0, { duration: 340, easing: Easing.out(Easing.cubic) }));
        } else {
          mode.set(HELD);
          quiet.set(1);
          zoom.set(withTiming(GLOBE, { duration: 260, easing: Easing.out(Easing.cubic) }));
        }
      },

      fling: (velocityX, velocityY) => {
        'worklet';
        const s = Math.exp(zoom.get());
        focusX.set(withDecay({ velocity: -velocityX / s, deceleration: 0.9972 }));
        focusY.set(withDecay({ velocity: -velocityY / s, deceleration: 0.9972 }));
      },

      glideTo: (to) => {
        'worklet';
        const at = cellCentre(to.c, to.r);
        mode.set(FREE);
        calm();
        picked.set(to);
        zoom.set(withTiming(0, { duration: 400 }));
        focusX.set(withSpring(at.x, { mass: 1, stiffness: 90, damping: 19 }));
        focusY.set(withSpring(at.y, { mass: 1, stiffness: 90, damping: 19 }));
        dim.set(withDelay(260, withTiming(1, { duration: 320 })));
        scheduleOnRN(onLand, to);
      },

      open: (cell) => {
        'worklet';
        cancelAnimation(focusX);
        cancelAnimation(focusY);
        picked.set(cell);
        dim.set(withTiming(0, { duration: 160 }));
        dive.set(withTiming(1, { duration: DIVE.in * (1 - dive.get()), easing: Easing.linear }));
      },

      close: () => {
        'worklet';
        const left = dive.get();
        dive.set(
          withDelay(
            left > 0.98 ? 130 : 0,
            withTiming(0, { duration: DIVE.out * left, easing: Easing.linear }, (done) => {
              if (done) scheduleOnRN(onClosed);
            }),
          ),
        );
      },
    };
    return board;
    // Shared values stay the same for good; the two callbacks only set state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
