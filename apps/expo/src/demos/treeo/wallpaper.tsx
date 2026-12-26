import { Canvas, ColorMatrix, Group, Paint, Paragraph, Skia, type SkParagraph } from '@shopify/react-native-skia';
import { memo } from 'react';
import { View } from 'react-native';

/** The app's own header pattern: system emoji, drained of colour. Centre, size in points and lean in degrees. */
const EMOJI: [string, number, number, number, number][] = [
  ['🍕', 20, 34, 46, -20], ['🐶', 78, 26, 58, 0], ['✏️', 131, 16, 40, -30], ['🎬', 205, 2, 46, 0], ['🏀', 270, 14, 44, 0],
  ['❤️', 330, 22, 58, 0], ['🍻', 383, 26, 36, 0], ['🎅', 5, 82, 50, 0], ['🍔', 59, 86, 56, 0], ['💎', 114, 68, 45, 0],
  ['👻', 167, 74, 47, 0], ['🎮', 220, 66, 44, 0], ['👠', 273, 65, 47, 0], ['😂', 289, 46, 27, 0], ['😈', 329, 75, 37, 0],
  ['🍟', 378, 74, 52, 14], ['🌮', 30, 134, 48, 0], ['🤢', 110, 117, 47, 0], ['💩', 160, 124, 33, 0], ['🤡', 211, 126, 38, 0],
  ['🏆', 264, 114, 48, 0], ['🎟️', 330, 126, 64, 4], ['👩', 392, 128, 44, 0],
];

const GREY = [0.3, 0.59, 0.11, 0, 0, 0.3, 0.59, 0.11, 0, 0, 0.3, 0.59, 0.11, 0, 0, 0, 0, 0, 1, 0];

let glyphs: { paragraph: SkParagraph; width: number; height: number }[] | null = null;
function getGlyphs() {
  glyphs ??= EMOJI.map(([char, , , size]) => {
    const paragraph = Skia.ParagraphBuilder.Make({})
      .pushStyle({ fontFamilies: ['Apple Color Emoji', 'Noto Color Emoji'], fontSize: size * 1.04, color: Skia.Color('white') })
      .addText(char)
      .build();
    paragraph.layout(size * 2);
    return { paragraph, width: paragraph.getLongestLine(), height: paragraph.getHeight() };
  });
  return glyphs;
}

export const WALLPAPER = 150;

/** Drawn once, behind the header; nothing in it moves. */
export const Wallpaper = memo(function Wallpaper({ width }: { width: number }) {
  const all = getGlyphs();
  const side = (width - 402) / 2;
  return (
    <View style={{ width, height: WALLPAPER }} collapsable={false} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Canvas style={{ width, height: WALLPAPER }} colorSpace="srgb">
        <Group
          layer={
            <Paint opacity={0.11}>
              <ColorMatrix matrix={GREY} />
            </Paint>
          }>
          {EMOJI.map(([, x, y, , lean], i) => (
            <Group key={i} transform={[{ translateX: x + side }, { translateY: y }, { rotate: (lean * Math.PI) / 180 }]}>
              <Paragraph paragraph={all[i].paragraph} x={-all[i].width / 2} y={-all[i].height / 2} width={all[i].width + 4} />
            </Group>
          ))}
        </Group>
      </Canvas>
    </View>
  );
});
