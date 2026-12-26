import { Image } from 'expo-image';
import { Share, StyleSheet, Text, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Footer, Stamp, Tape, TornPage } from './bits';
import { NUMBERS } from './data';
import type { Fit } from './fit';
import { colors, fonts } from './theme';

const shareLine = (message: string) => {
  Share.share({ message }).catch(() => {});
};

/** The black dot after a number: that one line as something to send. */
function Send({ k, line }: { k: number; line: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Share: ${line}`} hitSlop={5} onPress={() => shareLine(`${line} #Crunched2026`)} style={({ pressed }) => [styles.send, { top: 1.6 * k, width: 24.2 * k, height: 24.2 * k, borderRadius: 13 * k }, pressed && { opacity: 0.7 }]}>
      <Icon sf="photo.badge.plus" ion="image-outline" size={14 * k} color="#F5F4F0" />
    </Pressable>
  );
}

function Glyph({ icon, k }: { icon: 'spiral' | 'clock' | 'calendar'; k: number }) {
  if (icon === 'spiral') {
    return <Image source={require('@/assets/granola-crunched/spiral.webp')} tintColor={colors.coral} style={{ width: 16.8 * k, height: 17.6 * k }} contentFit="contain" />;
  }
  return <Icon sf={icon} ion={icon === 'clock' ? 'time-outline' : 'calendar-outline'} size={18 * k} weight="medium" color={colors.coral} />;
}

export function NumbersPage({ fit, clock, onBack, onNext, onShare }: { fit: Fit; clock: SharedValue<number>; onBack: () => void; onNext: () => void; onShare: () => void }) {
  const { k, y } = fit;
  const slip = y(263);
  return (
    <TornPage foot={require('@/assets/granola-crunched/tear-numbers.webp')} folds fit={fit}>
      <Stamp clock={clock} at={1535} tau={78} from={0.95} style={{ position: 'absolute', left: 15.5 * k, top: slip, width: 371 * k, height: 175 * k }}>
        <Image source={require('@/assets/granola-crunched/slip.webp')} style={{ position: 'absolute', left: -12 * k, top: -12 * k, width: 395 * k, height: 199 * k }} contentFit="fill" />
        {NUMBERS.rows.map((r, i) => (
          <View key={r.value} style={[styles.row, { top: (22.6 + i * 33) * k, height: 32 * k }]}>
            <View style={{ width: 41.5 * k, paddingLeft: 7.5 * k, alignItems: 'center' }}>
              <Glyph icon={r.icon} k={k} />
            </View>
            <Text allowFontScaling={false} style={{ fontFamily: fonts.serif, fontSize: 27.5 * k, letterSpacing: -0.9 * k, color: colors.ink }}>
              {r.value}
              <Text style={{ fontSize: 16.6 * k, letterSpacing: -0.2 * k, color: colors.faint }}>{` ${r.unit}`}</Text>
            </Text>
            <View style={{ width: 7 * k, height: 1 }} />
            <Send k={k} line={`${r.value} ${r.unit}`} />
          </View>
        ))}
        <View style={[styles.row, { top: 130 * k, height: 26 * k }]}>
          <View style={{ width: 37 * k, paddingLeft: 9 * k, alignItems: 'center' }}>
            <Icon sf="asterisk" ion="medical" size={16 * k} weight="bold" color={colors.coral} />
          </View>
          <Text allowFontScaling={false} style={{ fontFamily: fonts.sans, fontSize: 14.6 * k, letterSpacing: -0.6 * k, color: colors.ink }}>
            {NUMBERS.met}
          </Text>
          <View style={{ width: 4 * k }} />
          <Send k={k} line={NUMBERS.met} />
        </View>
      </Stamp>
      <Tape text={NUMBERS.label} color={colors.coralTape} clock={clock} wipe={100} move={735} size={35.2 * k} spacing={-0.25 * k} big={{ x: 31.5 * k, y: y(369.4), width: 338.6 * k, height: 73.8 * k }} small={{ x: 15.2 * k, y: slip - 42.7 * k, scale: 0.3665 }} />
      <Stamp clock={clock} at={1770} tau={85} from={0.9} style={{ position: 'absolute', left: 9 * k, top: slip + 199 * k, width: 132 * k, height: 132 * k }}>
        <Image source={require('@/assets/granola-crunched/rosette.webp')} style={{ flex: 1 }} contentFit="contain" accessibilityLabel="Award ribbon" />
      </Stamp>
      <Footer fit={fit} clock={clock} times={[1600, 1640, 1722]} how="pop" onBack={onBack} onNext={onNext} onShare={onShare} />
    </TornPage>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', alignItems: 'center' },
  send: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink, boxShadow: '0 1px 3px rgba(0,0,0,0.2)' },
});
