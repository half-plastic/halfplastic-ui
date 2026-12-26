import { StyleSheet, Text, View } from 'react-native';

import { sh } from './theme';

/** The invented store's painted sign. */
export function StoreSign() {
  return (
    <View accessible accessibilityLabel="Fernlow General Store, purveyors">
      <Text allowFontScaling={false} style={styles.sign}>
        <Text style={styles.big}>F</Text>ERNLOW GENERAL STOR<Text style={styles.big}>E</Text>
      </Text>
      <View style={styles.under}>
        <View style={styles.rule} />
        <Text allowFontScaling={false} style={styles.small}>
          PURVEYORS
        </Text>
        <View style={styles.rule} />
      </View>
    </View>
  );
}

export function StoreInitials() {
  return (
    <View style={styles.round}>
      <Text allowFontScaling={false} style={styles.initials}>
        FGS
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sign: { fontFamily: 'Shop-Sign', fontSize: 9.6, letterSpacing: 0.72, color: '#33322F', lineHeight: 15 },
  big: { fontSize: 14 },
  under: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: -3 },
  rule: { width: 17, height: 0.8, backgroundColor: '#6D6A63' },
  small: { fontFamily: 'Shop-Sign', fontSize: 4.8, letterSpacing: 1.2, color: '#55524C' },
  round: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F3F3F3', alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: 'Shop-Serif', fontSize: 17.5, letterSpacing: -0.5, color: sh.text },
});
