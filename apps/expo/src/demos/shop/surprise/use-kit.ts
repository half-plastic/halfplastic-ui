import { FontWeight, Skia, type SkImage, type SkParagraph, type SkRuntimeEffect, type SkTypefaceFontProvider } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { Image } from 'react-native';
import { makeMutable, type SharedValue } from 'react-native-reanimated';

import { collectionAt } from './board-map';
import { COLLECTIONS, type Collection } from './data';
import { EVENING, SCENE } from './scene';
import { makeSnow, type Snow } from './snow';
import { card, su } from './theme';

/** A card in the texture of all of them, in pixels. */
export const CELL = { w: 160, h: 238 } as const;

export type Words = { kind: SkParagraph; title: SkParagraph; titleHeight: number; kindHeight: number };

export type Kit = {
  effect: SkRuntimeEffect | null;
  /** All the cards small, on one picture. */
  sheet: SkImage;
  /** The evening, a pixel to the point. */
  sky: SkImage | null;
  mark: SkImage;
  words: Words[];
  snow: Snow | null;
  /** The cards at full size, as far as they have been read. Until then the small one stands in. */
  faces: SharedValue<(SkImage | null)[]>;
};

const uriOf = (source: number) => Image.resolveAssetSource(source)?.uri ?? '';

async function read(source: number) {
  const data = await Skia.Data.fromURI(uriOf(source));
  // Decoded here and now, so the first frame that shows it doesn't have to.
  const image = Skia.Image.MakeImageFromEncoded(data)?.makeNonTextureImage() ?? null;
  data.dispose();
  return image;
}

function paintSky(width: number, height: number) {
  const effect = Skia.RuntimeEffect.Make(EVENING);
  const surface = Skia.Surface.Make(width, height);
  if (!effect || !surface) return null;
  const paint = Skia.Paint();
  paint.setShader(effect.makeShader([width, height]));
  surface.getCanvas().drawRect(Skia.XYWHRect(0, 0, width, height), paint);
  surface.flush();
  return surface.makeImageSnapshot().makeNonTextureImage();
}

async function readFonts() {
  const provider = Skia.TypefaceFontProvider.Make();
  const files = [
    ['Shop-Medium', require('@/assets/shop/schibsted-grotesk-500.ttf')],
    ['Shop-Bold', require('@/assets/shop-surprise/schibsted-grotesk-700.ttf')],
  ] as const;
  await Promise.all(
    files.map(async ([name, file]) => {
      const face = Skia.Typeface.MakeFreeTypeFaceFromData(await Skia.Data.fromURI(uriOf(file)));
      if (face) provider.registerFont(face, name);
    }),
  );
  return provider;
}

function set(fonts: SkTypefaceFontProvider, text: string, family: string, size: number, line: number, color: string) {
  const p = Skia.ParagraphBuilder.Make({}, fonts)
    .pushStyle({
      fontFamilies: [family],
      fontSize: size,
      fontStyle: { weight: FontWeight.Normal },
      heightMultiplier: line / size,
      halfLeading: true,
      letterSpacing: size * -0.004,
      color: Skia.Color(color),
    })
    .addText(text)
    .build();
  p.layout(card.w - card.inset * 2 + 8);
  return p;
}

function setWords(fonts: SkTypefaceFontProvider, c: Collection): Words {
  const kind = set(fonts, c.kind, 'Shop-Medium', 8.9, 11, c.dark ? 'rgba(255,255,255,0.94)' : '#3A3A3A');
  const title = set(fonts, c.title, 'Shop-Bold', 14.1, 15.7, c.dark ? '#FFFFFF' : su.text);
  return { kind, title, kindHeight: kind.getHeight(), titleHeight: title.getHeight() };
}

const pause = () => new Promise((r) => setTimeout(r, 0));

/**
 * Everything the board is drawn with, made once this screen is open: first
 * what is needed to show it at all, then the cards at full size, starting with
 * the ones on the screen.
 */
export function useKit(start: { c: number; r: number }, width: number, height: number) {
  const [kit, setKit] = useState<Kit | null>(null);

  useEffect(() => {
    let gone = false;
    let made: Kit | null = null;

    const run = async () => {
      const [fonts, sheet, mark] = await Promise.all([
        readFonts(),
        read(require('@/assets/shop-surprise/cards.webp')),
        read(require('@/assets/shop-surprise/mark.webp')),
      ]);
      if (gone || !sheet || !mark) return;
      const faces = makeMutable<(SkImage | null)[]>(COLLECTIONS.map(() => null));
      let effect: SkRuntimeEffect | null = null;
      let sky: SkImage | null = null;
      try {
        sky = paintSky(Math.round(width), Math.round(height));
        effect = Skia.RuntimeEffect.Make(SCENE);
      } catch (e) {
        // Without it there is no globe, but there is still a board.
        console.warn(e);
      }
      made = { effect, sheet, sky, mark, faces, words: COLLECTIONS.map((c) => setWords(fonts, c)), snow: makeSnow() };
      setKit(made);

      const order: number[] = [];
      for (let ring = 0; order.length < COLLECTIONS.length && ring < 9; ring++) {
        for (let c = start.c - ring; c <= start.c + ring; c++) {
          for (let r = start.r - ring; r <= start.r + ring; r++) {
            const i = collectionAt(c, r);
            if (!order.includes(i)) order.push(i);
          }
        }
      }
      // Four at a time, handed over together: every hand-over draws the board again.
      for (let i = 0; i < order.length && !gone; i += 4) {
        const batch = order.slice(i, i + 4);
        const got = await Promise.all(batch.map((n) => read(COLLECTIONS[n].face)));
        if (gone) {
          got.forEach((image) => image?.dispose());
          return;
        }
        faces.modify((all) => {
          'worklet';
          batch.forEach((n, k) => (all[n] = got[k]));
          return all;
        });
        await pause();
      }
    };
    run().catch((e) => console.warn(e));

    return () => {
      gone = true;
      const old = made;
      if (!old) return;
      // Seventy megabytes of pixels are not left for the garbage collector, but the canvas has to be gone first.
      setTimeout(() => {
        [old.sheet, old.mark, old.sky, old.snow?.sprites, ...old.faces.get()].forEach((image) => image?.dispose());
      }, 4000);
    };
    // The board starts in one place for good.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return kit;
}
