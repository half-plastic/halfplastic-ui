import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { clamp, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import type { Camera } from './camera';
import { Glass, RoundButton } from './glass';
import { TileStack } from './marks';
import { Menu } from './menu';
import type { MenuProps } from './menu.types';
import { titleOf, type Tab } from './model';
import { metrics, palettes, usePalette, type Palette } from './theme';

const clear = (hex: string) => `${hex}00`;

/** The strip the text fades out under. It darkens with the backdrop. */
export function Scrim({ camera, inset }: { camera: Camera; inset: number }) {
  const { term } = usePalette();
  const { veil } = camera;
  const tall = inset + metrics.round + 24;
  const dark = useAnimatedStyle(() => ({ opacity: veil.get() }));
  const own = useAnimatedStyle(() => ({ opacity: 1 - veil.get() }));
  return (
    <View pointerEvents="none" style={[styles.scrim, { height: tall }]}>
      <Animated.View style={[StyleSheet.absoluteFill, own]}>
        <LinearGradient colors={[term, term, clear(term)]} locations={[0, 0.72, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, dark]}>
        <LinearGradient colors={['#000000', '#000000E6', '#00000000']} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

type Props = {
  tab: Tab;
  session: string;
  camera: Camera;
  push: SharedValue<number>;
  /** The page is coming in under a header that is already in place. */
  still: SharedValue<boolean>;
  width: number;
  inset: number;
  /** Over the black of the overview. */
  over: boolean;
  groups: MenuProps['groups'];
  onBack: () => void;
  onTitle: () => void;
};

/** Back, the tab and its session, and more. It stays put while everything under it zooms. */
export function Header({ tab, session, camera, push, still, width, inset, over, groups, onBack, onTitle }: Props) {
  const own = usePalette();
  const { veil } = camera;
  const scheme = over ? 'dark' : own.scheme;
  const ink = palettes[scheme];

  const travel = useAnimatedStyle(() => {
    const p = push.get();
    return { transform: [{ translateX: p === 0 ? width : still.get() ? 0 : (1 - p) * width }] };
  });
  const appear = useAnimatedStyle(() => ({ opacity: still.get() ? clamp(push.get() * 2.5, 0, 1) : 1 }));
  const light = useAnimatedStyle(() => ({ opacity: interpolate(veil.get(), [0, 0.45], [1, 0], 'clamp') }));
  const dark = useAnimatedStyle(() => ({ opacity: interpolate(veil.get(), [0.35, 1], [0, 1], 'clamp') }));
  const chevron = useAnimatedStyle(() => ({ opacity: interpolate(veil.get(), [0, 0.5], [1, 0], 'clamp'), transform: [{ scale: 1 - veil.get() * 0.4 }] }));
  const cross = useAnimatedStyle(() => ({ opacity: interpolate(veil.get(), [0.4, 1], [0, 1], 'clamp'), transform: [{ scale: 0.6 + veil.get() * 0.4 }] }));

  return (
    <Animated.View pointerEvents="box-none" style={[styles.header, { top: inset }, travel]}>
      <RoundButton label={over ? 'Close overview' : 'Back'} scheme={scheme} onPress={onBack}>
        <Animated.View style={[styles.glyph, chevron]}>
          <Icon sf="chevron.left" ion="chevron-back" size={21} weight="semibold" color={ink.text} />
        </Animated.View>
        <Animated.View style={[styles.glyph, cross]}>
          <Icon sf="xmark" ion="close" size={20} weight="medium" color={ink.text} />
        </Animated.View>
      </RoundButton>
      <Animated.View style={[styles.fill, appear]}>
        <Pressable
          style={styles.title}
          onPress={onTitle}
          accessibilityRole="button"
          accessibilityLabel={`${titleOf(tab).name}, ${session}`}
          accessibilityHint={over ? 'Goes back to the terminal' : 'Shows every tab'}>
          <TileStack panes={tab.panes} active={tab.active} scheme={scheme} />
          <View style={styles.words}>
            <Animated.View style={light}>
              <Words tab={tab} session={session} palette={own} />
            </Animated.View>
            <Animated.View accessible={false} style={[StyleSheet.absoluteFill, dark]}>
              <Words tab={tab} session={session} palette={palettes.dark} />
            </Animated.View>
          </View>
        </Pressable>
      </Animated.View>
      <Glass interactive scheme={scheme} style={styles.more}>
        <Menu label="More" groups={groups} width={metrics.round} height={metrics.round} scheme={scheme}>
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={23} weight="semibold" color={ink.text} />
        </Menu>
      </Glass>
    </Animated.View>
  );
}

function Words({ tab, session, palette }: { tab: Tab; session: string; palette: Palette }) {
  const { name, path } = titleOf(tab);
  return (
    <>
      <Text numberOfLines={1} style={[styles.name, { color: palette.text }]}>
        {name}
        {path !== '' && <Text style={[styles.path, { color: palette.path }]}> {path}</Text>}
      </Text>
      <View style={styles.under}>
        <Text numberOfLines={1} style={[styles.session, { color: palette.soft }]}>
          {session}
        </Text>
        <Icon sf="chevron.down" ion="chevron-down" size={10} weight="semibold" color={palette.soft} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scrim: { position: 'absolute', left: 0, right: 0, top: 0 },
  header: { position: 'absolute', left: 16, right: 16, height: metrics.round, flexDirection: 'row', alignItems: 'center' },
  fill: { flex: 1 },
  glyph: { position: 'absolute' },
  title: { height: metrics.round, marginLeft: 16.5, marginRight: 12, flexDirection: 'row', alignItems: 'center' },
  words: { flex: 1, marginLeft: 10.5, height: 38 },
  name: { fontSize: 15.5, lineHeight: 21, fontWeight: '600', letterSpacing: -0.15 },
  path: { fontWeight: '500' },
  under: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  session: { fontSize: 12.2, lineHeight: 15, flexShrink: 1 },
  more: { width: metrics.round, height: metrics.round, borderRadius: metrics.round / 2 },
});
