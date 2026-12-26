import { memo, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Path, Stop, LinearGradient as SvgGradient } from 'react-native-svg';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { COLS_LEFT, COLS_RIGHT, days, seatMap, type Movie, type Section, type Show, type Theatre } from './data';
import { ds, font } from './theme';

// Seat-map geometry, in canvas points at scale 1.
const SEAT = 21;
const PITCH_X = 26;
const PITCH_Y = 27;
const AISLE = 30;
const PAD_X = 34;
const SECTION_H = 34;
const SECTION_GAP = 18;
const SCREEN_H = 70;
const MAX_SCALE = 2.2;
const SETTLE = { duration: 380, dampingRatio: 1 } as const;
const MINIMAP_W = 128;

const colX = (n: number) => PAD_X + (n - 1) * PITCH_X + (n > COLS_LEFT ? AISLE : 0);
const CANVAS_W = colX(COLS_LEFT + COLS_RIGHT) + SEAT + PAD_X;

type Layout = { sections: Section[]; rowsY: { label: string; y: number }[]; height: number; headersY: number[] };

function layout(sections: Section[]): Layout {
  let y = 8;
  const rowsY: Layout['rowsY'] = [];
  const headersY: number[] = [];
  sections.forEach((s, i) => {
    if (i > 0) y += SECTION_GAP;
    headersY.push(y);
    y += SECTION_H;
    s.rows.forEach((r) => {
      rowsY.push({ label: r.label, y });
      y += PITCH_Y;
    });
  });
  return { sections, rowsY, headersY, height: y + SCREEN_H };
}

type Props = {
  movie: Movie;
  theatre: Theatre;
  show: Show;
  day: number;
  onBack: () => void;
};

/**
 * The seat picker: a pinch-to-zoom, pannable map of the hall with a mini-map
 * of where you are, the screen at the bottom, and seats you tap to select.
 */
export function Seats({ movie, theatre, show: initialShow, day, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [show, setShow] = useState(initialShow);
  const [loadedTime, setLoadedTime] = useState<string | null>(null);
  const loading = loadedTime !== show.time;
  const [picked, setPicked] = useState<string[]>([]);
  const date = days(day + 1)[day];

  const map = useMemo(
    () => layout(seatMap(`${movie.id}:${theatre.id}:${day}:${show.time}`, show.price)),
    [movie.id, theatre.id, day, show.time, show.price],
  );

  useEffect(() => {
    const t = setTimeout(() => setLoadedTime(show.time), 700);
    return () => clearTimeout(t);
  }, [show.time]);

  const toggle = (key: string) => {
    Haptics.selectionAsync();
    setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : p.length >= 10 ? p : [...p, key]));
  };

  const total = picked.reduce((sum, key) => {
    const row = key.split('-')[0];
    const section = map.sections.find((s) => s.rows.some((r) => r.label === row));
    return sum + (section?.price ?? 0);
  }, 0);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={onBack} hitSlop={10} accessibilityLabel="Back" style={styles.back}>
          <Icon sf="arrow.left" ion="arrow-back" size={21} color={ds.text} weight="medium" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {movie.title}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {theatre.name}, {theatre.area}
          </Text>
        </View>
        <Pressable hitSlop={8} style={styles.share} accessibilityRole="button" accessibilityLabel="Share seat map">
          <Icon sf="square.and.arrow.up" ion="share-outline" size={17} color={ds.text} />
          <Text style={styles.shareText}>Share{'\n'}seat map</Text>
        </Pressable>
      </View>

      <View style={styles.times}>
        <View style={styles.timesDate}>
          <Text style={styles.timesWeekday}>{date.weekday}</Text>
          <Text style={styles.timesDay}>
            {date.date} {date.month}
          </Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timesList}>
          {theatre.shows.map((s) => {
            const on = s.time === show.time;
            return (
              <Pressable
                key={s.time}
                onPress={() => {
                  setShow(s);
                  setPicked([]);
                }}
                style={styles.timeItem}>
                <View style={[styles.timeBox, on && styles.timeBoxOn]}>
                  <Text style={styles.timeText}>{s.time}</Text>
                  <Icon sf="captions.bubble" ion="chatbox-outline" size={10} color={ds.textMuted} />
                </View>
                <Text style={styles.timeFormat} numberOfLines={1}>
                  {s.format}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.hall}>
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={ds.text} />
            <Text style={styles.loadingText}>Loading seats</Text>
          </View>
        ) : (
          <Animated.View key={show.time} entering={FadeIn.duration(250)} style={{ flex: 1 }}>
            <SeatCanvas map={map} picked={picked} onToggle={toggle} />
          </Animated.View>
        )}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
        <Text style={styles.screenThisWay}>SCREEN THIS WAY</Text>
        {picked.length === 0 ? (
          <Animated.View key="legend" entering={FadeIn} style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatAvailable]} />
              <Text style={styles.legendText}>Available</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={styles.cross}>×</Text>
              <Text style={styles.legendText}>Occupied</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatPicked]} />
              <Text style={styles.legendText}>Selected</Text>
            </View>
          </Animated.View>
        ) : (
          <Animated.View key="pay" entering={FadeInDown.duration(260)} exiting={FadeOutDown.duration(180)} style={styles.pay}>
            <View style={{ flex: 1 }}>
              <Text style={styles.payTotal}>₹{total.toLocaleString('en-IN')}</Text>
              <Text style={styles.paySeats} numberOfLines={1}>
                {picked.length} {picked.length === 1 ? 'ticket' : 'tickets'} · {picked.map((k) => k.replace('-', '')).join(', ')}
              </Text>
            </View>
            <Pressable style={styles.payBtn} onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}>
              <Text style={styles.payBtnText}>Proceed</Text>
            </Pressable>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

/** The zoomable hall. Everything inside is drawn at scale 1 and transformed. */
function SeatCanvas({ map, picked, onToggle }: { map: Layout; picked: string[]; onToggle: (key: string) => void }) {
  const [view, setView] = useState<{ w: number; h: number } | null>(null);
  return (
    <View style={{ flex: 1 }} onLayout={(e) => setView({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {view && <Zoomable map={map} vw={view.w} vh={view.h} picked={picked} onToggle={onToggle} />}
    </View>
  );
}

function Zoomable({
  map,
  vw,
  vh,
  picked,
  onToggle,
}: {
  map: Layout;
  vw: number;
  vh: number;
  picked: string[];
  onToggle: (key: string) => void;
}) {
  const CH = map.height;
  const minScale = Math.min(vw / CANVAS_W, vh / CH);
  // Open zoomed in on the middle of the hall, nearest rows at the bottom.
  const start = Math.min(1, Math.max(minScale, vh / CH));
  const s = useSharedValue(start);
  const tx = useSharedValue((vw - CANVAS_W * start) / 2);
  const ty = useSharedValue(vh - CH * start);
  const s0 = useSharedValue(1);
  const tx0 = useSharedValue(0);
  const ty0 = useSharedValue(0);
  const fx0 = useSharedValue(0);
  const fy0 = useSharedValue(0);
  const mini = useSharedValue(1);

  useEffect(() => {
    mini.set(withDelay(1400, withTiming(0, { duration: 350 })));
  }, [mini]);

  const showMini = () => {
    'worklet';
    mini.set(withTiming(1, { duration: 140 }));
  };
  const hideMini = () => {
    'worklet';
    mini.set(withDelay(1100, withTiming(0, { duration: 350 })));
  };

  /** Allowed translation range at scale `k`, centring when it fits. */
  const range = (k: number, content: number, viewport: number): [number, number] => {
    'worklet';
    const size = content * k;
    if (size <= viewport) {
      const c = (viewport - size) / 2;
      return [c, c];
    }
    return [viewport - size, 0];
  };
  const band = (v: number, [lo, hi]: [number, number]) => {
    'worklet';
    if (v < lo) return lo - (lo - v) * 0.3;
    if (v > hi) return hi + (v - hi) * 0.3;
    return v;
  };
  const clamp = (v: number, [lo, hi]: [number, number]) => {
    'worklet';
    return Math.min(hi, Math.max(lo, v));
  };

  const pan = usePanGesture({
    maxPointers: 1,
    minDistance: 4,
    onActivate: () => {
      'worklet';
      tx0.set(tx.get());
      ty0.set(ty.get());
      showMini();
    },
    onUpdate: (e) => {
      'worklet';
      const k = s.get();
      tx.set(band(tx0.get() + e.translationX, range(k, CANVAS_W, vw)));
      ty.set(band(ty0.get() + e.translationY, range(k, CH, vh)));
    },
    onDeactivate: (e) => {
      'worklet';
      const k = s.get();
      tx.set(withDecay({ velocity: e.velocityX, clamp: range(k, CANVAS_W, vw), rubberBandEffect: true }));
      ty.set(withDecay({ velocity: e.velocityY, clamp: range(k, CH, vh), rubberBandEffect: true }));
      hideMini();
    },
  });

  const pinch = usePinchGesture({
    onActivate: (e) => {
      'worklet';
      s0.set(s.get());
      tx0.set(tx.get());
      ty0.set(ty.get());
      fx0.set(e.focalX);
      fy0.set(e.focalY);
      showMini();
    },
    onUpdate: (e) => {
      'worklet';
      const k = Math.min(MAX_SCALE * 1.25, Math.max(minScale * 0.75, s0.get() * e.scale));
      const r = k / s0.get();
      // Keep the canvas point that started under the fingers under them.
      s.set(k);
      tx.set(e.focalX - (fx0.get() - tx0.get()) * r);
      ty.set(e.focalY - (fy0.get() - ty0.get()) * r);
    },
    onDeactivate: (e) => {
      'worklet';
      const k = s.get();
      const target = Math.min(MAX_SCALE, Math.max(minScale, k));
      const r = target / k;
      const nx = e.focalX - (e.focalX - tx.get()) * r;
      const ny = e.focalY - (e.focalY - ty.get()) * r;
      s.set(withSpring(target, SETTLE));
      tx.set(withSpring(clamp(nx, range(target, CANVAS_W, vw)), SETTLE));
      ty.set(withSpring(clamp(ny, range(target, CH, vh)), SETTLE));
      hideMini();
    },
  });

  const gesture = useSimultaneousGestures(pan, pinch);

  const canvasStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: s.get() }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.viewport}>
        <Animated.View style={[styles.canvas, { width: CANVAS_W, height: CH }, canvasStyle]}>
          <Hall map={map} picked={picked} onToggle={onToggle} />
        </Animated.View>
        {map.rowsY.map((r) => (
          <RowLabel key={r.label} label={r.label} y={r.y} s={s} ty={ty} />
        ))}
        <Minimap map={map} vw={vw} vh={vh} s={s} tx={tx} ty={ty} visible={mini} />
      </View>
    </GestureDetector>
  );
}

/** Row letters pinned to the left edge, riding the canvas vertically. */
function RowLabel({ label, y, s, ty }: { label: string; y: number; s: SharedValue<number>; ty: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: ty.get() + (y + SEAT / 2) * s.get() - 7 }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.rowLabel, style]}>
      <Text style={styles.rowLabelText}>{label}</Text>
    </Animated.View>
  );
}

const Hall = memo(function Hall({ map, picked, onToggle }: { map: Layout; picked: string[]; onToggle: (k: string) => void }) {
  let ri = 0;
  return (
    <>
      {map.sections.map((sec, si) => (
        <View key={sec.name}>
          <View style={[styles.sectionHead, { top: map.headersY[si] }]}>
            <View style={styles.sectionLine} />
            <Text style={styles.sectionText}>
              {sec.name} ROWS: ₹{sec.price}
            </Text>
            <View style={styles.sectionLine} />
          </View>
          {sec.rows.map((row) => {
            const y = map.rowsY[ri++].y;
            return row.seats.map((seat) => {
              const key = `${row.label}-${seat.n}`;
              const left = colX(seat.n);
              if (seat.state === 'occupied') {
                return (
                  <View key={key} style={[styles.seat, { left, top: y }]}>
                    <Text style={styles.cross}>×</Text>
                  </View>
                );
              }
              const on = picked.includes(key);
              return (
                <Pressable
                  key={key}
                  onPress={() => onToggle(key)}
                  style={[styles.seat, styles.seatAvailable, on && styles.seatPicked, { left, top: y }]}>
                  <Text style={[styles.seatNum, on && { color: ds.white }]}>{seat.n}</Text>
                </Pressable>
              );
            });
          })}
        </View>
      ))}
      <Screen top={map.height - SCREEN_H + 14} />
    </>
  );
});

/** The screen: a lit band seen in perspective, its near edge bowed. */
function Screen({ top }: { top: number }) {
  const w = CANVAS_W - PAD_X * 2 + 20;
  const h = 34;
  const inset = 26;
  return (
    <Svg width={w} height={h + 6} style={{ position: 'absolute', left: PAD_X - 10, top }}>
      <Defs>
        <SvgGradient id="glow" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={ds.purple} stopOpacity={0.15} />
          <Stop offset="1" stopColor={ds.purple} stopOpacity={0.75} />
        </SvgGradient>
      </Defs>
      <Path d={`M ${inset} 2 L ${w - inset} 2 L ${w} ${h} Q ${w / 2} ${h - 12} 0 ${h} Z`} fill="url(#glow)" />
      <Path d={`M 0 ${h} Q ${w / 2} ${h - 12} ${w} ${h}`} stroke="#8D72FF" strokeWidth={2.5} fill="none" />
    </Svg>
  );
}

function Minimap({
  map,
  vw,
  vh,
  s,
  tx,
  ty,
  visible,
}: {
  map: Layout;
  vw: number;
  vh: number;
  s: SharedValue<number>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  visible: SharedValue<number>;
}) {
  const m = MINIMAP_W / CANVAS_W;
  const H = map.height * m;
  const box = useAnimatedStyle(() => {
    const k = s.get();
    const x = Math.max(0, (-tx.get() / k) * m);
    const y = Math.max(0, (-ty.get() / k) * m);
    return {
      left: x,
      top: y,
      width: Math.min(MINIMAP_W - x, (vw / k) * m),
      height: Math.min(H - y, (vh / k) * m),
    };
  });
  const fade = useAnimatedStyle(() => ({ opacity: visible.get() }));
  return (
    <Animated.View pointerEvents="none" style={[styles.minimap, { width: MINIMAP_W + 16, height: H + 16 }, fade]}>
      <View style={{ width: MINIMAP_W, height: H }}>
        {map.sections.map((sec, si) =>
          sec.rows.map((row, i) => {
            const y = map.rowsY[map.sections.slice(0, si).reduce((n, x) => n + x.rows.length, 0) + i].y;
            return row.seats.map((seat) => (
              <View
                key={`${row.label}-${seat.n}`}
                style={[
                  styles.miniSeat,
                  {
                    left: colX(seat.n) * m,
                    top: y * m,
                    backgroundColor: seat.state === 'occupied' ? '#3A3940' : '#BDBCC2',
                  },
                ]}
              />
            ));
          }),
        )}
        <View style={[styles.miniScreen, { top: H - SCREEN_H * m + 8 }]} />
        <Animated.View style={[styles.miniBox, box]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ds.bgDeep },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, gap: 14 },
  back: { width: 32, height: 40, justifyContent: 'center' },
  title: { color: ds.text, fontFamily: font.semibold, fontSize: 18 },
  sub: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 13.5, marginTop: 2 },
  share: { alignItems: 'center', gap: 3 },
  shareText: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 11, textAlign: 'center', lineHeight: 13 },
  times: { flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 10 },
  timesDate: { width: 64, paddingLeft: 16, paddingTop: 6 },
  timesWeekday: { color: ds.textMuted, fontFamily: font.regular, fontSize: 13 },
  timesDay: { color: ds.text, fontFamily: font.medium, fontSize: 14.5, marginTop: 3 },
  timesList: { gap: 8, paddingRight: 16 },
  timeItem: { width: 104, alignItems: 'center' },
  timeBox: {
    width: '100%',
    height: 50,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: ds.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  timeBoxOn: { borderColor: ds.text, borderWidth: 1.5, backgroundColor: ds.surface },
  timeText: { color: ds.text, fontFamily: font.medium, fontSize: 15.5 },
  timeFormat: { color: ds.textMuted, fontFamily: font.regular, fontSize: 11, marginTop: 6, letterSpacing: 0.3 },
  hall: { flex: 1, overflow: 'hidden' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: ds.text, fontFamily: font.regular, fontSize: 15 },
  viewport: { flex: 1, overflow: 'hidden' },
  canvas: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' },
  seat: {
    position: 'absolute',
    width: SEAT,
    height: SEAT,
    borderRadius: 5,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatAvailable: { borderWidth: 1, borderColor: '#9A99A0' },
  seatPicked: { backgroundColor: ds.purple, borderColor: ds.purple },
  seatNum: { color: '#D8D7DC', fontFamily: font.regular, fontSize: 8.5 },
  cross: { color: '#5E5D64', fontSize: 11, lineHeight: 13 },
  sectionHead: {
    position: 'absolute',
    left: PAD_X,
    right: PAD_X,
    height: SECTION_H,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: '#3A3940' },
  sectionText: { color: '#CFCED4', fontFamily: font.regular, fontSize: 10.5, letterSpacing: 0.4 },
  rowLabel: {
    position: 'absolute',
    left: 4,
    top: 0,
    width: 16,
    height: 15,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14,13,16,0.9)',
  },
  rowLabelText: { color: '#8D8C92', fontFamily: font.medium, fontSize: 10 },
  minimap: {
    position: 'absolute',
    left: 12,
    top: 6,
    padding: 8,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(0,0,0,0.92)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  miniSeat: { position: 'absolute', width: 3, height: 3, borderRadius: 0.5 },
  miniScreen: { position: 'absolute', left: 10, right: 10, height: 2, borderRadius: 1, backgroundColor: ds.purple },
  miniBox: { position: 'absolute', borderWidth: 1.5, borderColor: ds.green, borderRadius: 4 },
  footer: { alignItems: 'center', paddingTop: 14, backgroundColor: ds.bgDeep },
  screenThisWay: { color: '#7F63FF', fontFamily: font.semibold, fontSize: 12.5, letterSpacing: 3.5 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 20, marginTop: 22, height: 56 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendSeat: { width: 18, height: 18, borderRadius: 4 },
  legendText: { color: ds.text, fontFamily: font.regular, fontSize: 14 },
  pay: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginHorizontal: 14,
    marginTop: 14,
    height: 64,
    paddingLeft: 18,
    paddingRight: 8,
    borderRadius: 32,
    borderCurve: 'continuous',
    backgroundColor: ds.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: ds.borderHi,
  },
  payTotal: { color: ds.text, fontFamily: font.semibold, fontSize: 18 },
  paySeats: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 12.5, marginTop: 1 },
  payBtn: { height: 48, paddingHorizontal: 28, borderRadius: 24, backgroundColor: ds.white, justifyContent: 'center' },
  payBtnText: { color: '#111', fontFamily: font.semibold, fontSize: 16 },
});
