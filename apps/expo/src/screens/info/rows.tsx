import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { colors, fonts, spacing } from '@/theme';

/** Lighter than whatever it lies on, so it works on the page and on a sheet. */
const FILL = 'rgba(255,255,255,0.06)';
const FILL_PRESSED = 'rgba(255,255,255,0.07)';

type GroupProps = {
  title?: string;
  /** A line under the title. */
  note?: string;
  children: ReactNode;
};

/** Rows on one rounded panel, with a hairline between them. */
export function Group({ title, note, children }: GroupProps) {
  const rows = Children.toArray(children);
  return (
    <View>
      {title ? (
        <Text style={styles.groupTitle} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {note ? <Text style={styles.groupNote}>{note}</Text> : null}
      <View style={styles.panel}>
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 ? <View style={styles.line} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

/** What stands at the end of a row that can be pressed: out of the app, or further into it. */
const ends = {
  out: { sf: 'arrow.up.right', ion: 'arrow-up-outline' },
  in: { sf: 'chevron.right', ion: 'chevron-forward' },
} as const;

type RowProps = {
  title: string;
  /** A smaller line under the title. */
  detail?: string;
  /** Said at the far side of the row. */
  value?: string;
  end?: keyof typeof ends;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export function Row({ title, detail, value, end, leading, trailing, onPress, accessibilityLabel, accessibilityHint }: RowProps) {
  // Side by side there is no room for both once the system font is much larger.
  const stacked = useWindowDimensions().fontScale > 1.35;
  const body = (
    <>
      {leading}
      <View style={[styles.words, stacked && styles.wordsStacked]}>
        <View style={value && !stacked ? styles.fixed : styles.grow}>
          <Text style={styles.title}>{title}</Text>
          {detail ? <Text style={styles.detail}>{detail}</Text> : null}
        </View>
        {value ? (
          <Text style={[styles.value, stacked ? null : styles.valueBeside]} numberOfLines={stacked ? undefined : 1}>
            {value}
          </Text>
        ) : null}
      </View>
      {trailing}
      {end ? <Icon {...ends[end]} size={13} color={colors.textSecondary} weight="semibold" /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={end === 'out' ? 'link' : 'button'}
      accessibilityLabel={accessibilityLabel ?? [title, detail, value].filter(Boolean).join(', ')}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  groupTitle: {
    color: colors.textSecondary,
    fontFamily: fonts.medium,
    fontSize: 14,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.sm,
  },
  groupNote: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.md,
  },
  panel: {
    backgroundColor: FILL,
    borderRadius: 22,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  line: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  row: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
  },
  pressed: {
    backgroundColor: FILL_PRESSED,
  },
  words: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  wordsStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 2,
  },
  fixed: {
    flexShrink: 0,
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  detail: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 1,
  },
  value: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  valueBeside: {
    flex: 1,
    textAlign: 'right',
  },
});
