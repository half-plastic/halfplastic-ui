import { Dimensions, Platform } from 'react-native';

/**
 * Approximate hardware corner radius of the current screen, in points.
 *
 * Demos that peel the whole screen away (drawers, card stacks) round their
 * content with this so the edge is invisible at rest — the rounding sits
 * exactly under the glass's own curve and only shows once the content moves.
 *
 * iOS doesn't expose this publicly and Expo Go can't load a native module for
 * it, so this maps the screen's point size to the known radius for that
 * family. Unknown sizes fall back to the newest family's value.
 */
const IOS_RADII: Record<string, number> = {
  // iPhone 16 Pro / 16 Pro Max / 17 / 17 Pro / 17 Pro Max / Air / 18 Pro
  '402x874': 62,
  '440x956': 62,
  '420x912': 62,
  // iPhone 14 Pro → 16 / 16 Plus
  '393x852': 55,
  '430x932': 55,
  // iPhone 12 / 13 / 14 / Pro Max / Plus
  '390x844': 47.33,
  '428x926': 53.33,
  // iPhone X / XS / 11 Pro / minis, XR / 11 / Max
  '375x812': 39,
  '360x780': 44,
  '414x896': 41.5,
  // Home-button iPhones
  '375x667': 0,
  '414x736': 0,
  '320x568': 0,
};

function compute(): number {
  if (Platform.OS === 'web') return 0;
  const { width, height } = Dimensions.get('screen');
  const w = Math.round(Math.min(width, height));
  const h = Math.round(Math.max(width, height));

  if (Platform.OS === 'ios') {
    if (Platform.isPad) return 18;
    return IOS_RADII[`${w}x${h}`] ?? 62;
  }
  // Android corners vary by OEM; a moderate radius reads well on most.
  return 28;
}

export const DISPLAY_CORNER_RADIUS = compute();
