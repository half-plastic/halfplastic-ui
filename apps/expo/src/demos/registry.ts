import type { ComponentType } from 'react';

import { AppleWalletScreen } from './apple-wallet';
import { BlinkitScreen } from './blinkit';
import { ChatGPTScreen } from './chatgpt';
import { DistrictScreen } from './district';
import { MrmrScreen } from './mrmr';
import { TenTenScreen } from './tenten';
import { XDrawerScreen } from './x-drawer';

/**
 * Slug → full-screen demo. To add one: make `src/demos/<slug>/index.tsx`
 * exporting a screen, add its metadata to `src/data/demos.ts`, register it
 * here. No route changes needed.
 */
export const demoScreens: Record<string, ComponentType> = {
  'x-drawer': XDrawerScreen,
  'apple-wallet': AppleWalletScreen,
  chatgpt: ChatGPTScreen,
  blinkit: BlinkitScreen,
  district: DistrictScreen,
  mrmr: MrmrScreen,
  tenten: TenTenScreen,
};
