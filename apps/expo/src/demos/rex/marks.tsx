import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ColorValue } from 'react-native';

import type { Pane, Program } from './model';
import type { Scheme } from './theme';

/** The projects' own marks, cut to white so they can take any colour (assets/rex/SOURCES.md). */
const MARKS: Record<Program, { source: number; ratio: number; height: number; chip: number }> = {
  shell: { source: require('@/assets/rex/prompt.webp'), ratio: 56 / 42, height: 0.4, chip: 9 },
  neovim: { source: require('@/assets/rex/neovim.webp'), ratio: 54 / 66, height: 0.62, chip: 13 },
  claude: { source: require('@/assets/rex/claude.webp'), ratio: 1, height: 0.62, chip: 13 },
  codex: { source: require('@/assets/rex/openai.webp'), ratio: 1, height: 0.66, chip: 13 },
  git: { source: require('@/assets/rex/git.webp'), ratio: 1, height: 0.62, chip: 13 },
};

const TILES: Record<Program, { from: string; to: string; mark?: string }> = {
  shell: { from: '#3C3D45', to: '#26272D', mark: '#6BE07A' },
  neovim: { from: '#35AEE2', to: '#0088C7' },
  claude: { from: '#EE7650', to: '#D9532C' },
  codex: { from: '#FFFFFF', to: '#EDEDEF', mark: '#17181A' },
  git: { from: '#55C868', to: '#2FA646' },
};

/** The bare mark, for the strip of panes. */
export function Mark({ program, color }: { program: Program; color: ColorValue }) {
  const { source, ratio, chip } = MARKS[program];
  return <Image source={source} tintColor={color as string} style={{ height: chip, width: chip * ratio }} contentFit="contain" />;
}

/** A program as a little landscape app icon. */
function Tile({ program, width, scheme }: { program: Program; width: number; scheme: Scheme }) {
  const { source, ratio, height: part } = MARKS[program];
  const { from, to, mark } = TILES[program];
  const height = width * 0.79;
  const h = height * part;
  const radius = width * 0.24;
  return (
    <View style={[{ width, height, borderRadius: radius }, styles.tile, scheme === 'light' && styles.lifted]}>
      <LinearGradient colors={[from, to]} style={[StyleSheet.absoluteFill, { borderRadius: radius }, styles.face]} />
      <Image source={source} tintColor={mark} style={{ height: h, width: h * ratio }} contentFit="contain" />
    </View>
  );
}

type StackProps = {
  panes: Pane[];
  active: number;
  scheme: Scheme;
  /** `up`: the others peep out over the top. `side`: they are dealt out to the right. */
  deal?: 'up' | 'side';
  width?: number;
};

/** A tab's icon: the program you are in, with the tab's other panes behind it. */
export function TileStack({ panes, active, scheme, deal = 'up', width = 32.5 }: StackProps) {
  const front = panes[active] ?? panes[0];
  const behind = panes.filter((p) => p !== front).slice(0, 2);
  const side = deal === 'side';
  return (
    <View style={{ width, height: width * 0.79 }}>
      {behind
        .map((p, i) => (
          <View
            key={p.id}
            style={[
              StyleSheet.absoluteFill,
              { transform: side ? [{ translateX: 6 + i * 5 }, { rotate: `${3 + i * 3}deg` }, { scale: 0.88 }] : [{ translateY: -5.4 - i * 3 }, { scale: 0.86 - i * 0.08 }] },
            ]}>
            <Tile program={p.program} width={width} scheme={scheme} />
          </View>
        ))
        .reverse()}
      <View style={[StyleSheet.absoluteFill, side && behind.length > 0 && styles.tilted]}>
        <Tile program={front.program} width={width} scheme={scheme} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', borderCurve: 'continuous' },
  face: { borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.28)' },
  /** On a pale card a tile stands on a white edge of its own. */
  lifted: { outlineWidth: 1.5, outlineColor: '#FFFFFF', boxShadow: '0 0.5px 2px 0.5px rgba(0,0,0,0.18)' },
  tilted: { transform: [{ rotate: '-5deg' }] },
});
