import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { project } from '@/data/project';
import { colors, fonts, spacing } from '@/theme';
import { openApp } from './links';

const MONO = process.env.EXPO_OS === 'ios' ? 'Menlo' : 'monospace';
const COPIED_FOR = 1800;

/** Where the animation's code is. Copies the folder; opens it on GitHub once there is an address. */
export function CodeRow({ slug }: { slug: string }) {
  const folder = project.folder(slug);
  const cut = folder.lastIndexOf('/') + 1;
  const { repo } = project;
  const [copies, setCopies] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copies) return;
    const timer = setTimeout(() => setCopied(false), COPIED_FOR);
    return () => clearTimeout(timer);
  }, [copies]);

  const copy = async () => {
    await Clipboard.setStringAsync(folder);
    setCopied(true);
    setCopies((n) => n + 1);
  };

  const path = (
    <Text style={styles.path}>
      {folder.slice(0, cut)}
      {'\n'}
      <Text style={styles.name}>{folder.slice(cut)}</Text>
    </Text>
  );
  const mark = (
    <View style={styles.copy}>
      <Text style={[styles.copyLabel, copied && styles.copied]} accessibilityLiveRegion="polite">
        {copied ? 'Copied' : 'Copy'}
      </Text>
      <Icon
        sf={copied ? 'checkmark' : 'doc.on.doc'}
        ion={copied ? 'checkmark' : 'copy-outline'}
        size={15}
        color={copied ? colors.accent : colors.textSecondary}
        weight="medium"
      />
    </View>
  );

  if (!repo) {
    return (
      <Pressable
        onPress={copy}
        accessibilityRole="button"
        accessibilityLabel={copied ? 'Copied' : `Copy the folder, ${folder}`}
        style={({ pressed }) => [styles.row, styles.whole, pressed && styles.pressed]}>
        <View style={styles.grow}>{path}</View>
        {mark}
      </Pressable>
    );
  }
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => openApp(`${repo}/tree/main/${folder}`)}
        accessibilityRole="link"
        accessibilityLabel={`Open the code on GitHub, ${folder}`}
        style={({ pressed }) => [styles.grow, styles.open, pressed && styles.pressed]}>
        {path}
      </Pressable>
      <Pressable
        onPress={copy}
        accessibilityRole="button"
        accessibilityLabel={copied ? 'Copied' : 'Copy the folder'}
        style={({ pressed }) => [styles.copyButton, pressed && styles.pressed]}>
        {mark}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  whole: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  grow: {
    flex: 1,
  },
  open: {
    paddingLeft: spacing.lg,
    paddingVertical: spacing.md,
  },
  copyButton: {
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  pressed: {
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  path: {
    color: colors.textSecondary,
    fontFamily: MONO,
    fontSize: 12,
    lineHeight: 19,
  },
  name: {
    color: colors.text,
    fontSize: 14,
  },
  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  copyLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  copied: {
    color: colors.accent,
  },
});
