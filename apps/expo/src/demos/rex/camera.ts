import { useMemo } from 'react';
import { cancelAnimation, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { metrics, SLIDE, ZOOM } from './theme';

export type Rect = { x: number; y: number; w: number; h: number };
/** The thumbnail the camera is looking at, where the overview has it. */
export type Focus = Rect & { page: number };

export type Camera = {
  /** 0: one tab fills the screen. 1: the overview. */
  zoom: SharedValue<number>;
  /** How black the backdrop is. Runs ahead of the zoom. */
  veil: SharedValue<number>;
  /** Which session's page is in front, as a fraction while it is dragged. */
  page: SharedValue<number>;
  focus: SharedValue<Focus>;
};

/**
 * The overview and the terminal are the two ends of one zoom. Thumbnails lie
 * in a grid; zooming in moves the whole grid until the one in focus covers
 * the screen, so its neighbours grow and slide off with it.
 */
export function useCamera(width: number): Camera {
  const zoom = useSharedValue(0);
  const veil = useSharedValue(0);
  const page = useSharedValue(0);
  const focus = useSharedValue<Focus>({ x: metrics.margin, y: 140, w: width - metrics.margin * 2, h: 100, page: 0 });
  return useMemo(() => ({ zoom, veil, page, focus }), [zoom, veil, page, focus]);
}

/** Zooms to either end from wherever it is, carrying `velocity` over. */
export function zoomTo(camera: Camera, to: 0 | 1, velocity = 0) {
  'worklet';
  // A hard pinch open must not carry the text past the edges of the screen.
  camera.zoom.set(withSpring(to, { ...ZOOM, velocity, overshootClamping: to === 0 }));
  camera.veil.set(withTiming(to, { duration: 240 }));
}

export function pageTo(camera: Camera, to: number, velocity = 0) {
  'worklet';
  cancelAnimation(camera.page);
  camera.page.set(withSpring(to, { ...SLIDE, velocity }));
}

/** Where a session's thumbnails lie: one large, or two across, in the middle of what the header and footer leave. */
export function layOut(count: number, width: number, height: number, inset: number, bottom: number): { rects: Rect[]; over: number } {
  const across = count === 1 ? 1 : 2;
  const head = inset + metrics.round;
  const foot = height - bottom - 106;
  const widest = (width - metrics.margin * 2 - metrics.gap * (across - 1)) / across;
  // On a short screen a single thumbnail gives way so its title still fits.
  const w = across === 1 ? Math.min(widest, (foot - head - 72) / metrics.ratio) : widest;
  const h = w * metrics.ratio;
  const rows = Math.ceil(count / across);
  const tall = rows * h + (rows - 1) * metrics.caption + 38;
  const top = Math.max(head + 34, (head + foot - 21 - tall) / 2);
  const left = across === 1 ? (width - w) / 2 : metrics.margin;
  const rects = Array.from({ length: count }, (_, i) => ({
    x: left + (i % across) * (w + metrics.gap),
    y: top + Math.floor(i / across) * (h + metrics.caption),
    w,
    h,
  }));
  return { rects, over: Math.max(0, top + tall + 16 - foot) };
}

/** Finger travel past an end counts for less the further it goes. */
export function rubber(over: number) {
  'worklet';
  return Math.sign(over) * (1 - 1 / (Math.abs(over) * 0.55 + 1));
}
