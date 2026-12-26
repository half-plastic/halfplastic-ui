import { makeImageFromView, type SkImage } from '@shopify/react-native-skia';
import { useFonts } from 'expo-font';
import { router } from 'expo-router';
import { setStatusBarStyle, StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolateColor, useAnimatedReaction, useAnimatedStyle } from 'react-native-reanimated';
import { captureRef } from 'react-native-view-shot';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { useBook } from './book';
import { CoverBlank, CoverFoot, CoverTop, StickerOver } from './cover';
import { NAME, PERSON } from './data';
import { useFit } from './fit';
import { Flap } from './flap';
import { GiftCard } from './gift';
import { GiantSheet, NameSheet } from './letters';
import { NumbersPage } from './numbers';
import { QuotePage } from './quote';
import { Sheet } from './sheet';
import { colors, fontFiles, SHEET } from './theme';

const showClock = (light: boolean) => setStatusBarStyle(light ? 'light' : 'dark', true);
const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

// Cropped so that the strip under the torn pages is what it is in the app.
const CORAL_PRINTS = [
  { text: 'RCH', cap: 439.6, x: -100, y: 2 },
  { text: 'CRUN', cap: 439.6, x: -356, y: 476 },
  { text: 'NH', cap: 439.6, x: -86, y: 950 },
];
const LIME_PRINTS = [
  { text: 'NCHED', cap: 300, x: -190, y: 36 },
  { text: 'CRUNCH', cap: 300, x: -330, y: 360 },
  { text: 'HEDCR', cap: 300, x: -120, y: 684 },
  { text: 'H', cap: 300, x: -52, y: 1012 },
];

/**
 * A year in review made of paper: a stack of seven sheets, each torn off to
 * show the next (`theme.ts` lists them). `book.ts` keeps the stack and the
 * one fold that moves, `sheet.tsx` cuts the live page off at the fold, and
 * `flap.tsx` draws what has been turned over.
 */
export function GranolaCrunchedScreen() {
  const fit = useFit();
  const { k } = fit;
  const [ready] = useFonts(fontFiles);
  const { book, front, open, turn, pan, printed } = useBook(fit);
  const { clocks, top } = book;

  const print = useRef<ComponentRef<typeof View>>(null);
  const page = useRef<ComponentRef<typeof View>>(null);
  const [ink, setInk] = useState<SkImage | null>(null);
  const [sticker, setSticker] = useState(false);

  // Give the push a moment to land, then let the cover assemble itself.
  useEffect(() => {
    if (!ready || !sticker) return;
    const start = setTimeout(open, 350);
    // By now the sticker has been put on: this is what shows through the paper.
    const shot = setTimeout(() => {
      makeImageFromView(print as unknown as RefObject<number>).then(setInk, () => {});
    }, 1250);
    return () => {
      clearTimeout(start);
      clearTimeout(shot);
    };
  }, [ready, sticker, open]);

  useAnimatedReaction(
    () => printed.get() > 0.5,
    (light, before) => {
      if (light !== before) scheduleOnRN(showClock, light);
    },
  );

  const share = useCallback(async () => {
    const message = `${PERSON}’s 2026, Crunched`;
    try {
      const uri = await captureRef(page, { format: 'png', result: 'tmpfile' });
      await Share.share({ url: uri.startsWith('file:') ? uri : `file://${uri}`, message });
    } catch {
      Share.share({ message }).catch(() => {});
    }
  }, []);

  const go = useMemo(
    () => ({
      crunch: () => turn(SHEET.lower, 1),
      gift: () => turn(SHEET.gift, 1),
      numbersBack: () => turn(SHEET.numbers, -1),
      numbersNext: () => turn(SHEET.numbers, 1),
      quoteBack: () => turn(SHEET.quote, -1),
      quoteNext: () => turn(SHEET.quote, 1),
    }),
    [turn],
  );

  const close = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(printed.get(), [0, 1], ['rgba(226,228,232,0.62)', 'rgba(146,150,158,0.62)']),
  }));

  if (!ready) return <View style={styles.root} />;
  const is = (i: number) => front === i;

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.root}>
        <StatusBar style="dark" />
        <View ref={page} collapsable={false} style={StyleSheet.absoluteFill}>
          <CoverBlank fit={fit} />
          <Sheet index={SHEET.lime} book={book} fit={fit} front={is(SHEET.lime)}>
            <GiantSheet fit={fit} background={colors.lime} ink={colors.ink} prints={LIME_PRINTS} turn={0.33} />
          </Sheet>
          <Sheet index={SHEET.quote} book={book} fit={fit} front={is(SHEET.quote)}>
            <QuotePage fit={fit} clock={clocks.quote} onBack={go.quoteBack} onNext={go.quoteNext} onShare={share} />
          </Sheet>
          <Sheet index={SHEET.coral} book={book} fit={fit} front={is(SHEET.coral)}>
            <GiantSheet fit={fit} background={colors.coral} ink={colors.ink} prints={CORAL_PRINTS} />
          </Sheet>
          <Sheet index={SHEET.numbers} book={book} fit={fit} front={is(SHEET.numbers)}>
            <NumbersPage fit={fit} clock={clocks.numbers} onBack={go.numbersBack} onNext={go.numbersNext} onShare={share} />
          </Sheet>
          <Sheet index={SHEET.gift} book={book} fit={fit} front={is(SHEET.gift)}>
            <NameSheet name={NAME} fit={fit} />
            <GiftCard fit={fit} clock={clocks.gift} onGo={go.gift} onClose={leave} />
          </Sheet>
          <Sheet index={SHEET.lower} book={book} fit={fit} front={is(SHEET.lower)}>
            <CoverFoot fit={fit} clock={clocks.cover} print={print} onSticker={() => setSticker(true)} onPress={go.crunch} />
          </Sheet>
          <Sheet index={SHEET.upper} book={book} fit={fit} front={is(SHEET.upper)}>
            <CoverTop fit={fit} clock={clocks.cover} />
          </Sheet>
          <Flap book={book} fit={fit} print={ink} />
          <StickerOver fit={fit} clock={clocks.cover} top={top} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} onPress={leave} style={({ pressed }) => [{ position: 'absolute', left: 14.7 * k, top: 77.8 * k, opacity: pressed ? 0.6 : 1 }]}>
          <Animated.View style={[styles.close, { width: 30 * k, height: 30 * k, borderRadius: 15 * k }, close]}>
            <Icon sf="xmark" ion="close" size={12.5 * k} weight="semibold" color="#1B1B1B" />
          </Animated.View>
        </Pressable>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream, overflow: 'hidden' },
  close: { alignItems: 'center', justifyContent: 'center' },
});
