import type { ImageSource } from 'expo-image';
import type { ComponentType } from 'react';
import type { ColorValue } from 'react-native';

import { XLogo } from '@/demos/x-drawer/x-logo';

export type DemoIcon =
  | {
      kind: 'logo';
      Logo: ComponentType<{ size: number; color?: ColorValue }>;
      /** Logo width as a fraction of the tile. */
      scale: number;
      background: string;
      color: string;
    }
  | { kind: 'image'; source: ImageSource; background: string };

export interface Demo {
  slug: string;
  /** The app the interaction is studied from. */
  app: string;
  /** What the animation is. */
  title: string;
  description: string;
  tags: string[];
  icon: DemoIcon;
  /**
   * Still frame shown inside the phone mockup on the home list. Will become a
   * looping video once recordings exist. `require()` of a missing file fails
   * the bundle, so only set this once the file is in `assets/previews/`.
   */
  preview?: ImageSource;
}

/**
 * Every demo in the gallery. Each slug maps to a self-contained screen in
 * `src/demos/registry.ts`; the website will read the same list later.
 */
export const demos: Demo[] = [
  {
    slug: 'x-drawer',
    app: 'X',
    title: 'Drawer animation',
    description:
      'The X side drawer: the feed slides aside as one rounded card whose corners sit exactly under the screen’s own, so the seam is invisible at rest. The menu fades up underneath it. Drag it, flick it, or tap the avatar.',
    tags: ['drawer', 'gesture', 'spring', 'reanimated'],
    icon: { kind: 'logo', Logo: XLogo, scale: 0.56, background: '#000000', color: '#FFFFFF' },
    preview: require('@/assets/previews/x-drawer.png'),
  },
];
