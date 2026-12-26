import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Crease, Footer, Lines, Stamp, Tape, TornPage } from './bits';
import { PERSON, QUOTE } from './data';
import type { Fit } from './fit';
import { colors, fonts, settle } from './theme';

const FIRST = 1735;
const PER_LINE = 100;
const PER_LETTER = 28;

export function QuotePage({ fit, clock, onBack, onNext, onShare }: { fit: Fit; clock: SharedValue<number>; onBack: () => void; onNext: () => void; onShare: () => void }) {
  const { k, y, width: W } = fit;
  const top = y(250.6);
  const last = QUOTE.lines.length - 1;
  return (
    <TornPage foot={require('@/assets/granola-crunched/tear-quote.webp')} fit={fit}>
      <Stamp clock={clock} at={1525} tau={75} style={StyleSheet.absoluteFill}>
        <View style={{ position: 'absolute', left: 15 * k, top, width: 372 * k, height: 334.8 * k, backgroundColor: colors.quoteCard }} />
        <Crease at={top} from={0} length={W} />
        <Crease at={top + 334.8 * k} from={0} length={W} />
      </Stamp>
      <Tape text={QUOTE.label} color={colors.limeTape} clock={clock} wipe={140} move={1035} size={20.1 * k} spacing={-0.45 * k} big={{ x: 31 * k, y: y(384), width: 340 * k, height: 41 * k }} small={{ x: 31.5 * k, y: top + 14.6 * k, scale: 0.665 }} />
      <Stamp clock={clock} at={2085} tau={90} from={0.94} style={{ position: 'absolute', left: 30.5 * k, top: top + 59.5 * k, width: 66 * k, height: 57.4 * k }}>
        <Image source={require('@/assets/granola-crunched/quote.webp')} style={{ flex: 1 }} contentFit="contain" accessible={false} />
      </Stamp>
      <View accessible accessibilityLabel={`“${QUOTE.lines.join(' ')}” ${PERSON}`} style={{ position: 'absolute', left: 106.4 * k, top: top + 57 * k }}>
        {QUOTE.lines.map((line, i) => (
          <View key={line} style={[styles.line, { height: 28.8 * k }]}>
            <View style={[styles.line, styles.mask, { height: 36.5 * k }]}>
              {Array.from(line).map((c, j) => (
                <Letter key={j} c={c} clock={clock} at={FIRST + i * PER_LINE + j * PER_LETTER} k={k} />
              ))}
            </View>
            {i === last && (
              <Stamp clock={clock} at={2085} tau={90}>
                <Text allowFontScaling={false} style={{ fontFamily: fonts.serif, fontSize: 29.4 * k, lineHeight: 36 * k, color: colors.ink }}>
                  ”
                </Text>
              </Stamp>
            )}
          </View>
        ))}
      </View>
      <Stamp clock={clock} at={1985} tau={95} rise={9 * k} style={{ position: 'absolute', left: 31.5 * k, top: top + 222.5 * k }}>
        <Text allowFontScaling={false} style={{ fontFamily: fonts.sans, fontSize: 18.6 * k, lineHeight: 25 * k, letterSpacing: -0.35 * k, color: colors.ink }}>
          {`— ${PERSON}`}
        </Text>
        <Lines lines={QUOTE.about} style={{ marginTop: 11.6 * k, fontFamily: fonts.sans, fontSize: 15.3 * k, lineHeight: 20.1 * k, letterSpacing: -0.5 * k, color: colors.ink }} />
      </Stamp>
      <Footer fit={fit} clock={clock} times={[1950, 1885, 1950]} how="part" onBack={onBack} onNext={onNext} onShare={onShare} />
    </TornPage>
  );
}

/** Comes up out of its line. */
function Letter({ c, clock, at, k }: { c: string; clock: SharedValue<number>; at: number; k: number }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - settle(clock.get(), at, 88)) * 36.5 * k }] }));
  return (
    <Animated.Text allowFontScaling={false} style={[{ fontFamily: fonts.serif, fontSize: 29.4 * k, lineHeight: 36 * k, letterSpacing: -0.68 * k, color: colors.ink }, style]}>
      {c === ' ' ? '\u00A0' : c}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row' },
  mask: { overflow: 'hidden' },
});
