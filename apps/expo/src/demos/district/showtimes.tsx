import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { days, theatresFor, type Movie, type Show, type Theatre } from './data';
import { GlassCircle } from './glass';
import { HypeButton } from './hype';
import { ds, font } from './theme';

const SIDE = 16;
const CHIPS = ['Recliners', 'Premium', 'Dolby Atmos', 'Under 2 km'];

type Props = {
  movie: Movie;
  language: string;
  hyped: boolean;
  onHype: () => void;
  onBack: () => void;
  onPickShow: (theatre: Theatre, show: Show, day: number) => void;
};

/** Cinemas and showtimes for a movie, one date at a time. */
export function Showtimes({ movie, language, hyped, onHype, onBack, onPickShow }: Props) {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [day, setDay] = useState(0);
  // Each date "loads" for a beat, like the real thing fetching showtimes.
  const [loadedDay, setLoadedDay] = useState<number | null>(null);
  const loading = loadedDay !== day;
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const dates = days(7);
  const theatres = theatresFor(movie, day);
  const slotW = (W - SIDE * 2 - 20) / 3;

  useEffect(() => {
    const t = setTimeout(() => setLoadedDay(day), 550);
    return () => clearTimeout(t);
  }, [day]);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <GlassCircle size={40} onPress={onBack} label="Back">
          <Icon sf="chevron.left" ion="chevron-back" size={17} color={ds.text} weight="semibold" />
        </GlassCircle>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {movie.title}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {language}
            {movie.dubs.length ? ` +${movie.dubs.length} more` : ''}
          </Text>
        </View>
        <View style={styles.actions}>
          <GlassCircle size={40} label="Search">
            <Icon sf="magnifyingglass" ion="search" size={16} color={ds.text} weight="medium" />
          </GlassCircle>
          <HypeButton size={40} on={hyped} onPress={onHype} />
          <GlassCircle size={40} label="Share">
            <Icon sf="square.and.arrow.up" ion="share-outline" size={16} color={ds.text} weight="medium" />
          </GlassCircle>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}>
        <View style={styles.sticky}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dates}>
            {dates.map((d) => {
              const on = d.day === day;
              return (
                <Pressable key={d.day} onPress={() => setDay(d.day)} style={styles.date}>
                  <Text style={[styles.dateTop, on && styles.dateOn]}>
                    {d.date} {d.month}
                  </Text>
                  <Text style={[styles.dateBottom, on && styles.dateOn]}>{d.weekday}</Text>
                  {on && <View style={styles.dateBar} />}
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.rule} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip icon label="Filters" caret />
            <Chip label="Sort by" caret />
            <Chip label={language} caret />
            {CHIPS.map((c) => (
              <Chip key={c} label={c} />
            ))}
          </ScrollView>
        </View>

        {loading ? (
          <Animated.View key="skeleton" exiting={FadeOut.duration(160)} style={styles.list}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.theatre}>
                <View style={styles.theatreHead}>
                  <View style={[styles.logo, { backgroundColor: ds.skeleton }]} />
                  <View style={{ flex: 1, gap: 8 }}>
                    <View style={[styles.bone, { width: '70%' }]} />
                    <View style={[styles.bone, { width: '45%' }]} />
                  </View>
                </View>
                <View style={styles.slots}>
                  {[0, 1, 2].map((j) => (
                    <View key={j} style={[styles.bone, { width: slotW, height: 62, borderRadius: 12 }]} />
                  ))}
                </View>
              </View>
            ))}
          </Animated.View>
        ) : (
          <Animated.View key={`list-${day}`} entering={FadeIn.duration(220)} style={styles.list}>
            {theatres.map((t) => (
              <View key={t.id} style={styles.theatre}>
                <View style={styles.theatreHead}>
                  <View style={[styles.logo, { backgroundColor: t.logo.bg }]}>
                    <Text style={[styles.logoText, { color: t.logo.fg }]} numberOfLines={1} adjustsFontSizeToFit>
                      {t.logo.text}
                    </Text>
                  </View>
                  <Pressable style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={`${t.name}, ${t.area}`}>
                    <Text style={styles.theatreName} numberOfLines={2}>
                      {t.name}, {t.area}{' '}
                      <Icon sf="chevron.right" ion="chevron-forward" size={10} color={ds.text} weight="semibold" />
                    </Text>
                    <View style={styles.theatreMeta}>
                      <Text style={styles.metaText}>{t.km} km</Text>
                      <Text style={styles.metaDot}>|</Text>
                      <Icon sf="star.fill" ion="star" size={10} color="#3DBE6B" />
                      <Text style={styles.metaGreen}>{t.rating}</Text>
                      <Text style={styles.metaText}>Google</Text>
                      <Text style={styles.metaDot}>|</Text>
                      {t.cancellable ? (
                        <Icon sf="checkmark.circle.fill" ion="checkmark-circle" size={11} color="#3DBE6B" />
                      ) : (
                        <Icon sf="xmark.circle" ion="close-circle-outline" size={11} color={ds.textMuted} />
                      )}
                      <Text style={[styles.metaText, styles.metaShrink]} numberOfLines={1}>
                        {t.cancellable ? 'Cancellation available' : 'Non-cancellable'}
                      </Text>
                    </View>
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    onPress={() =>
                      setSaved((s) => {
                        const n = new Set(s);
                        if (n.has(t.id)) n.delete(t.id);
                        else n.add(t.id);
                        return n;
                      })
                    }>
                    <Icon
                      sf={saved.has(t.id) ? 'bookmark.fill' : 'bookmark'}
                      ion={saved.has(t.id) ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color={ds.text}
                    />
                  </Pressable>
                </View>
                <View style={styles.slots}>
                  {t.shows.map((s) => (
                    <Pressable key={s.time} onPress={() => onPickShow(t, s, day)} style={{ width: slotW }}>
                      {({ pressed }) => (
                        <>
                          <View style={[styles.slot, pressed && { backgroundColor: ds.surfaceHi }]}>
                            <Text style={styles.onwards}>₹{s.price} onwards</Text>
                            <View style={styles.slotTime}>
                              <Text style={styles.time}>{s.time}</Text>
                              <Text style={[styles.filling, s.filling === 'fast' && { color: ds.hype }]}>
                                {s.filling === 'fast' ? 'Filling fast' : 'Available'}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.format} numberOfLines={2}>
                            {s.format}
                          </Text>
                        </>
                      )}
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

function Chip({ label, icon, caret }: { label: string; icon?: boolean; caret?: boolean }) {
  return (
    <Pressable style={styles.chip} accessibilityRole="button" accessibilityLabel={label}>
      {icon && <Icon sf="slider.horizontal.3" ion="options-outline" size={13} color={ds.text} />}
      <Text style={styles.chipText}>{label}</Text>
      {caret && <Icon sf="chevron.down" ion="chevron-down" size={9} color={ds.text} weight="semibold" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ds.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIDE, paddingBottom: 10, gap: 10 },
  headerText: { flex: 1 },
  title: { color: ds.text, fontFamily: font.semibold, fontSize: 18 },
  sub: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 13, marginTop: 1 },
  actions: { flexDirection: 'row', gap: 8 },
  sticky: { backgroundColor: ds.bg },
  dates: { paddingHorizontal: 6 },
  date: { width: 72, alignItems: 'center', paddingTop: 8, paddingBottom: 12 },
  dateTop: { color: ds.textMuted, fontFamily: font.medium, fontSize: 15 },
  dateBottom: { color: ds.textMuted, fontFamily: font.regular, fontSize: 12.5, marginTop: 2 },
  dateOn: { color: ds.text },
  dateBar: { position: 'absolute', left: 6, right: 6, bottom: 0, height: 2, borderRadius: 1, backgroundColor: ds.text },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: ds.border },
  chips: { paddingHorizontal: SIDE, paddingVertical: 14, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 13,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: ds.border,
    backgroundColor: ds.surface,
  },
  chipText: { color: ds.text, fontFamily: font.medium, fontSize: 13.5 },
  list: { paddingHorizontal: SIDE },
  theatre: { paddingVertical: 18, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ds.border },
  theatreHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  logo: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  logoText: { fontFamily: font.bold, fontSize: 13 },
  theatreName: { color: ds.text, fontFamily: font.medium, fontSize: 16, lineHeight: 20 },
  theatreMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  metaText: { color: ds.textMuted, fontFamily: font.regular, fontSize: 12.5, flexShrink: 0 },
  metaShrink: { flexShrink: 1 },
  metaGreen: { color: '#3DBE6B', fontFamily: font.medium, fontSize: 12.5 },
  metaDot: { color: ds.borderHi, fontSize: 12, marginHorizontal: 2 },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  slot: {
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: ds.borderHi,
    overflow: 'hidden',
  },
  onwards: {
    color: '#B9A8FF',
    fontFamily: font.regular,
    fontSize: 11.5,
    textAlign: 'center',
    paddingVertical: 4,
    backgroundColor: ds.purpleSoft,
  },
  slotTime: { alignItems: 'center', paddingVertical: 8 },
  time: { color: ds.text, fontFamily: font.medium, fontSize: 16 },
  filling: { color: ds.textMuted, fontFamily: font.regular, fontSize: 10.5, marginTop: 2 },
  format: {
    color: ds.textMuted,
    fontFamily: font.regular,
    fontSize: 10.5,
    letterSpacing: 0.4,
    textAlign: 'center',
    marginTop: 6,
  },
  bone: { height: 13, borderRadius: 6, backgroundColor: ds.skeleton },
});
