import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { dateOf, distance, lasting, span } from './data';
import { st } from './theme';

/** The date, as both later steps show it. */
export function DateRow({ day }: { day: number }) {
  const { weekday, short, date, year } = dateOf(day);
  return <Row sf="calendar" ion="calendar" text={`${weekday}, ${short} ${date}, ${year}`} value={distance(day)} />;
}

type RowProps = Pick<IconProps, 'sf' | 'ion'> & { text: string; value: string; line?: boolean; faded?: boolean; onPress?: () => void };

function Row({ sf, ion, text, value, line, faded, onPress }: RowProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`${text}, ${value}`}>
      <View style={[styles.icon, faded && styles.faded]}>
        <Icon sf={sf} ion={ion} size={26.5} color={st.accent} weight="medium" />
      </View>
      <T size={17} style={styles.text}>
        {text}
      </T>
      <T size={17} color={st.label}>
        {value}
      </T>
      <Icon sf="chevron.right" ion="chevron-forward" size={15.5} color={st.faint} weight="semibold" />
      {line && <View style={styles.line} />}
    </Pressable>
  );
}

type Props = { width: number; foot: number; day: number; start: number; length: number; color: string; onTime: () => void };

/** Step three: everything else there is to say about it. */
export function StepDetails({ foot, day, start, length, onTime }: Props) {
  const [alert, setAlert] = useState(false);
  const [sub, setSub] = useState('');
  const [ticked, setTicked] = useState(false);
  return (
    <KeyboardAwareScrollView bottomOffset={90} contentContainerStyle={{ paddingBottom: foot }} alwaysBounceVertical keyboardShouldPersistTaps="handled" indicatorStyle="black">
      <View style={[styles.card, styles.first]}>
        <DateRow day={day} />
        <Row sf="clock.fill" ion="time" text={span(start, length)} value={lasting(length)} line onPress={onTime} />
        <Row
          sf={alert ? 'bell.fill' : 'bell.slash.fill'}
          ion={alert ? 'notifications' : 'notifications-off'}
          text="1 Alert"
          value={alert ? 'On' : 'Nudge'}
          line
          faded={!alert}
          onPress={() => setAlert(!alert)}
        />
      </View>
      <View style={styles.chips}>
        <Chip label="Repeat" sf="arrow.triangle.2.circlepath" ion="repeat" ink="#5E5E62" tint={st.dot}>
          <View style={styles.pro}>
            <Icon sf="star.fill" ion="star" size={10} color={st.dot} />
            <T size={10.5} weight="bold" color={st.dot} style={styles.proText}>
              PRO
            </T>
          </View>
        </Chip>
        <Chip label="Participants" sf="person.2" ion="people-outline" ink="#000000" tint="#000000" />
      </View>
      <View style={[styles.card, styles.notes]}>
        <View style={styles.sub}>
          <Pressable onPress={() => setTicked(!ticked)} hitSlop={12} accessibilityRole="checkbox" accessibilityState={{ checked: ticked }} accessibilityLabel="Subtask done">
            <Icon sf={ticked ? 'checkmark.square' : 'square'} ion={ticked ? 'checkbox-outline' : 'square-outline'} size={24.4} color="#6E6E72" />
          </Pressable>
          <TextInput
            value={sub}
            onChangeText={setSub}
            placeholder="Add Subtask"
            placeholderTextColor={st.faint}
            keyboardAppearance="light"
            selectionColor={st.accent}
            allowFontScaling={false}
            style={styles.input}
          />
        </View>
        <View style={styles.rule} />
        <TextInput
          multiline
          placeholder={'Add notes, meeting links or phone numbers…'}
          placeholderTextColor={st.faint}
          keyboardAppearance="light"
          selectionColor={st.accent}
          allowFontScaling={false}
          style={styles.note}
        />
      </View>
    </KeyboardAwareScrollView>
  );
}

function Chip({ label, ink, tint, children, ...icon }: { label: string; ink: string; tint: string; children?: ReactNode } & Pick<IconProps, 'sf' | 'ion'>) {
  return (
    <Pressable style={({ pressed }) => [styles.chip, pressed && styles.dimmed]} accessibilityRole="button" accessibilityLabel={label}>
      <Icon {...icon} size={26} color={tint} />
      <T size={17} color={ink}>
        {label}
      </T>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, borderRadius: 27, borderCurve: 'continuous', backgroundColor: '#FFFFFF', overflow: 'hidden' },
  first: { marginTop: 28.6 },
  row: { height: 52, flexDirection: 'row', alignItems: 'center', paddingRight: 20, gap: 9 },
  pressed: { backgroundColor: 'rgba(0,0,0,0.04)' },
  dimmed: { opacity: 0.6 },
  icon: { width: 64, alignItems: 'center' },
  faded: { opacity: 0.5 },
  text: { flex: 1, marginLeft: -12.6 },
  line: { position: 'absolute', left: 60, right: 20, top: 0, height: 1, backgroundColor: st.hair },
  chips: { flexDirection: 'row', gap: 8, marginLeft: 20, marginTop: 12.4 },
  chip: { height: 44, borderRadius: 22, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 8.5, backgroundColor: '#FFFFFF' },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 21, borderRadius: 10.5, paddingHorizontal: 9, borderWidth: 1, borderColor: st.dot },
  proText: { letterSpacing: 0.4 },
  notes: { marginTop: 30, height: 190 },
  sub: { height: 53, flexDirection: 'row', alignItems: 'center', paddingLeft: 21.5, gap: 10.6 },
  input: { flex: 1, height: 53, fontSize: 17, color: '#000000', padding: 0 },
  rule: { height: 1, marginHorizontal: 20, backgroundColor: st.hair },
  note: { flex: 1, marginLeft: 23.5, marginRight: 100, paddingTop: 14, fontSize: 17, lineHeight: 22, color: '#000000', textAlignVertical: 'top' },
});
