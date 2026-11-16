import type { ImageSource } from 'expo-image';
import type { ComponentType } from 'react';
import type { ColorValue } from 'react-native';

import { BlinkitLogo } from '@/demos/blinkit/blinkit-logo';
import { OpenAILogo } from '@/demos/chatgpt/openai-logo';
import { XLogo } from '@/demos/x-drawer/x-logo';

/** App-icon artwork: a logo centred on a solid tile, or a full-bleed image. */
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
    slug: 'blinkit',
    app: 'Blinkit',
    title: 'Category browsing & product cards',
    description:
      'Blinkit’s category flow: a pinned search over the categories grid, a listing pushed like a native screen, and product cards that zoom out of the tapped tile, swipe side to side, and snap to fill the screen (corners landing under the display’s) once you scroll into them.',
    tags: ['shared element', 'pager', 'liquid glass', 'scroll'],
    icon: { kind: 'logo', Logo: BlinkitLogo, scale: 0.8, background: '#F8CB46', color: '#000000' },
    preview: require('@/assets/previews/blinkit.png'),
  },
  {
    slug: 'x-drawer',
    app: 'X',
    title: 'Drawer animation',
    description:
      'The X side drawer: the feed slides aside as one rounded card whose corners sit exactly under the screen’s own, so the seam is invisible at rest. The menu fades up underneath it. Drag it, flick it, or tap the avatar.',
    tags: ['drawer', 'gesture', 'spring', 'reanimated'],
    icon: { kind: 'logo', Logo: XLogo, scale: 0.52, background: '#000000', color: '#FFFFFF' },
    preview: require('@/assets/previews/x-drawer.png'),
  },
  {
    slug: 'chatgpt',
    app: 'ChatGPT',
    title: 'Composer & thinking slider',
    description:
      'ChatGPT’s composer: it grows with the keyboard, hides a thinking-effort gauge that opens a liquid-glass slider with snapping haptics, and flies each sent message up into its bubble while the header morphs. Replies are streamed hipster ipsum.',
    tags: ['keyboard', 'liquid glass', 'slider', 'haptics', 'streaming'],
    icon: { kind: 'logo', Logo: OpenAILogo, scale: 0.6, background: '#000000', color: '#FFFFFF' },
    preview: require('@/assets/previews/chatgpt.png'),
  },
  {
    slug: 'apple-wallet',
    app: 'Apple Wallet',
    title: 'Hold near reader animation',
    description: 'Placeholder — a still of the screen until the animation is built.',
    tags: ['placeholder'],
    icon: { kind: 'image', source: require('@/assets/icons/apple-wallet.png'), background: '#222223' },
    preview: require('@/assets/previews/apple-wallet.png'),
  },
];
