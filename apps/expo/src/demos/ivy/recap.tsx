import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { MaskedView } from './masked';
import { ivy, outBack, outCubic, seg, type Day } from './theme';

type Recap = Extract<Day, { kind: 'recap' }>;

/**
 * Half a laurel wreath: leaves in pairs up a curved stem, each pair splayed
 * either side of it. Mirror it for the other half.
 */
const ARC = { cx: 40, cy: 28, r: 26 };
const STEM = [125, 235].map((deg) => {
  const t = (deg * Math.PI) / 180;
  return `${(ARC.cx + ARC.r * Math.cos(t)).toFixed(1)} ${(ARC.cy + ARC.r * Math.sin(t)).toFixed(1)}`;
});
const LEAVES = [132, 152, 172, 192, 212, 230].flatMap((deg, i) => {
  const t = (deg * Math.PI) / 180;
  const px = ARC.cx + ARC.r * Math.cos(t);
  const py = ARC.cy + ARC.r * Math.sin(t);
  // Up the stem is the tangent; each leaf leans 42° off it, one to each side.
  return (i === 5 ? [0] : [-42, 42]).map((lean) => {
    const a = Math.atan2(Math.cos(t), -Math.sin(t)) + (lean * Math.PI) / 180;
    const at = (along: number, across: number) =>
      `${(px + along * Math.cos(a) - across * Math.sin(a)).toFixed(1)} ${(py + along * Math.sin(a) + across * Math.cos(a)).toFixed(1)}`;
    return `M${at(0, 0)}Q${at(4.5, -4.6)} ${at(10.5, 0)}Q${at(4.5, 4.6)} ${at(0, 0)}Z`;
  });
});

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <View style={flip ? styles.flip : null}>
      <Svg width={29} height={42} viewBox="0 0 30 56">
        <Path d={`M${STEM[0]}A${ARC.r} ${ARC.r} 0 0 1 ${STEM[1]}`} stroke="#8D8782" strokeWidth={1.1} fill="none" strokeLinecap="round" />
        {LEAVES.map((d, i) => (
          <Path key={i} d={d} fill="#8D8782" />
        ))}
      </Svg>
    </View>
  );
}

/** The day in three numbers. It builds from the middle out: count, laurels, the rest. */
function Stats({ day, reveal }: { day: Recap; reveal: SharedValue<number> }) {
  const card = useAnimatedStyle(() => {
    const t = outCubic(seg(reveal.get(), 0.16, 0.42));
    return { opacity: t, transform: [{ scaleX: 0.7 + 0.3 * t }, { scaleY: 0.8 + 0.2 * t }] };
  });
  const count = useAnimatedStyle(() => {
    const t = seg(reveal.get(), 0.4, 0.58);
    return { opacity: t, transform: [{ scale: 0.6 + 0.4 * outBack(t) }] };
  });
  const left = useAnimatedStyle(() => {
    const t = outCubic(seg(reveal.get(), 0.56, 0.74));
    return { opacity: t, transform: [{ translateX: 16 * (1 - t) }, { scale: 0.7 + 0.3 * t }] };
  });
  const right = useAnimatedStyle(() => {
    const t = outCubic(seg(reveal.get(), 0.56, 0.74));
    return { opacity: t, transform: [{ translateX: -16 * (1 - t) }, { scale: 0.7 + 0.3 * t }] };
  });
  const sides = useAnimatedStyle(() => ({ opacity: seg(reveal.get(), 0.76, 1) }));

  return (
    <Animated.View style={[styles.card, card]}>
      {/* The outer numbers trail off towards the card's edges. */}
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', '#000', '#000', 'rgba(0,0,0,0.5)']}
            locations={[0, 0.3, 0.7, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        }>
        <View style={styles.row}>
          <Animated.View style={[styles.side, sides]}>
            <View style={styles.sideTop}>
              <Icon sf="hourglass" ion="hourglass-outline" size={11} color={ivy.gray} />
              <Text style={styles.sideText}>{day.tracked}</Text>
            </View>
            <Text style={styles.sideText}>tracked</Text>
          </Animated.View>
          <Animated.View style={left}>
            <Laurel />
          </Animated.View>
          <Animated.View style={[styles.count, count]}>
            <View style={styles.countTop}>
              <Icon sf="checkmark" ion="checkmark" size={21} color="#3A3735" weight="medium" />
              <Text style={styles.countText}>{day.done.length}</Text>
            </View>
            <Text style={styles.sideText}>completed</Text>
          </Animated.View>
          <Animated.View style={right}>
            <Laurel flip />
          </Animated.View>
          <Animated.View style={[styles.side, sides]}>
            <View style={styles.sideTop}>
              <Icon sf="arrow.counterclockwise" ion="refresh" size={11} color={ivy.gray} />
              <Text style={styles.sideText}>{`${day.moved} moved`}</Text>
            </View>
            <Text style={styles.sideText}>to Review</Text>
          </Animated.View>
        </View>
      </MaskedView>
    </Animated.View>
  );
}

const ITEM_H = 60;

function Item({ index, time, title, reveal }: { index: number; time: string; title: string; reveal: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = outCubic(seg(reveal.get(), 0.36 + index * 0.11, 0.6 + index * 0.11));
    return { opacity: t, transform: [{ translateY: 12 * (1 - t) }, { scale: 0.86 + 0.14 * t }] };
  });
  return (
    <Animated.View style={[styles.item, style]}>
      <View style={styles.dot} />
      <Text style={styles.time}>{time}</Text>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </Animated.View>
  );
}

/** What got done, in the order it got done, each entry arriving after the last. */
function Timeline({ day, reveal }: { day: Recap; reveal: SharedValue<number> }) {
  const n = day.done.length;
  const line = useAnimatedStyle(() => ({
    height: (n - 1) * ITEM_H * outCubic(seg(reveal.get(), 0.4, 0.5 + n * 0.11)),
  }));
  return (
    <View style={styles.timeline}>
      <Animated.View style={[styles.line, line]} />
      {day.done.map((d, i) => (
        <Item key={d.time} index={i} time={d.time} title={d.title} reveal={reveal} />
      ))}
    </View>
  );
}

/** A finished day: the numbers, then the list. Sits under the stars and the day's name. */
export function RecapBody({ day, reveal, top }: { day: Recap; reveal: SharedValue<number>; top: number }) {
  return (
    <View style={[styles.body, { top }]}>
      <Stats day={day} reveal={reveal} />
      <Timeline day={day} reveal={reveal} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  flip: {
    transform: [{ scaleX: -1 }],
  },
  card: {
    marginHorizontal: 7,
    height: 96,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(234,229,226,0.94)',
    boxShadow: '0 10 22 rgba(120,90,70,0.13), 0 1 2 rgba(120,90,70,0.06)',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
  side: {
    width: 84,
    alignItems: 'center',
    gap: 3,
  },
  sideTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sideText: {
    color: ivy.gray,
    fontSize: 13,
    fontWeight: '500',
  },
  count: {
    width: 78,
    alignItems: 'center',
    gap: 2,
  },
  countTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countText: {
    color: ivy.text,
    fontSize: 27,
    fontWeight: '600',
  },
  timeline: {
    marginTop: 17,
    paddingLeft: 31.5,
    paddingRight: 20,
  },
  line: {
    position: 'absolute',
    left: 18.5,
    top: 9,
    width: 1.5,
    backgroundColor: 'rgba(229,83,26,0.38)',
  },
  item: {
    height: ITEM_H,
    transformOrigin: 'left top',
  },
  dot: {
    position: 'absolute',
    left: -16.5,
    top: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ivy.orange,
  },
  time: {
    color: ivy.gray,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '500',
  },
  title: {
    marginTop: 5,
    color: ivy.body,
    fontSize: 17,
    lineHeight: 22,
  },
});
