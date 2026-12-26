import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText, TextPath } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { KINDS, type Kind } from './data';
import { PIN, pl } from './theme';

const BOX = 116;

/** A pin's label: type bent round the top of the circle, cut out with a white border like a sticker. */
export function CurvedLabel({ kind, id, tilt }: { kind: Kind; id: string; tilt: number }) {
  const { label, size, arc } = KINDS[kind];
  // The baseline's circle: a gentle bend for short words, the pin's own for the long one.
  const cy = BOX / 2 + arc - 24;
  const d = `M${BOX / 2 - arc} ${cy}A${arc} ${arc} 0 0 1 ${BOX / 2 + arc} ${cy}`;
  const text = {
    fontSize: size,
    fontWeight: '800' as const,
    letterSpacing: size > 18 ? -0.9 : -0.4,
    textAnchor: 'middle' as const,
  };
  return (
    <View style={[styles.curved, { transform: [{ rotate: `${tilt}deg` }] }]} pointerEvents="none">
      <Svg width={BOX} height={BOX}>
        <Defs>
          <Path id={`arc-${id}`} d={d} />
        </Defs>
        <SvgText {...text} fill={pl.card} stroke={pl.card} strokeWidth={10} strokeLinejoin="round">
          <TextPath href={`#arc-${id}`} startOffset="50%">
            {label}
          </TextPath>
        </SvgText>
        <SvgText {...text} fill={pl.ink}>
          <TextPath href={`#arc-${id}`} startOffset="50%">
            {label}
          </TextPath>
        </SvgText>
      </Svg>
    </View>
  );
}

/** The big straight one on a card: the kind's badge and its name, cut out of the same white. */
export function Sticker({ kind, small = false }: { kind: Kind; small?: boolean }) {
  const { label, sf, ion } = KINDS[kind];
  const k = small ? 0.68 : 1;
  const h = 50 * k;
  const type = 32 * k;
  const w = 48 * k + label.length * type * 0.6 + 12 * k;
  const text = { x: 49 * k, y: h / 2 + type * 0.35, fontSize: type, fontWeight: '700' as const, letterSpacing: -1 * k };
  const c = h / 2;
  return (
    <View style={[small ? styles.shadowSmall : styles.shadow, { width: w, height: h }]} pointerEvents="none">
      <Svg width={w} height={h} style={styles.whole}>
        <Defs>
          <LinearGradient id="badge" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={small ? pl.badgeOff : pl.badge[0]} />
            <Stop offset="1" stopColor={small ? pl.badgeOff : pl.badge[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={c} cy={c} r={c - 1} fill={pl.card} />
        {/* Behind the letters, so nothing shows through the holes in an o or a p. */}
        <Rect x={54 * k} y={c - 5 * k} width={w - 70 * k} height={14 * k} fill={pl.card} />
        <SvgText {...text} fill={pl.card} stroke={pl.card} strokeWidth={13 * k} strokeLinejoin="round">
          {label}
        </SvgText>
        <Circle cx={c} cy={c} r={c - 6 * k} fill="url(#badge)" />
        <SvgText {...text} fill={small ? pl.badgeOff : pl.ink}>
          {label}
        </SvgText>
      </Svg>
      <View style={[styles.icon, { width: h, height: h }]}>
        <Icon sf={sf} ion={ion} size={21 * k} color="#FFFFFF" weight="semibold" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  curved: { position: 'absolute', left: (PIN - BOX) / 2, top: (PIN - BOX) / 2, width: BOX, height: BOX },
  // A shadow on a view without a background follows what is drawn in it.
  shadow: { shadowColor: '#000000', shadowOpacity: 0.24, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  shadowSmall: { shadowColor: '#000000', shadowOpacity: 0.16, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  whole: { overflow: 'visible' },
  icon: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
});
