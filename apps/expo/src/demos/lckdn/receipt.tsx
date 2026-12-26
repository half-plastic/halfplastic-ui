import { StyleSheet, Text, View } from 'react-native';

import { dollars, duration, type Day } from './data';
import { lk, mono } from './theme';

/** A row of dashes, like the tear line on a till receipt. */
function Dashes() {
  return (
    <Text style={styles.dashes} numberOfLines={1} ellipsizeMode="clip">
      {'-'.repeat(80)}
    </Text>
  );
}

function Line({ left, right }: { left: string; right: string }) {
  return (
    <View style={styles.line}>
      <Text style={styles.text}>{left}</Text>
      <Text style={styles.text}>{right}</Text>
    </View>
  );
}

/**
 * The day's time as a tally of shapes. A light day counts in dots: a disc for
 * twelve minutes, a ring for three, a speck for one. A heavy day needs bigger
 * units: a bar for two hours, a disc for half an hour.
 */
function Tally({ minutes, color }: { minutes: number; color: string }) {
  const heavy = minutes >= 120;
  const bars = heavy ? Math.floor(minutes / 120) : 0;
  const rest = minutes - bars * 120;
  const discs = Math.floor(rest / (heavy ? 30 : 12));
  const left = heavy ? 0 : rest - discs * 12;
  const rings = Math.floor(left / 3);
  const specks = left - rings * 3;
  const n = (count: number) => Array.from({ length: count }, (_, i) => i);

  return (
    <View style={styles.tally}>
      {n(bars).map((i) => (
        <View key={`b${i}`} style={[styles.bar, { backgroundColor: color }]} />
      ))}
      {n(discs).map((i) => (
        <View key={`d${i}`} style={[styles.disc, { backgroundColor: color }]} />
      ))}
      {n(rings).map((i) => (
        <View key={`r${i}`} style={[styles.ring, { backgroundColor: color }]}>
          <View style={styles.ringEye} />
        </View>
      ))}
      {n(specks).map((i) => (
        <View key={`s${i}`} style={[styles.speck, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

function TimeWasted({ day }: { day: Day }) {
  if (day.minutes === null) {
    return (
      <>
        <Text style={styles.amount}>0m</Text>
        <Dashes />
        <Text style={styles.note}>nothing was tracked on this day.</Text>
      </>
    );
  }
  const over = day.over > 0;
  const color = over ? lk.red : lk.blue;
  return (
    <>
      <Text style={[styles.amount, over && styles.red]}>{`${duration(day.minutes)}+`}</Text>
      <Tally minutes={day.minutes} color={color} />
      {over ? (
        <Text style={styles.over}>
          {`${duration(day.over)} over ${day.overWeek ? 'weekly limits' : 'daily limit'}.`}
        </Text>
      ) : null}
      <Dashes />
      <Text style={[styles.text, styles.heading]}>drugs</Text>
      {day.apps.map((app) => (
        <Line key={app.name} left={app.name} right={duration(app.minutes)} />
      ))}
      <Dashes />
      <Line left="TOTAL" right={dollars(day.charge)} />
    </>
  );
}

function Invested({ day }: { day: Day }) {
  return (
    <>
      <Text style={styles.amount}>{dollars(day.invested)}</Text>
      <Dashes />
      {day.purchases.length === 0 ? (
        <Text style={styles.note}>no confirmed dated purchases on this day.{'\n'}pending orders are not included.</Text>
      ) : (
        day.purchases.map((p, i) => (
          <View key={i}>
            <Line left="VOO" right={dollars(p.amount)} />
            <Text style={[styles.text, styles.shares]}>{`${p.shares} shares`}</Text>
            <Dashes />
            <Text style={[styles.text, styles.heading]}>from</Text>
            <Line left={p.from.label} right={dollars(p.from.amount)} />
            {i < day.purchases.length - 1 ? <Dashes /> : null}
          </View>
        ))
      )}
    </>
  );
}

/** Everything the sheet says about one day, in whichever view is showing. */
export function Receipt({ day, invested }: { day: Day; invested: boolean }) {
  return (
    <View style={styles.receipt}>
      <Text style={styles.kind}>{invested ? 'invested' : 'time wasted'}</Text>
      <Text style={[styles.text, styles.date]}>{day.label}</Text>
      {invested ? <Invested day={day} /> : <TimeWasted day={day} />}
    </View>
  );
}

const styles = StyleSheet.create({
  receipt: {
    paddingHorizontal: 22,
    paddingTop: 37,
  },
  kind: {
    color: lk.ink,
    fontFamily: mono.bold,
    fontSize: 15.5,
    lineHeight: 20,
  },
  text: {
    color: lk.text,
    fontFamily: mono.regular,
    fontSize: 15.5,
    lineHeight: 20,
  },
  date: {
    marginTop: 8,
  },
  amount: {
    marginTop: 30,
    color: lk.ink,
    fontFamily: mono.bold,
    fontSize: 33,
    lineHeight: 38,
    letterSpacing: -2.2,
  },
  red: {
    color: lk.red,
  },
  tally: {
    marginTop: 20,
    height: 30,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bar: {
    width: 62,
    height: 30,
    marginRight: 4.5,
  },
  disc: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 5,
  },
  ring: {
    width: 16.5,
    height: 16.5,
    borderRadius: 8.25,
    marginRight: 3.5,
    marginLeft: -1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringEye: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#E3E5E3',
  },
  speck: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginRight: 3.5,
    marginTop: 2,
  },
  over: {
    marginTop: 18,
    color: lk.red,
    fontFamily: mono.regular,
    fontSize: 15.5,
    lineHeight: 20,
  },
  dashes: {
    marginTop: 15,
    marginBottom: 15,
    height: 14,
    lineHeight: 14,
    color: lk.soft,
    fontFamily: mono.regular,
    fontSize: 12,
    letterSpacing: -0.5,
  },
  heading: {
    marginBottom: 14,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 35,
  },
  shares: {
    marginTop: -10,
    marginBottom: 4,
  },
  note: {
    color: lk.faint,
    fontFamily: mono.regular,
    fontSize: 12,
    lineHeight: 17,
  },
});
