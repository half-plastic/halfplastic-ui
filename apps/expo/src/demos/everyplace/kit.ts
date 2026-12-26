import { FontWeight, Skia, useImage, type SkParagraph } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { continuousRect, makeGlyphs, makePath, type Kit } from './draw';
import { CATEGORIES } from './scene-focus';
import { NOTES } from './scene-notes';
import { CARD, GLOW } from './scene-orbit';
import { ep } from './theme';

/** The system font's name, as Core Text knows it. */
const SYSTEM = ['.AppleSystemUIFont', 'System', 'Roboto'];

export type Block = { paragraph: SkParagraph; width: number; height: number };

export function setText(text: string, size: number, line: number, weight: FontWeight, color: string, width: number, tracking = 0): Block {
  const paragraph = Skia.ParagraphBuilder.Make({})
    .pushStyle({
      fontFamilies: SYSTEM,
      fontSize: size,
      fontStyle: { weight },
      heightMultiplier: line / size,
      halfLeading: true,
      letterSpacing: tracking,
      color: Skia.Color(color),
    })
    .addText(text)
    .build();
  paragraph.layout(width);
  return { paragraph, width: Math.ceil(paragraph.getLongestLine()), height: paragraph.getHeight() };
}

/** Everything the scenes need, built once. Null until the pictures have been decoded. */
export function useKit(): Kit | null {
  const apps = useImage(require('@/assets/everyplace/apps.webp'));
  const matcha = useImage(require('@/assets/everyplace/matcha.webp'));
  const wave = useImage(require('@/assets/everyplace/wave.webp'));
  return useMemo(() => {
    const glow = Skia.RuntimeEffect.Make(GLOW);
    if (!apps || !matcha || !wave || !glow) return null;
    return {
      glyphs: makeGlyphs(),
      squircle: makePath(continuousRect(100, 100, 27)),
      card: makePath(continuousRect(CARD, CARD, 52)),
      tail: makePath('M0 -6L17 0L3.2 10.6Q0 12.6 0 9Z'),
      apps,
      matcha,
      wave,
      glow,
      pills: CATEGORIES.map((c) => setText(c.label, 19.5, 24, FontWeight.Medium, '#FFFFFF', 300, -0.45)),
      notes: NOTES.map((n) => setText(n.text, 19, 23.6, FontWeight.Normal, '#FFFFFF', 300, -0.45)),
    };
  }, [apps, matcha, wave]);
}

export type Copy = { title: Block; body: Block };

export function useCopy(pages: { title: string; body: string }[], width: number): Copy[] {
  return useMemo(
    () =>
      pages.map((p) => ({
        title: setText(p.title, 33.5, 40.3, FontWeight.Bold, ep.ink, width, -1.15),
        body: setText(p.body, 19, 24.6, FontWeight.Normal, ep.body, width, -0.5),
      })),
    [pages, width],
  );
}
