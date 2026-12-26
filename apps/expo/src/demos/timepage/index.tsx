import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import * as Haptics from '@/utils/haptics';
import { buildDays, type Day } from './data';
import { DayPage } from './day-page';
import { Timeline } from './timeline';
import { OPEN, tp } from './theme';

/**
 * Timepage's calendar and the way into a day. There is no screen change:
 * list and day are the near and far end of one zoom. `zoom` runs from 0 (the
 * list at 1x, the day at half size and invisible) to 1 (the list at 2x with
 * its rail pushed off the edge, the day at 1x), and both sides turn about
 * the row you touched.
 */
export function TimepageScreen() {
  const [loaded] = useFonts({ Outfit_600SemiBold });
  const [days] = useState(buildDays);
  // Mounted when the finger lands, so the page is ready by the time it lifts.
  const [day, setDay] = useState<Day | null>(null);
  const [inside, setInside] = useState(false);

  const zoom = useSharedValue(0);
  /** The height on screen both layers grow from: the middle of the row. */
  const pivot = useSharedValue(0);
  /** On the way out the list's ink comes back later than the zoom would have it. */
  const late = useSharedValue(1);

  const press = useCallback((d: Day) => setDay(d), []);

  const open = useCallback(
    (d: Day, y: number) => {
      setDay(d);
      setInside(true);
      Haptics.selectionAsync();
      pivot.set(y);
      late.set(1);
      zoom.set(withSpring(1, OPEN));
    },
    [late, pivot, zoom],
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" hidden={!inside} animated hideTransitionAnimation="fade" />
      <Timeline days={days} day={day} inside={inside} zoom={zoom} pivot={pivot} late={late} onPress={press} onOpen={open} />
      {day && loaded ? (
        <DayPage
          key={day.key}
          day={day}
          inside={inside}
          zoom={zoom}
          pivot={pivot}
          late={late}
          onClosing={() => setInside(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tp.rail, overflow: 'hidden' },
});
