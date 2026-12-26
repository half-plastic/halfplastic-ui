import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { GitHubMark } from '@/components/github-mark';
import { PressableScale } from '@/components/pressable-scale';
import { creditFor } from '@/data/credits';
import { demos } from '@/data/demos';
import { filtersOf } from '@/data/filters';
import { project } from '@/data/project';
import { colors, fonts, radius, spacing } from '@/theme';
import { CodeRow } from './code-row';
import { linkNames, openApp, openPage } from './links';
import { Group, Row } from './rows';

/** What a sheet pulled all the way up leaves free under the status bar. */
const SHEET_TOP = 10;

/** The description in short paragraphs, two sentences to each. */
function paragraphs(text: string) {
  const sentences = text.split(/(?<=[.?!])\s+(?=[A-Z])/);
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join(' '));
  return out;
}

/** Who made the original of an animation and where to find them, then what the animation is. */
export function Info({ slug }: { slug: string }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const leaving = useRef(false);
  const demo = demos.find((d) => d.slug === slug);

  if (!demo) {
    return (
      <View style={styles.missing}>
        <Text style={styles.paragraph}>There is no animation here.</Text>
      </View>
    );
  }

  const credit = creditFor(demo.app);

  const open = () => {
    if (leaving.current) return;
    leaving.current = true;
    const there = { pathname: '/demos/[slug]', params: { slug } } as const;
    if (!router.canGoBack()) {
      router.replace(there);
      return;
    }
    router.back();
    router.push(there);
  };

  return (
    // The sheet is as tall as this. It adds the bottom inset itself, and what doesn't fit scrolls.
    <View collapsable={false} style={{ maxHeight: height - insets.top - insets.bottom - SHEET_TOP }}>
      {/* react-native-screens stretches a scroll view over the whole sheet, button and all, if it is the first thing in it. */}
      <View collapsable={false} style={styles.first} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false} indicatorStyle="white">
        <View style={styles.header}>
          <AppIcon icon={demo.icon} size={58} tilt="-2deg" />
          <View style={styles.titles}>
            <Text style={styles.title} accessibilityRole="header">
              {demo.title}
            </Text>
            <Text style={styles.app}>{demo.app}</Text>
          </View>
        </View>

        <Group title="The original">
          {credit ? (
            <Row title={`by ${credit.by}`} detail={credit.about} />
          ) : (
            <Row title="Maker not known yet" detail={`Seen in ${demo.app}. A credit follows once it is certain.`} />
          )}
          {credit?.links.map((link) => (
            <Row
              key={link.url}
              title={linkNames[link.kind]}
              value={link.label}
              end="out"
              onPress={() => (link.kind === 'site' ? openPage(link.url) : openApp(link.url))}
            />
          ))}
        </Group>

        <View style={styles.about}>
          {paragraphs(demo.description).map((p) => (
            <Text key={p} style={styles.paragraph}>
              {p}
            </Text>
          ))}
          <View style={styles.labels}>
            {filtersOf(slug).map((f) => (
              <View key={f.id} style={styles.label}>
                <Text style={styles.labelText}>{f.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Group title="Code">
          {project.repo ? (
            <Row
              leading={<GitHubMark size={22} color={colors.text} />}
              title="View on GitHub"
              end="out"
              onPress={() => openApp(`${project.repo}/tree/main/${project.folder(slug)}`)}
            />
          ) : null}
          <CodeRow slug={slug} />
        </Group>

        <Text style={styles.study}>This is a study of the original, not affiliated with {demo.app}.</Text>
      </ScrollView>

      <View style={styles.footer}>
        <LinearGradient colors={['rgba(34,34,34,0)', colors.surface]} style={styles.fade} pointerEvents="none" />
        <PressableScale onPress={open} style={styles.open} accessibilityRole="button" accessibilityLabel={`Open the animation, ${demo.title}`}>
          <Text style={styles.openText}>Open animation</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const FADE = 24;

const styles = StyleSheet.create({
  first: {
    position: 'absolute',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    paddingTop: 34,
    paddingHorizontal: 20,
    paddingBottom: FADE,
    gap: spacing.xl,
  },
  missing: {
    padding: 48,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.2,
  },
  app: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  about: {
    gap: 10,
    paddingHorizontal: spacing.xs,
  },
  paragraph: {
    color: 'rgba(245,245,242,0.82)',
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  labels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: spacing.xs,
  },
  label: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  labelText: {
    color: colors.textSecondary,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  study: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -FADE,
    height: FADE,
  },
  open: {
    minHeight: 52,
    borderRadius: 26,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.accent,
  },
  openText: {
    color: colors.onAccent,
    fontFamily: fonts.semibold,
    fontSize: 17,
  },
});
