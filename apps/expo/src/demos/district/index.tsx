import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';

import type { Movie, Show, Theatre } from './data';
import { Home, type Rect } from './home';
import { LanguageSheet } from './language-sheet';
import { MoviePager } from './movie-pager';
import { Pushed, type PushedHandle } from './pushed';
import { Seats } from './seats';
import { Showtimes } from './showtimes';
import { ds } from './theme';

/** `source` is the poster that was tapped: a movie in the spotlight has a tile further down as well. */
type Open = { list: Movie[]; index: number; from: Rect; source: ViewInstance | null; key: number };
type Route =
  | { kind: 'showtimes'; movie: Movie; language: string }
  | { kind: 'seats'; movie: Movie; theatre: Theatre; show: Show; day: number };
type Entry = Route & { key: number };

/**
 * District's movie booking: the Movies tab → movie cards that zoom out of the
 * poster and play the trailer (the Blinkit card pager, same team) → pick a
 * language → showtimes → a pinch-to-zoom seat map.
 */
export function DistrictScreen() {
  const [open, setOpen] = useState<Open | null>(null);
  const [hyped, setHyped] = useState<Set<string>>(new Set());
  const [booking, setBooking] = useState<Movie | null>(null);
  const [stack, setStack] = useState<Entry[]>([]);
  const tiles = useRef(new Map<string, ViewInstance>());
  const pushed = useRef(new Map<number, PushedHandle | null>());

  const toggleHype = (id: string) =>
    setHyped((h) => {
      const n = new Set(h);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const registerTile = (id: string, view: ViewInstance | null) => {
    if (view) tiles.current.set(id, view);
    else tiles.current.delete(id);
  };
  const measureTile = (id: string) =>
    new Promise<Rect | null>((resolve) => {
      const tapped = open && open.list[open.index]?.id === id ? open.source : null;
      const v = tapped ?? tiles.current.get(id);
      if (!v) return resolve(null);
      v.measureInWindow((x, y, w, h) => resolve(w > 0 ? { x, y, width: w, height: h } : null));
    });

  const push = (r: Route) => setStack((s) => [...s, { ...r, key: Date.now() }]);
  const pop = (key: number) => setStack((s) => s.filter((e) => e.key !== key));
  const back = (key: number) => pushed.current.get(key)?.back();

  const book = (m: Movie) => {
    // One language only: nothing to choose, straight to showtimes.
    if (m.dubs.length === 0) push({ kind: 'showtimes', movie: m, language: m.language });
    else setBooking(m);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" animated />
      <Home
        onOpenMovie={(list, index, from, source) => setOpen({ list, index, from, source, key: Date.now() })}
        onBook={book}
        registerTile={registerTile}
        hyped={hyped}
        toggleHype={toggleHype}
      />

      {open && (
        <MoviePager
          key={open.key}
          list={open.list}
          index={open.index}
          from={open.from}
          measureTile={measureTile}
          onBook={book}
          hyped={hyped}
          toggleHype={toggleHype}
          covered={stack.length > 0 || booking !== null}
          onClosed={() => setOpen(null)}
        />
      )}

      {stack.map((e) => (
        <Pushed key={e.key} ref={(h) => void pushed.current.set(e.key, h)} onPopped={() => pop(e.key)}>
          {e.kind === 'showtimes' ? (
            <Showtimes
              movie={e.movie}
              language={e.language}
              hyped={hyped.has(e.movie.id)}
              onHype={() => toggleHype(e.movie.id)}
              onBack={() => back(e.key)}
              onPickShow={(theatre, show, day) => push({ kind: 'seats', movie: e.movie, theatre, show, day })}
            />
          ) : (
            <Seats movie={e.movie} theatre={e.theatre} show={e.show} day={e.day} onBack={() => back(e.key)} />
          )}
        </Pushed>
      ))}

      <LanguageSheet
        movie={booking}
        onDismiss={() => setBooking(null)}
        onProceed={(m, language) => {
          setBooking(null);
          push({ kind: 'showtimes', movie: m, language });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ds.bg },
});
