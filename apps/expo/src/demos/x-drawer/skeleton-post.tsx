import { StyleSheet, View } from 'react-native';

import { x } from './theme';

/** A timeline post with nothing loaded yet — just its shapes. */
export function SkeletonPost() {
  return (
    <View style={styles.post}>
      <View style={styles.avatar} />
      <View style={styles.body}>
        <View style={[styles.line, { width: '62%' }]} />
        <View style={[styles.line, { width: '50%' }]} />
        <View style={[styles.line, styles.gap, { width: '100%' }]} />
        <View style={[styles.line, { width: '83%' }]} />
        <View style={styles.media} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 16,
    paddingTop: 17,
    paddingBottom: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: x.separator,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: x.skeleton,
  },
  body: {
    flex: 1,
    gap: 8,
  },
  line: {
    height: 12,
    borderRadius: 6,
    backgroundColor: x.skeleton,
  },
  gap: {
    marginTop: 8,
  },
  media: {
    marginTop: 8,
    height: 160,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: x.skeleton,
  },
});
