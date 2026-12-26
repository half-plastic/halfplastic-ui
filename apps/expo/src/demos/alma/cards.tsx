import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { al, CARD_H, CARD_W, serif, type Action } from './theme';

/** One of the three things the action button can do, as a small tilted card. */
export function ActionCard({ action }: { action: Action }) {
  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Icon sf="info.circle.fill" ion="information-circle" size={15} color="#C4C3C0" />
      </View>
      <Text style={styles.emoji}>{action.emoji}</Text>
      <Text style={styles.title}>{action.title}</Text>
      {action.soon ? (
        <LinearGradient colors={['#F7CF45', '#EDB21C']} style={styles.soon}>
          <Text style={styles.soonText}>Coming Soon</Text>
        </LinearGradient>
      ) : null}
    </View>
  );
}

/** The same card, opened up to explain itself. Key words sit in little pills with their emoji. */
export function Explainer({ action, onClose }: { action: Action; onClose: () => void }) {
  return (
    <View style={styles.sheet}>
      <View style={styles.heading}>
        <Text style={styles.headingEmoji}>{action.emoji}</Text>
        <Text style={styles.headingText}>{action.title.replace('\n', ' ')}</Text>
      </View>
      <View style={styles.copy}>
        {action.copy.flatMap((bit, i) =>
          typeof bit === 'string'
            ? bit.split(' ').map((word, j) => (
                <Text key={`${i}-${j}`} style={styles.word}>
                  {word}
                </Text>
              ))
            : [
                <View key={i} style={styles.chip}>
                  <Text style={styles.chipText}>{bit.chip}</Text>
                  <Text style={styles.chipEmoji}>{bit.emoji}</Text>
                </View>,
              ],
        )}
      </View>
      <Pressable style={styles.close} onPress={onClose} hitSlop={14} accessibilityRole="button" accessibilityLabel="Close">
        <Icon sf="xmark" ion="close" size={15} color={al.ink} weight="bold" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: al.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8 22 rgba(90,90,70,0.1), 0 1 2 rgba(90,90,70,0.06)',
  },
  info: {
    position: 'absolute',
    top: 13,
    right: 13,
  },
  emoji: {
    fontSize: 25,
    marginBottom: 5,
  },
  title: {
    color: al.ink,
    fontFamily: serif,
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '700',
    textAlign: 'center',
  },
  soon: {
    marginTop: 7,
    height: 17,
    paddingHorizontal: 8,
    borderRadius: 6,
    justifyContent: 'center',
  },
  soonText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  sheet: {
    flex: 1,
    borderRadius: 30,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(241,240,238,0.96)',
    alignItems: 'center',
    paddingTop: 24,
    paddingHorizontal: 22,
    boxShadow: '0 12 34 rgba(90,90,70,0.12)',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headingEmoji: {
    fontSize: 24,
  },
  headingText: {
    color: al.ink,
    fontFamily: serif,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  copy: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: 5.5,
  },
  word: {
    height: 37,
    lineHeight: 37,
    color: al.text,
    fontSize: 18.5,
  },
  chip: {
    height: 29,
    marginHorizontal: 5,
    paddingHorizontal: 9,
    borderRadius: 11,
    borderCurve: 'continuous',
    backgroundColor: '#F6F5F3',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    boxShadow: '0 1 3 rgba(0,0,0,0.07)',
  },
  chipText: {
    color: al.ink,
    fontSize: 18,
    fontWeight: '600',
  },
  chipEmoji: {
    fontSize: 15,
  },
  close: {
    position: 'absolute',
    bottom: 28,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
