import { useMemo, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, useAnimatedScrollHandler, withTiming, type SharedValue } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { PressableScale } from '@/components/pressable-scale';

import { CityChips, Tallies } from './chips';
import { LISTS as ALL_LISTS, RECENT, SAVED, STRIP, TALLIES, type City, type List } from './data';
import { Intro } from './intro';
import { LISTS, listCard, PAGE, PHOTOS } from './layout';
import { ListCard } from './list-card';
import { RecentCard } from './recent';
import { Shelf } from './shelf';
import { wide } from './type';

/** How far down the name beside the portrait is out of sight. */
const NAME_GONE = 54;
const STRIP_HEIGHT = 138.5;
const SAVED_SHAPE = 238.5 / 184;

/** Cards in columns of `rows`, in the order they are read across a page: two and two. */
function columns<T>(all: T[], rows: number) {
  const out: T[][] = [];
  for (let p = 0; p < all.length; p += rows * 2) {
    const page = all.slice(p, p + rows * 2);
    out.push(page.filter((_, i) => i % 2 === 0), page.filter((_, i) => i % 2 === 1));
  }
  return out.filter((c) => c.length > 0);
}

type Props = { bottom: number; named: SharedValue<number>; onPhotos: () => void; hint: boolean };

export function ProfilePage({ bottom, named, onPhotos, hint }: Props) {
  const { width } = useWindowDimensions();
  const card = listCard(width);
  const [city, setCity] = useState<City>('all');
  const pick = useMemo(() => (all: List[]) => (city === 'all' ? all : all.filter((l) => l.city === city)), [city]);
  const lists = useMemo(() => columns(pick(ALL_LISTS), 2), [pick]);
  const saved = useMemo(() => pick(SAVED), [pick]);
  const recent = city === 'all' ? RECENT : RECENT.filter((r) => r.city === city);
  const tally = TALLIES[city];

  const strip = width - PAGE.side * 2;
  const thumb = (strip - PHOTOS.hair * 3) / 4;
  const stripStride = strip + PAGE.side;

  /** Away from the top, where the strip is on its way out. */
  const [away, setAway] = useState(false);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e, ctx: { gone?: boolean; away?: boolean }) => {
      const off = Math.abs(e.contentOffset.y) > 6;
      if (off !== (ctx.away ?? false)) {
        ctx.away = off;
        scheduleOnRN(setAway, off);
      }
      const gone = e.contentOffset.y > NAME_GONE;
      if (gone === (ctx.gone ?? false)) return;
      ctx.gone = gone;
      named.set(withTiming(gone ? 1 : 0, { duration: 170 }));
    },
  });

  return (
    <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottom + 12 }}>
      <Intro />
      <CityChips city={city} onCity={setCity} />
      <View style={styles.tallies}>
        <Tallies tally={tally} />
      </View>

      <View>
        <Shelf pages={STRIP.length} stride={stripStride} all={['view all ', String(tally.photos), ' photos']} onAll={onPhotos}>
          {STRIP.map((four, i) => (
            <View key={i} style={[styles.strip, { width: strip, marginRight: i < STRIP.length - 1 ? PAGE.side : 0 }]}>
              {four.map((p, k) => (
                <PressableScale key={k} onPress={onPhotos} scale={0.97} accessibilityRole="imagebutton" accessibilityLabel="Photo, opens all photos">
                  <Image source={p} style={{ width: thumb, height: STRIP_HEIGHT, borderRadius: 2.5 }} contentFit="cover" transition={0} />
                </PressableScale>
              ))}
            </View>
          ))}
        </Shelf>
        {/* Between the dots and the words, from the room under the photos. */}
        <Hint show={hint && !away} at={{ x: width * 0.575, y: STRIP_HEIGHT + 1 }} words={{ x: -104, y: 25 }} bend={0.28} text="tap a photo" />
      </View>

      <Animated.View key={city} entering={city === 'all' ? undefined : FadeIn.duration(220)}>
        <View style={styles.lists}>
          <Shelf pages={Math.ceil(lists.length / 2)} stride={card.stride} start={city === 'all' ? 3 : 0} all={['view all ', String(tally.lists), ' lists']} drop={3.5}>
            {lists.map((column, i) => (
              <View key={i} style={{ gap: LISTS.rows, marginRight: i < lists.length - 1 ? LISTS.gap : 0 }}>
                {column.map((l) => (
                  <ListCard key={l.name} list={l} width={card.w} height={card.h} />
                ))}
              </View>
            ))}
          </Shelf>
        </View>
        <View style={styles.saved}>
          <Shelf pages={Math.ceil(saved.length / 2)} stride={card.stride} start={city === 'all' ? 2 : 0} all={['view all ', String(tally.saved), ' saved lists']} drop={4}>
            {saved.map((l, i) => (
              <View key={l.name} style={{ marginRight: i < saved.length - 1 ? LISTS.gap : 0 }}>
                <ListCard list={l} width={card.w} height={card.w * SAVED_SHAPE} />
              </View>
            ))}
          </Shelf>
        </View>
        <Text style={styles.heading} allowFontScaling={false} accessibilityRole="header">
          recent places
        </Text>
        {recent.map((r) => (
          <RecentCard key={r.name} place={r} />
        ))}
      </Animated.View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  tallies: { marginTop: 18, marginBottom: 19 },
  strip: { height: STRIP_HEIGHT, flexDirection: 'row', gap: PHOTOS.hair, borderRadius: 15, borderCurve: 'continuous', overflow: 'hidden' },
  lists: { marginTop: 19.5 },
  saved: { marginTop: 20 },
  heading: { marginTop: 18, marginBottom: 9.5, marginLeft: 20.5, lineHeight: 26, ...wide(19.4) },
});
