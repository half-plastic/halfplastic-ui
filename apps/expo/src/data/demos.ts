import type { ImageSource } from 'expo-image';
import type { ComponentType } from 'react';
import type { ColorValue } from 'react-native';

import { OpenAILogo } from '@/demos/chatgpt/openai-logo';
import { TenTenLogo } from '@/demos/tenten/logo';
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
    slug: 'tenten',
    app: 'ten ten',
    title: 'Onboarding & profile',
    description:
      'ten ten’s sign-up: whole screens push in on a quick ease-out while the keyboard rises with them, every button riding on top of it. Dialogs pop out of the field you just filled, “an email has been sent” shrinks into the code prompt as you type, and “can’t find the mail?” counts down its resend. Then the walkie-talkie home (hold to talk) with your profile in a sheet: pin, silent mode, add by #pin and the danger zone.',
    tags: ['onboarding', 'keyboard', 'dialog', 'otp', 'sheet', 'reanimated'],
    icon: { kind: 'logo', Logo: TenTenLogo, scale: 0.46, background: '#FF0000', color: '#FFFFFF' },
    preview: require('@/assets/previews/tenten.png'),
  },
  {
    slug: 'mrmr',
    app: 'mrmr: local communities',
    title: 'Swipeable group rooms',
    description:
      'mrmr’s chats: communities fold open to their rooms, and inside one you swipe between rooms Pinterest style, the tab underline stretching and the strip gliding along on the UI thread. Tap the header for the group’s details; DMs tuck consecutive bubbles together.',
    tags: ['pager', 'tabs', 'chat', 'keyboard', 'reanimated'],
    icon: { kind: 'image', source: require('@/assets/icons/mrmr.png'), background: '#DC939F' },
    preview: require('@/assets/previews/mrmr.png'),
  },
  {
    slug: 'district',
    app: 'District',
    title: 'Movie cards, showtimes & seat map',
    description:
      'District’s movie booking (same team as Blinkit): movie cards that zoom out of the poster and play the trailer, snap to full screen as you scroll, then a language sheet, showtimes, and a pinch-to-zoom seat map with a mini-map.',
    tags: ['shared element', 'pager', 'video', 'pinch zoom', 'liquid glass'],
    icon: { kind: 'image', source: require('@/assets/icons/district.png'), background: '#7A34D6' },
    preview: require('@/assets/previews/district.png'),
  },
  {
    slug: 'blinkit',
    app: 'Blinkit',
    title: 'Category browsing & product cards',
    description:
      'Blinkit’s category flow: a pinned search over the categories grid, a listing pushed like a native screen, and product cards that zoom out of the tapped tile, swipe side to side, and snap to fill the screen (corners landing under the display’s) once you scroll into them.',
    tags: ['shared element', 'pager', 'liquid glass', 'scroll'],
    icon: { kind: 'image', source: require('@/assets/icons/blinkit.png'), background: '#FFE141' },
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
