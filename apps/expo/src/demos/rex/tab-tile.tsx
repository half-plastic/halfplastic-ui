import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { clamp, interpolate, useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { GesturePressable } from '@/components/pressable';
import type { Camera, Rect } from './camera';
import { Chips } from './chips';
import { TileStack } from './marks';
import { titleOf, type Tab } from './model';
import { PaneView } from './pane-view';
import { metrics, usePalette } from './theme';

type Props = {
  tab: Tab;
  /** Its place in the overview, on which page, and how far that page is scrolled. */
  rect: Rect;
  page: number;
  scroll: SharedValue<number>;
  camera: Camera;
  keyboard: SharedValue<number>;
  width: number;
  height: number;
  inset: number;
  selected: boolean;
  /** Fills the screen: takes taps and scrolls. */
  live: boolean;
  typing: boolean;
  onOpen: (tab: Tab, rect: Rect, page: number, scroll: number) => void;
  onType: () => void;
  onPane: (index: number) => void;
  onAdd: () => void;
};

/** Ring: the gap around a selected thumbnail and the line outside it, in points at rest. */
const GAP = 4;
const RING = 2.6;

/**
 * One tab, at every size from thumbnail to full screen. It is always laid out
 * as wide as the screen and only scaled; on the way down it gets shorter, its
 * corners round off, and the empty strip under the header slides out of view.
 */
export const TabTile = memo(function TabTile(props: Props) {
  const { tab, rect, page, scroll, camera, keyboard, width, height, inset, selected, live, typing, onOpen, onType, onPane, onAdd } = props;
  const palette = usePalette();
  const { zoom, focus } = camera;
  const { slide } = tab;

  const at = useDerivedValue(() => {
    const p = zoom.get();
    const f = focus.get();
    const k = interpolate(p, [0, 1], [width / f.w, 1]);
    return {
      x: f.x * p + (rect.x - f.x) * k + (page - camera.page.get()) * width * k,
      y: f.y * p + (rect.y - scroll.get() - f.y) * k,
      w: rect.w * k,
    };
  });

  const rest = rect.w / width;
  const place = useAnimatedStyle(() => {
    const { x, y, w } = at.get();
    return {
      height: interpolate(zoom.get(), [0, 1], [height, width * metrics.ratio]),
      transform: [{ translateX: x }, { translateY: y }, { scale: w / width }],
    };
  });
  const corner = width * metrics.corner;
  const clip = useAnimatedStyle(() => ({ borderRadius: corner * clamp(zoom.get(), 0, 1) }));
  const gap = useAnimatedStyle(() => {
    const p = clamp(zoom.get(), 0, 1);
    const out = ((GAP + 1) / rest) * p;
    return { top: -out, left: -out, right: -out, bottom: -out, borderRadius: corner * p + out, opacity: clamp(p / 0.5, 0, 1) };
  });
  const ring = useAnimatedStyle(() => {
    const p = clamp(zoom.get(), 0, 1);
    const out = ((GAP + RING) / rest) * p;
    return { top: -out, left: -out, right: -out, bottom: -out, borderRadius: corner * p + out, borderWidth: RING / rest, opacity: clamp((p - 0.15) / 0.5, 0, 1) };
  });
  const raise = inset + metrics.textTop - 34.5;
  const content = useAnimatedStyle(() => ({ transform: [{ translateY: -raise * zoom.get() }] }));
  const panes = useAnimatedStyle(() => ({ transform: [{ translateX: -slide.get() * width }] }));
  const shade = useAnimatedStyle(() => ({ opacity: clamp(zoom.get(), 0, 1) }));
  const caption = useAnimatedStyle(() => {
    const { x, y, w } = at.get();
    const p = clamp(zoom.get(), 0, 1);
    const tall = (interpolate(p, [0, 1], [height, width * metrics.ratio]) * w) / width;
    return { opacity: clamp((p - 0.12) / 0.6, 0, 1), transform: [{ translateX: x + 7 }, { translateY: y + tall + 11 }] };
  });

  const { name, path } = titleOf(tab);
  return (
    <>
      <Animated.View style={[styles.tile, { width, zIndex: selected ? 2 : 1 }, place]}>
        {selected && (
          <>
            <Animated.View style={[styles.gap, gap]} />
            <Animated.View style={[styles.ring, ring]} />
          </>
        )}
        <Animated.View style={[StyleSheet.absoluteFill, styles.clip, { backgroundColor: palette.term }, clip]}>
          <Animated.View style={[{ width, height }, content]}>
            <Animated.View style={[styles.row, { width: width * tab.panes.length }, panes]}>
              {tab.panes.map((pane, i) => (
                <PaneView
                  key={pane.id}
                  pane={pane}
                  width={width}
                  height={height}
                  inset={inset}
                  focused={typing && live && i === tab.active}
                  live={live}
                  keyboard={keyboard}
                  onPress={onType}
                />
              ))}
            </Animated.View>
            {selected && <Chips tab={tab} width={width} keyboard={keyboard} onPane={onPane} onAdd={onAdd} />}
          </Animated.View>
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shade]}>
            <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.09)']} start={{ x: 0.5, y: 0.6 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
            {!selected && <View style={[StyleSheet.absoluteFill, styles.dim]} />}
          </Animated.View>
          {!live && (
            <GesturePressable
              style={StyleSheet.absoluteFill}
              accessibilityRole="button"
              accessibilityLabel={`${name} ${path}`.trim()}
              accessibilityState={{ selected }}
              onPress={() => onOpen(tab, rect, page, scroll.get())}
            />
          )}
        </Animated.View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.caption, { width: rect.w - 12 }, caption]}>
        <TileStack panes={tab.panes} active={tab.active} scheme="dark" deal="side" width={27.5} />
        <Text numberOfLines={1} style={[styles.name, tab.panes.length > 1 && styles.beside, selected ? styles.nameOn : styles.nameOff]}>
          {name}
          {path !== '' && <Text style={selected ? styles.pathOn : styles.pathOff}> {path}</Text>}
        </Text>
      </Animated.View>
    </>
  );
});

const styles = StyleSheet.create({
  tile: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' },
  clip: { overflow: 'hidden', borderCurve: 'continuous' },
  row: { flexDirection: 'row' },
  gap: { position: 'absolute', backgroundColor: '#000', borderCurve: 'continuous' },
  ring: { position: 'absolute', borderColor: '#FFFFFF', borderCurve: 'continuous' },
  dim: { backgroundColor: 'rgba(0,0,0,0.17)' },
  caption: { position: 'absolute', left: 0, top: 0, zIndex: 3, height: 28, flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1, marginLeft: 11.5, fontSize: 16, letterSpacing: -0.2 },
  beside: { marginLeft: 17 },
  nameOn: { color: '#FFFFFF', fontWeight: '600' },
  nameOff: { color: '#9A9A9A' },
  pathOn: { color: '#7D7D7D', fontWeight: '400' },
  pathOff: { color: '#555555' },
});
