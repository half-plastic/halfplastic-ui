import { Image, type ImageRef } from 'expo-image';
import { useEffect, useState } from 'react';

/** The card, the card at grid size, and its wash. All three are made from the same picture (see SOURCES.md). */
export const pictures = {
  'roaring-skies-42': [require('@/assets/yapa/roaring-skies-42.webp'), require('@/assets/yapa/roaring-skies-42-small.webp'), require('@/assets/yapa/roaring-skies-42-wash.webp')],
  'celebration-102': [require('@/assets/yapa/celebration-102.webp'), require('@/assets/yapa/celebration-102-small.webp'), require('@/assets/yapa/celebration-102-wash.webp')],
  'celebration-155': [require('@/assets/yapa/celebration-155.webp'), require('@/assets/yapa/celebration-155-small.webp'), require('@/assets/yapa/celebration-155-wash.webp')],
  'stellar-crown-98': [require('@/assets/yapa/stellar-crown-98.webp'), require('@/assets/yapa/stellar-crown-98-small.webp'), require('@/assets/yapa/stellar-crown-98-wash.webp')],
  'paradox-rift-126': [require('@/assets/yapa/paradox-rift-126.webp'), require('@/assets/yapa/paradox-rift-126-small.webp'), require('@/assets/yapa/paradox-rift-126-wash.webp')],
  'silver-tempest-120': [require('@/assets/yapa/silver-tempest-120.webp'), require('@/assets/yapa/silver-tempest-120-small.webp'), require('@/assets/yapa/silver-tempest-120-wash.webp')],
  'astral-radiance-170': [require('@/assets/yapa/astral-radiance-170.webp'), require('@/assets/yapa/astral-radiance-170-small.webp'), require('@/assets/yapa/astral-radiance-170-wash.webp')],
  'vivid-voltage-119': [require('@/assets/yapa/vivid-voltage-119.webp'), require('@/assets/yapa/vivid-voltage-119-small.webp'), require('@/assets/yapa/vivid-voltage-119-wash.webp')],
  'promo-swsh299': [require('@/assets/yapa/promo-swsh299.webp'), require('@/assets/yapa/promo-swsh299-small.webp'), require('@/assets/yapa/promo-swsh299-wash.webp')],
  'unified-minds-79': [require('@/assets/yapa/unified-minds-79.webp'), require('@/assets/yapa/unified-minds-79-small.webp'), require('@/assets/yapa/unified-minds-79-wash.webp')],
  'unified-minds-79a': [require('@/assets/yapa/unified-minds-79a.webp'), require('@/assets/yapa/unified-minds-79a-small.webp'), require('@/assets/yapa/unified-minds-79a-wash.webp')],
  'team-up-99': [require('@/assets/yapa/team-up-99.webp'), require('@/assets/yapa/team-up-99-small.webp'), require('@/assets/yapa/team-up-99-wash.webp')],
  'celestial-storm-97': [require('@/assets/yapa/celestial-storm-97.webp'), require('@/assets/yapa/celestial-storm-97-small.webp'), require('@/assets/yapa/celestial-storm-97-wash.webp')],
  'shining-legends-42': [require('@/assets/yapa/shining-legends-42.webp'), require('@/assets/yapa/shining-legends-42-small.webp'), require('@/assets/yapa/shining-legends-42-wash.webp')],
  'promo-sm161': [require('@/assets/yapa/promo-sm161.webp'), require('@/assets/yapa/promo-sm161-small.webp'), require('@/assets/yapa/promo-sm161-wash.webp')],
} satisfies Record<string, [number, number, number]>;

export type CardId = keyof typeof pictures;
export type Picture = ImageRef | number;

/**
 * Every big card and wash, decoded before it is needed. An `ImageRef` draws in
 * the frame it is mounted in, so a card never lifts off blank and no swipe is
 * quick enough to get ahead of its picture.
 */
export function usePictures() {
  const [refs, setRefs] = useState<Partial<Record<CardId, ImageRef>>>({});
  useEffect(() => {
    let live = true;
    const ids = Object.keys(pictures) as CardId[];
    Promise.all(ids.map((id) => Image.loadAsync(pictures[id][0]))).then(
      (all) => live && setRefs(Object.fromEntries(all.map((ref, i) => [ids[i], ref]))),
      // Without them the plain sources still work, only a little later.
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);
  return (id: CardId): Picture => refs[id] ?? pictures[id][0];
}
