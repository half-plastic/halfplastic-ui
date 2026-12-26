import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { MAX_INVESTED, type Day, type Month } from './data';
import { COL_PITCH, DOT, lk, mono, ROW_PITCH, ROWS } from './theme';

const R = DOT / 2;

/** How big a day's dot is in each view, as a scale of the full-size disc. */
function scales(day: Day) {
  const time = day.minutes === null ? 0.001 : Math.min(19, 4 + 15 * Math.pow(day.minutes / 400, 0.65)) / R;
  const invested = day.invested > 0 ? (6 + 13 * Math.sqrt(day.invested / MAX_INVESTED)) / R : 2.6 / R;
  return { time, invested };
}

/** A pie slice of the disc, starting just before twelve o'clock and running clockwise. */
function wedge(fraction: number) {
  const from = (-100 * Math.PI) / 180;
  const to = from + Math.min(0.999, fraction) * Math.PI * 2;
  const p = (a: number) => `${(R + R * Math.cos(a)).toFixed(2)} ${(R + R * Math.sin(a)).toFixed(2)}`;
  return `M${R} ${R}L${p(from)}A${R} ${R} 0 ${fraction > 0.5 ? 1 : 0} 1 ${p(to)}Z`;
}

type DotProps = {
  day: Day;
  x: number;
  y: number;
  /** 0 = time wasted, 1 = money invested. */
  mode: SharedValue<number>;
  /** The day under the finger while scrubbing, or -1. */
  hover: SharedValue<number>;
};

/**
 * One day. In the time view it is a blue disc sized by the minutes wasted,
 * with a red slice for whatever went over the limit (all red once the week is
 * blown) and a cross where nothing was tracked. In the invested view the same
 * disc resizes to the money put in that day, or shrinks to a speck.
 */
function Dot({ day, x, y, mode, hover }: DotProps) {
  const s = scales(day);
  const bought = day.invested > 0;

  const disc = useAnimatedStyle(() => ({
    transform: [{ scale: s.time + (s.invested - s.time) * mode.get() }],
  }));
  const timeOnly = useAnimatedStyle(() => ({ opacity: 1 - mode.get() }));
  const speck = useAnimatedStyle(() => ({ opacity: bought ? 0 : mode.get() }));
  const focus = useAnimatedStyle(() => {
    const h = hover.get();
    return {
      opacity: withTiming(h >= 0 && h !== day.index ? 0.7 : 1, { duration: 140 }),
      transform: [{ scale: withTiming(h === day.index ? 1.42 : 1, { duration: 140 }) }],
    };
  });

  if (day.future) {
    return <View style={[styles.future, { left: x - 2, top: y - 2 }]} />;
  }

  return (
    <Animated.View style={[styles.cell, { left: x - R, top: y - R }, focus]}>
      <Animated.View style={[styles.disc, disc]}>
        <View style={[styles.fill, { backgroundColor: lk.blue }]} />
        {day.overWeek ? (
          <Animated.View style={[styles.fill, { backgroundColor: lk.red }, timeOnly]} />
        ) : day.over > 0 && day.minutes ? (
          <Animated.View style={[StyleSheet.absoluteFill, timeOnly]}>
            <Svg width={DOT} height={DOT}>
              <Path d={wedge(day.over / day.minutes)} fill={lk.red} />
            </Svg>
          </Animated.View>
        ) : null}
        <Animated.View style={[styles.fill, { backgroundColor: lk.pale }, speck]} />
      </Animated.View>
      {day.minutes === null ? (
        <Animated.View style={[styles.cross, timeOnly]}>
          <Text style={styles.crossText}>×</Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

type GridProps = {
  month: Month;
  width: number;
  top: number;
  mode: SharedValue<number>;
  hover: SharedValue<number>;
};

/** A month of dots: weeks down, Monday to Sunday across. */
export function MonthGrid({ month, width, top, mode, hover }: GridProps) {
  return (
    <View style={[styles.grid, { width }]} pointerEvents="none">
      {month.days.map((day) =>
        day.row < ROWS ? (
          <Dot
            key={day.index}
            day={day}
            x={width / 2 + (day.col - 3) * COL_PITCH}
            y={top + day.row * ROW_PITCH}
            mode={mode}
            hover={hover}
          />
        ) : null,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  cell: {
    position: 'absolute',
    width: DOT,
    height: DOT,
  },
  disc: {
    width: DOT,
    height: DOT,
    borderRadius: R,
    overflow: 'hidden',
  },
  fill: {
    ...StyleSheet.absoluteFill,
    borderRadius: R,
  },
  future: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C3C6C2',
  },
  cross: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossText: {
    color: '#6B6E6A',
    fontFamily: mono.regular,
    fontSize: 17,
    lineHeight: 20,
  },
});
