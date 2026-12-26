import { useState } from 'react';

import { ingredient } from './data';
import type { Mode, Units } from './scaling/quantity';
import { cr } from './theme';

export type Placement = 'inline' | 'start' | 'end';

export const TINTS = {
  'App Color': cr.blue,
  Red: '#FF4245',
  Orange: '#FF9230',
  Green: '#30D158',
  Pink: '#FF375F',
  Purple: '#DB34F2',
} as const;
export type Tint = keyof typeof TINTS;

/** Everything about how the recipe is shown. One of these feeds the page, the cooking steps and the sheets. */
export function useRecipe() {
  const [scale, setScale] = useState(1);
  const [mode, setMode] = useState<Mode>('amount');
  const [picked, setPicked] = useState('butter');
  const [units, setUnits] = useState<Units>('original');
  const [placement, setPlacement] = useState<Placement>('inline');
  const [tint, setTint] = useState<Tint>('App Color');
  return {
    scale,
    setScale,
    mode,
    setMode,
    picked: ingredient(picked),
    setPicked,
    units,
    setUnits,
    placement,
    setPlacement,
    tint,
    setTint,
    color: TINTS[tint] as string,
    /** Units or colour are off their defaults, which lights the display button up. Where the quantities stand doesn't. */
    custom: units !== 'original' || tint !== 'App Color',
  };
}

export type Recipe = ReturnType<typeof useRecipe>;
