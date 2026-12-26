import { StyleSheet, Text, View } from 'react-native';

import { Avatar, MaskedView } from './bits';

const SIZE = 36;
/** From one face to the next. */
const STEP = 24;
const GAP = 2;
/** Enough ring around the hole to cover the whole face. */
const REACH = SIZE + GAP * 2;

/**
 * The people going, each tucked behind the next. The gap between them is
 * really cut out of the face behind: a border painted in the page's colour
 * can't match a background that drifts, and lets a sliver of the face show
 * round its edge.
 */
export function Faces({ names, more }: { names: string[]; more: number }) {
  return (
    <View style={styles.row}>
      {names.map((name) => (
        <MaskedView key={name} style={styles.face} maskElement={<View style={styles.bite} />}>
          <Avatar name={name} size={SIZE} />
        </MaskedView>
      ))}
      <View style={styles.more}>
        <Text style={styles.moreText}>+{more}</Text>
      </View>
    </View>
  );
}

const HOLE = SIZE + GAP * 2;

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  face: { width: SIZE, height: SIZE, marginRight: STEP - SIZE },
  // A thick ring whose hole is where the next face goes.
  bite: {
    position: 'absolute',
    left: STEP - GAP - REACH,
    top: -GAP - REACH,
    width: HOLE + REACH * 2,
    height: HOLE + REACH * 2,
    borderRadius: HOLE / 2 + REACH,
    borderWidth: REACH,
    borderColor: '#000',
  },
  more: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  moreText: { color: 'rgba(255,255,255,0.82)', fontSize: 13, fontWeight: '500' },
});
