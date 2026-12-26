import { Blur, Canvas, Fill, Group, Paint, rect, Text, useFont, type SkFont } from '@shopify/react-native-skia';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import type { Fit } from './fit';
import { colors, fontFiles, fonts } from './theme';

/** Cap height over font size, in the display face. */
const CAP = 0.7;
const FONT = fontFiles[fonts.display];

const widthOf = (font: SkFont, text: string) => font.getGlyphWidths(font.getGlyphIDs(text)).reduce((a, b) => a + b, 0);

/** Under the clock the print goes out of focus, more so the higher up. The bands never move, so they are painted once. */
const BANDS = Array.from({ length: 13 }, (_, i) => ({ from: i * 4, to: i * 4 + 4, blur: 0.4 + 9 * ((12 - i) / 12) ** 1.4 }));

function Shade({ k }: { k: number }) {
  return <LinearGradient pointerEvents="none" colors={['rgba(16,16,18,0.62)', 'rgba(16,16,18,0.42)', 'rgba(16,16,18,0)']} locations={[0, 0.5, 1]} style={[styles.shade, { height: 66 * k }]} />;
}

const ROW = 150.4;
const LETTER = 139.7;
/** Points a second. */
const DRIFT = 8;

/** The name over and over, every other line drifting the other way. */
export function NameSheet({ name, fit }: { name: string; fit: Fit }) {
  const { width: W, height: H, k } = fit;
  const font = useFont(FONT, (LETTER / CAP) * k);
  const turn = useSharedValue(0);
  const period = font ? widthOf(font, name) + 14 * k : 0;

  useEffect(() => {
    if (!period) return;
    turn.set(0);
    turn.set(withRepeat(withTiming(1, { duration: (period / (DRIFT * k)) * 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [period, k, turn]);

  const rows = Math.ceil((H + 4 * k) / (ROW * k));
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.blue, overflow: 'hidden' }]}>
      {font &&
        Array.from({ length: rows }, (_, i) => (
          <NameRow key={i} index={i} name={name} font={font} period={period} width={W} k={k} turn={turn} />
        ))}
      <Shade k={k} />
    </View>
  );
}

type RowProps = { index: number; name: string; font: SkFont; period: number; width: number; k: number; turn: SharedValue<number> };

function NameRow({ index, name, font, period, width, k, turn }: RowProps) {
  const back = index % 2 === 0;
  const copies = Math.ceil(width / period) + 1;
  const line = LETTER * k;
  const style = useAnimatedStyle(() => {
    const at = (turn.get() + (back ? 0.12 : 0.06)) % 1;
    return { transform: [{ translateX: (back ? -at : at - 1) * period }] };
  });
  const words = Array.from({ length: copies }, (_, i) => <Text key={i} x={i * period} y={line} text={name} font={font} color={colors.ink} />);
  // The first line runs up under the clock.
  const over = 3.8 * k;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: (index * ROW - 3.8) * k, width: copies * period, height: line + 1 }, style]}>
      <Canvas style={{ width: copies * period, height: line + 1 }}>
        {index > 0 ? (
          words
        ) : (
          <>
            <Group clip={rect(0, 52 * k + over, copies * period, line)}>{words}</Group>
            {BANDS.map((b) => (
              <Group key={b.from} clip={rect(0, b.from * k + over - (b.from ? 0 : over), copies * period, (b.to - b.from) * k + (b.from ? 0 : over))}>
                <Group layer={<Paint><Blur blur={b.blur * k} mode="clamp" /></Paint>}>
                  <Fill color={colors.blue} />
                  {words}
                </Group>
              </Group>
            ))}
          </>
        )}
      </Canvas>
    </Animated.View>
  );
}

type Print = { text: string; cap: number; x: number; y: number };

/** One sheet of letters so large that only a few strokes fit. It never moves. */
export function GiantSheet({ ink, background, prints, turn = 0, fit }: { ink: string; background: string; prints: Print[]; turn?: number; fit: Fit }) {
  const { width: W, height: H, k } = fit;
  const font = useFont(FONT, 628 * k);
  const letters = useMemo(() => {
    if (!font) return null;
    return (
      // Set from the foot of the screen, so the strip under the torn pages is the same on every phone.
      <Group transform={[{ translateY: H - 874 * k }, { translateX: 125 * k }, { translateY: 850 * k }, { rotate: turn }, { translateX: -125 * k }, { translateY: -850 * k }]}>
        {prints.map((p, i) => (
          <Group key={i} transform={[{ translateX: p.x * k }, { translateY: p.y * k }, { scale: p.cap / 439.6 }]}>
            <Text x={0} y={0} text={p.text} font={font} color={ink} />
          </Group>
        ))}
      </Group>
    );
  }, [font, prints, ink, turn, H, k]);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: background }]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Group clip={rect(0, 52 * k, W, H)}>{letters}</Group>
        {BANDS.map((b) => (
          <Group key={b.from} clip={rect(0, b.from * k, W, (b.to - b.from) * k)}>
            <Group layer={<Paint><Blur blur={b.blur * k} mode="clamp" /></Paint>}>
              <Fill color={background} />
              {letters}
            </Group>
          </Group>
        ))}
      </Canvas>
      <Shade k={k} />
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { position: 'absolute', left: 0, right: 0, top: 0 },
});
