import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { guestsText, NO_TRIP, stayText, whereText, type CategoryId, type GuestKind, type RegionId, type Trip } from './data';
import { Home } from './home';
import { Search } from './search';
import { ab, fontFiles } from './theme';
import { useSearch } from './use-search';
import type { Recent } from './where';

const RECENT: Recent = { name: 'Redstone Fork', note: 'Week in Jan · 2 guests', region: 'utah' };
/** How long homes take to be found. */
const FINDING = 1000;
const LEAFING = 450;

/** Airbnb's "Where to?": the search pill opens into cards, and the first of them into the whole screen. */
export function AirbnbScreen() {
  const [loaded] = useFonts(fontFiles);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, 24);
  const bottom = Math.max(insets.bottom, 12);
  const screen = useMemo(() => ({ width, height, top, bottom }), [width, height, top, bottom]);
  const motion = useSearch(screen);

  const [trip, setTrip] = useState<Trip>(NO_TRIP);
  /** What is being picked; it counts once Search is pressed. */
  const [draft, setDraft] = useState<Trip>(NO_TRIP);
  const [recents, setRecents] = useState([RECENT]);
  const [category, setCategory] = useState<CategoryId>('lakefront');
  const [loading, setLoading] = useState(false);
  const timers = useRef<{ load?: ReturnType<typeof setTimeout>; next?: ReturnType<typeof setTimeout> }>({});
  useEffect(() => {
    const t = timers.current;
    return () => {
      clearTimeout(t.load);
      clearTimeout(t.next);
    };
  }, []);

  const load = (ms: number) => {
    setLoading(true);
    clearTimeout(timers.current.load);
    timers.current.load = setTimeout(() => setLoading(false), ms);
  };
  const close = (velocity?: number) => {
    clearTimeout(timers.current.next);
    motion.fold(velocity);
    setDraft(trip);
  };
  const pickRegion = (region: RegionId) => {
    setDraft((d) => ({ ...d, region, place: null }));
    // Long enough to see what was picked, then on to the dates.
    clearTimeout(timers.current.next);
    timers.current.next = setTimeout(() => motion.show(1), 280);
  };
  const pickPlace = (name: string, region: RegionId) => {
    setDraft((d) => ({ ...d, region, place: name }));
    motion.shrink(1);
  };
  const pickRecent = (r: Recent) => {
    setDraft((d) => ({ ...d, region: r.region, place: r.name, guests: d.guests.adults ? d.guests : { ...d.guests, adults: 2 } }));
    motion.shrink(1);
  };
  const pickDay = useCallback((day: number) => {
    setDraft((d) => {
      const { from, to } = d.stay;
      const second = from !== null && to === null && day > from;
      return { ...d, stay: second ? { from, to: day } : { from: day, to: null } };
    });
  }, []);
  const changeGuests = useCallback((kind: GuestKind, by: 1 | -1) => {
    setDraft((d) => {
      const guests = { ...d.guests, [kind]: Math.max(0, d.guests[kind] + by) };
      if (kind !== 'adults' && by > 0 && !guests.adults) guests.adults = 1;
      return { ...d, guests };
    });
  }, []);
  const clear = () => {
    clearTimeout(timers.current.next);
    setDraft(NO_TRIP);
    motion.show(0);
  };
  const find = () => {
    clearTimeout(timers.current.next);
    // One day on its own is a night.
    const { from, to } = draft.stay;
    const next = from !== null && to === null ? { ...draft, stay: { from, to: from + 1 } } : draft;
    setTrip(next);
    setDraft(next);
    if (next.region !== 'flexible') {
      const name = whereText(next);
      const note = `${stayText(next.stay) ?? 'Any week'} · ${guestsText(next.guests) ?? 'Any guests'}`;
      setRecents((all) => [{ name, note, region: next.region }, ...all.filter((r) => r.name !== name)].slice(0, 4));
    }
    motion.fold();
    load(FINDING);
  };

  if (!loaded) return <View style={styles.screen} />;
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Home
        screen={screen}
        trip={trip}
        category={category}
        loading={loading}
        covered={motion.stage !== 'pill'}
        onCategory={(id) => {
          if (id === category) return;
          setCategory(id);
          load(LEAFING);
        }}
      />
      <Search
        motion={motion}
        trip={trip}
        draft={draft}
        recents={recents}
        onRegion={pickRegion}
        onPlace={pickPlace}
        onRecent={pickRecent}
        onDay={pickDay}
        onGuests={changeGuests}
        onClear={clear}
        onSearch={find}
        onClose={close}
      />
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: ab.page, overflow: 'hidden' } });
