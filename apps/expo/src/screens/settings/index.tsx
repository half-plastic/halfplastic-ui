import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { GitHubMark } from '@/components/github-mark';
import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Wordmark } from '@/components/wordmark';
import { creditFor } from '@/data/credits';
import { demos, type Demo } from '@/data/demos';
import { project } from '@/data/project';
import { openApp, openMail, openPage } from '@/screens/info/links';
import { Group, Row } from '@/screens/info/rows';
import { colors, fonts, spacing } from '@/theme';
import { hintsOff, homeMet, useFlag } from '@/utils/flags';
import { Toggle } from './toggle';

/** The first animation of every app, by the app's name. */
const apps: Demo[] = demos
  .filter((d, i) => demos.findIndex((other) => other.app === d.app) === i)
  .sort((a, b) => a.app.toLowerCase().localeCompare(b.app.toLowerCase()));

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function Settings() {
  const insets = useSafeAreaInsets();
  const hints = !useFlag(hintsOff);
  const met = useFlag(homeMet);
  const version = Constants.expoConfig?.version;
  const { repo, site, email } = project;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.bar, { paddingTop: insets.top }]}>
        <View style={styles.barRow}>
          <PressableScale onPress={goBack} hitSlop={6} accessibilityRole="button" accessibilityLabel="Back">
            <GlassSurface style={styles.back} interactive>
              <Icon sf="chevron.left" ion="chevron-back" size={19} color={colors.text} weight="semibold" />
            </GlassSurface>
          </PressableScale>
          <Text style={styles.barTitle} accessibilityRole="header" maxFontSizeMultiplier={1.4}>
            Settings
          </Text>
          <View style={styles.back} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        indicatorStyle="white">
        <View style={styles.project}>
          <Wordmark size={34} />
          <Text style={styles.what}>A gallery of {demos.length} animations from real apps, rebuilt in React Native.</Text>
          {version ? <Text style={styles.version}>Version {version}</Text> : null}
          {repo ? (
            <PressableScale
              onPress={() => openApp(repo)}
              accessibilityRole="link"
              accessibilityLabel="View on GitHub"
              style={styles.github}>
              <GitHubMark size={26} color={colors.background} />
              <Text style={styles.githubText} maxFontSizeMultiplier={1.4}>
                View on GitHub
              </Text>
              <Icon sf="arrow.up.right" ion="open-outline" size={15} color={colors.background} weight="semibold" />
            </PressableScale>
          ) : null}
        </View>

        <Group title="Animations">
          <Row
            title="Show hints"
            detail="Short notes on what to try"
            trailing={<Toggle label="Show hints" value={hints} onChange={(on) => hintsOff.set(!on)} />}
          />
          {met ? (
            <Row
              title="Show the home button introduction again"
              onPress={() => homeMet.set(false)}
              trailing={<Icon sf="arrow.counterclockwise" ion="refresh" size={17} color={colors.textSecondary} weight="medium" />}
            />
          ) : (
            <Row
              title="Home button introduction"
              detail="Shows at the next animation you open"
              trailing={<Icon sf="checkmark" ion="checkmark" size={17} color={colors.accent} weight="semibold" />}
            />
          )}
        </Group>

        <Group title="Links">
          <Row
            leading={<Icon sf="globe" ion="globe-outline" size={20} color={colors.text} />}
            title="Website"
            value={site.replace('https://', '')}
            end="out"
            onPress={() => openPage(site)}
          />
          <Row
            leading={<Icon sf="questionmark.circle" ion="help-circle-outline" size={20} color={colors.text} />}
            title="Support"
            end="out"
            onPress={() => openMail(email)}
          />
          {repo ? (
            <Row
              leading={<Icon sf="ladybug" ion="bug-outline" size={20} color={colors.text} />}
              title="Report a bug"
              end="out"
              onPress={() => openApp(`${repo}/issues`)}
            />
          ) : null}
        </Group>

        <Group title="Legal">
          <Row title="Privacy policy" end="out" onPress={() => openPage(`${site}/privacy/`)} />
          <Row title="Terms" end="out" onPress={() => openPage(`${site}/terms/`)} />
          {repo ? (
            <Row title="Picture credits" end="out" onPress={() => openApp(`${repo}/blob/main/docs/credits.md`)} />
          ) : null}
        </Group>

        <Group title="Inspiration">
          <Row title="Make It Animated" value="makeitanimated.dev" end="out" onPress={() => openPage('https://makeitanimated.dev/')} />
          <Row title="rnmotion" value="rnmotion.dev" end="out" onPress={() => openPage('https://rnmotion.dev/')} />
        </Group>

        <Group
          title="Credits"
          note="The apps these animations were studied from. Names and pictures belong to their owners, and the gallery is not affiliated with them.">
          {apps.map((demo) => {
            const credit = creditFor(demo.app);
            return (
              <Row
                key={demo.app}
                title={demo.app}
                detail={credit ? `by ${credit.by}` : 'Maker not known yet'}
                leading={<AppIcon icon={demo.icon} size={36} />}
                end="in"
                onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: demo.slug } })}
              />
            );
          })}
        </Group>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  barRow: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  barTitle: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 18,
  },
  content: {
    paddingTop: spacing.xl,
    paddingHorizontal: 20,
    gap: 28,
  },
  project: {
    paddingHorizontal: spacing.xs,
    gap: 6,
  },
  what: {
    color: 'rgba(245,245,242,0.82)',
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  github: {
    height: 58,
    marginTop: spacing.md,
    // Out to the edges of the panels below.
    marginHorizontal: -spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: colors.text,
  },
  githubText: {
    color: colors.background,
    fontFamily: fonts.semibold,
    fontSize: 18,
  },
  version: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
});
