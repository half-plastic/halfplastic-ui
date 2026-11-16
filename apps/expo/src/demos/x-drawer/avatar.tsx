import { StyleSheet, View } from 'react-native';

import { x } from './theme';

/** Placeholder avatar: a red dot in a dark ring. */
export function Avatar({ size }: { size: number }) {
  return (
    <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2 }]}>
      <View
        style={{
          width: size * 0.62,
          height: size * 0.62,
          borderRadius: size,
          backgroundColor: x.avatarDot,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    backgroundColor: x.avatarRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
