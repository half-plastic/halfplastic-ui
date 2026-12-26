import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Glass, RoundButton, SoftEdge } from './bits';
import { ME, MEETINGS, type Meeting } from './data';
import { colors, fonts, metrics, text } from './theme';

/** From one date to the next. */
const PITCH = 106.4;
const TILE = 43;
const HEADING = 76;

/** The list of meetings, opened a little way down, with one just gone under the header. */
export function Meetings({ ready, onAsk }: { ready: boolean; onAsk: () => void }) {
  const insets = useSafeAreaInsets();
  const top = insets.top + 61;
  return (
    <View style={styles.page}>
      <ScrollView
        style={StyleSheet.absoluteFill}
        contentInsetAdjustmentBehavior="never"
        contentOffset={{ x: 0, y: HEADING + PITCH }}
        indicatorStyle="black"
        scrollIndicatorInsets={{ top: 50, bottom: 80 }}
        contentContainerStyle={{ paddingTop: top, paddingBottom: insets.bottom + metrics.foot + metrics.bar + 8 }}>
        <Text style={styles.heading} accessibilityRole="header">
          My notes
        </Text>
        {MEETINGS.map((m) => (
          <Row key={m.id} meeting={m} />
        ))}
      </ScrollView>
      <SoftEdge side="top" height={insets.top + 52} ready={ready} />
      <SoftEdge side="bottom" height={insets.bottom + metrics.foot + metrics.bar + 16} ready={ready} />

      <View pointerEvents="box-none" style={[styles.header, { top: insets.top }]}>
        <RoundButton sf="folder" ion="folder-outline" label="Folders" icon={25} />
        <Glass interactive style={styles.tools}>
          <Slot sf="phone" ion="call-outline" label="Call" />
          <Slot sf="magnifyingglass" ion="search-outline" label="Search" />
          <Pressable accessibilityRole="button" accessibilityLabel="Your account" style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
            <Image source={ME.photo} style={styles.me} contentFit="cover" />
          </Pressable>
        </Glass>
      </View>

      <View pointerEvents="box-none" style={[styles.foot, { bottom: insets.bottom + metrics.foot }]}>
        <Pressable onPress={onAsk} accessibilityRole="button" accessibilityLabel="Ask anything" style={styles.askOuter}>
          <Glass interactive tint="rgba(255,255,255,0.9)" style={styles.ask}>
            <View pointerEvents="none" style={styles.askInside}>
              <View style={styles.bubble}>
                <Icon sf="message.fill" ion="chatbubble" size={25} color={colors.ink} />
              </View>
              <Text style={styles.askText}>Ask anything</Text>
            </View>
          </Glass>
        </Pressable>
        <RoundButton sf="plus" ion="add" label="New note" size={64} icon={19} weight="medium" tint={colors.lime} />
      </View>
    </View>
  );
}

function Slot({ sf, ion, label }: Pick<IconProps, 'sf' | 'ion'> & { label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
      <Icon sf={sf} ion={ion} size={24} color={colors.ink} />
    </Pressable>
  );
}

function Row({ meeting: m }: { meeting: Meeting }) {
  return (
    <View style={styles.day}>
      <Text style={[text.date, styles.date]}>{m.date}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${m.title}, ${m.date}, ${m.time}`}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        {'photo' in m.tile ? (
          <Image source={m.tile.photo} style={styles.tile} contentFit="cover" />
        ) : (
          <View style={[styles.tile, { backgroundColor: m.tile.color }]}>
            <Text style={styles.letter}>{m.tile.letter}</Text>
          </View>
        )}
        <View style={styles.words}>
          <Text style={text.title} numberOfLines={1}>
            {m.title}
          </Text>
          <Text style={text.sub} numberOfLines={1}>{`${m.time} • ${m.people} attendees`}</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { ...StyleSheet.absoluteFill, backgroundColor: colors.page },
  heading: { height: HEADING, paddingTop: 10, paddingLeft: 24, fontFamily: fonts.serif, fontSize: 28, lineHeight: 38, color: colors.ink },
  day: { height: PITCH },
  date: { position: 'absolute', left: 24, top: 0 },
  row: { position: 'absolute', top: 32, left: 20, right: 24, height: TILE, flexDirection: 'row' },
  pressed: { opacity: 0.45 },
  tile: { width: TILE, height: TILE, borderRadius: 11, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  letter: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 29, marginTop: 5, color: colors.ink },
  words: { flex: 1, marginLeft: 12, paddingTop: 3.5 },
  header: { position: 'absolute', left: metrics.margin, right: metrics.margin, flexDirection: 'row', justifyContent: 'space-between' },
  tools: { height: metrics.button, borderRadius: metrics.button / 2, flexDirection: 'row', paddingHorizontal: 3 },
  slot: { width: 45, height: metrics.button, alignItems: 'center', justifyContent: 'center' },
  me: { width: 29, height: 29, borderRadius: 14.5 },
  foot: { position: 'absolute', left: 24, right: 23, flexDirection: 'row', alignItems: 'center', gap: 10 },
  askOuter: { flex: 1, borderRadius: metrics.bar / 2, boxShadow: '0 6px 26px rgba(70,70,50,0.07)' },
  ask: { height: metrics.bar, borderRadius: metrics.bar / 2 },
  askInside: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  // The app's bubble has its tail on the right.
  bubble: { transform: [{ scaleX: -1 }] },
  askText: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 22, color: colors.ink },
});
