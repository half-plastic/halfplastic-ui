import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { FloatingHomeButton } from '@/components/floating-home-button';
import { demoScreens } from '@/demos/registry';
import { colors, fonts } from '@/theme';

export default function DemoRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const Screen = slug ? demoScreens[slug] : undefined;

  return (
    <View style={styles.root}>
      {Screen ? (
        <Screen />
      ) : (
        <View style={styles.missing}>
          <Text style={styles.missingText}>No demo called “{slug}” yet.</Text>
        </View>
      )}
      <FloatingHomeButton />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  missingText: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
});
