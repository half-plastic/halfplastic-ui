import { StatusBar } from 'expo-status-bar';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  clamp,
  makeMutable,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { layOut, pageTo, rubber, useCamera, zoomTo, type Rect } from './camera';
import { Footer } from './footer';
import { Header, Scrim } from './header';
import { KeyBar, type Modifier } from './key-bar';
import type { MenuProps } from './menu.types';
import { Minimap } from './minimap';
import type { Host, Pane, Tab } from './model';
import { OverviewPage } from './overview-page';
import { columns } from './pane-view';
import { press, type Key } from './shell';
import { TabTile } from './tab-tile';
import { metrics, PUSH, SLIDE, useLook } from './theme';
import { useKeyboardHeight } from './use-keyboard-height';
import type { Actions, Place } from './use-rex';

type Props = {
  hosts: Host[];
  act: Actions;
  place: Place;
  onSelect: (id: string) => void;
  /** 0: the list of machines. 1: this. */
  push: SharedValue<number>;
  still: SharedValue<boolean>;
  width: number;
  height: number;
  inset: number;
  bottom: number;
};

const dismiss = () => Keyboard.dismiss();

/** A flick or a long pull goes to the next one along; anything less goes back. */
function landing(at: number, velocity: number, last: number) {
  'worklet';
  const to = velocity > 0.7 ? Math.ceil(at) : velocity < -0.7 ? Math.floor(at) : Math.round(at);
  return clamp(to, 0, last);
}

/** Everything past the list: a tab's terminal, and the overview it shrinks into. */
export function Workspace({ hosts, act, place, onSelect, push, still, width, height, inset, bottom }: Props) {
  const { palette, setScheme } = useLook();
  const { tab } = place;
  const camera = useCamera(width);
  const { zoom, veil, page, focus } = camera;
  const keyboard = useKeyboardHeight();

  const [viewed, setViewed] = useState(place.host.id);
  const host = hosts.find((h) => h.id === viewed) ?? place.host;
  const [live, setLive] = useState(true);
  const [typing, setTyping] = useState(false);
  const [front, setFront] = useState(place.session);
  const [over, setOver] = useState(false);
  const [held, setHeld] = useState<Modifier | null>(null);
  /** The terminal has the screen to itself; and whether they have been to the overview. */
  const [there, setThere] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  useAnimatedReaction(
    () => push.get() > 0.99,
    (now, before) => {
      if (now !== before) scheduleOnRN(setThere, now);
    },
  );
  const input = useRef<TextInputInstance>(null);

  // Opening a tab from the list may bring another machine with it.
  const [last, setLast] = useState(tab.id);
  if (last !== tab.id) {
    setLast(tab.id);
    setViewed(place.host.id);
  }

  /* Where everything lies in the overview. */
  const layouts = useMemo(() => host.sessions.map((s) => layOut(s.tabs.length, width, height, inset, bottom)), [host.sessions, width, height, inset, bottom]);
  const [scrolls] = useState(() => new Map<string, SharedValue<number>>());
  const scrollOf = (id: string) => {
    let s = scrolls.get(id);
    if (!s) scrolls.set(id, (s = makeMutable(0)));
    return s;
  };
  const pages = host.sessions.map((s, i) => ({ id: s.id, tabs: s.tabs.map((t) => t.id), ...layouts[i], scroll: scrollOf(s.id) }));
  const lastPage = Math.max(0, pages.length - 1);

  const aim = (rect: Rect, at: number, scroll: number) => focus.set({ ...rect, y: rect.y - scroll, page: at });

  // While a tab fills the screen the camera stays on it, wherever changes to the list have moved it.
  const here = viewed === place.host.id ? pages[place.session] : undefined;
  const rect = here?.rects[place.index];
  useLayoutEffect(() => {
    if (!live || !rect || !here) return;
    aim(rect, place.session, here.scroll.get());
    page.set(place.session);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, rect?.x, rect?.y, rect?.w, place.session, tab.id]);

  /** Scrolls the page behind the tab so that its thumbnail will be in view, before there is anything to see. */
  const reveal = () => {
    'worklet';
    if (!here || !rect || zoom.get() > 0.02) return;
    const low = rect.y + rect.h + 46 - (height - bottom - 107);
    const high = rect.y - (inset + metrics.round + 34);
    const to = clamp(Math.min(Math.max(here.scroll.get(), low), high), 0, here.over);
    here.scroll.set(to);
    focus.set({ ...rect, y: rect.y - to, page: place.session });
  };

  /* The overview, in and out. */
  const wide = useSharedValue(false);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soon = (then: () => void, ms: number) => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(then, ms);
  };
  useEffect(() => () => void (pending.current && clearTimeout(pending.current)), []);

  const openOverview = () => {
    setZoomed(true);
    const wait = typing ? 260 : 0;
    dismiss();
    hideMap();
    reveal();
    setLive(false);
    soon(() => {
      // The header changes with the decision, not with the backdrop: its glass takes a moment of its own.
      setOver(true);
      wide.set(true);
      zoomTo(camera, 1);
    }, wait);
  };
  /** Grows a thumbnail to fill the screen. The camera turns to it first, which at rest moves nothing. */
  const enter = (to: Tab, at: Rect, on: number, scroll: number) => {
    if (pending.current) clearTimeout(pending.current);
    onSelect(to.id);
    setOver(false);
    wide.set(false);
    const y = at.y - scroll;
    // Caught on its way in or out, the turn has to be a move of its own.
    focus.set(zoom.get() > 0.97 ? { ...at, y, page: on } : withTiming({ ...at, y, page: on }, { duration: 180 }));
    if (Math.abs(page.get() - on) > 0.001) pageTo(camera, on);
    // One frame for the ring and the title to change hands before it moves.
    requestAnimationFrame(() => {
      setLive(true);
      zoomTo(camera, 0);
    });
  };
  const closeOverview = () => {
    if (here && rect) {
      enter(tab, rect, place.session, here.scroll.get());
      return;
    }
    setViewed(place.host.id);
    const home = layOut(place.host.sessions[place.session].tabs.length, width, height, inset, bottom);
    page.set(place.session);
    soon(() => enter(tab, home.rects[place.index], place.session, 0), 60);
  };
  const viewHost = (id: string) => {
    setViewed(id);
    setFront(0);
    page.set(id === place.host.id ? place.session : 0);
  };

  /* The minimap comes up with a change of pane and leaves a little after. */
  const map = useSharedValue(0);
  const showMap = () => {
    'worklet';
    map.set(withSequence(withTiming(1, { duration: 160 }), withDelay(1500, withTiming(0, { duration: 260 }))));
  };
  const hideMap = () => {
    'worklet';
    map.set(withTiming(0, { duration: 140 }));
  };
  const goPane = (to: number) => {
    act.setActive(tab.id, to);
    tab.slide.set(withSpring(to, SLIDE));
    showMap();
  };
  const count = tab.panes.length;
  useEffect(() => {
    // A pane came or went: slide over to whichever is current now.
    tab.slide.set(withSpring(tab.active, SLIDE));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  const addPane = () => {
    act.addPane(tab.id);
    showMap();
  };

  /* Sideways: between panes, or off the first one back to the list; between sessions in the overview. */
  const from = useSharedValue(0);
  const { slide } = tab;
  const pan = usePanGesture({
    maxPointers: 1,
    activeOffsetX: [-10, 10],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      'worklet';
      const moved = e.translationX / width;
      if (wide.get()) {
        cancelAnimation(page);
        from.set(page.get() + moved);
      } else {
        cancelAnimation(slide);
        cancelAnimation(push);
        from.set((push.get() < 0.999 ? push.get() - 1 : slide.get()) + moved);
        if (count > 1) map.set(withTiming(1, { duration: 160 }));
      }
    },
    onUpdate: (e) => {
      'worklet';
      const at = from.get() - e.translationX / width;
      if (wide.get()) {
        const past = at < 0 ? at : at > lastPage ? at - lastPage : 0;
        page.set(at - past + rubber(past));
        return;
      }
      if (at < 0) {
        still.set(false);
        slide.set(0);
        push.set(clamp(1 + at, 0, 1));
      } else {
        push.set(1);
        slide.set(at > count - 1 ? count - 1 + rubber(at - count + 1) : at);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const velocity = -e.velocityX / width;
      if (wide.get()) {
        pageTo(camera, landing(page.get(), velocity, lastPage), velocity);
        return;
      }
      if (push.get() < 0.999) {
        const leave = velocity < -0.7 || (velocity < 0.7 && push.get() < 0.55);
        push.set(withSpring(leave ? 0 : 1, { ...PUSH, velocity }));
        if (leave) scheduleOnRN(dismiss);
        hideMap();
        return;
      }
      const to = landing(slide.get(), velocity, count - 1);
      slide.set(withSpring(to, { ...SLIDE, velocity }));
      scheduleOnRN(act.setActive, tab.id, to);
      if (count > 1) showMap();
    },
  });

  /* Pinch: the thumbnail's edges stay under the fingers. */
  const origin = useSharedValue(0);
  const pinching = useSharedValue(false);
  const choose = (id: string) => onSelect(id);
  const pinchEnd = (open: boolean) => {
    if (open) return;
    setLive(true);
  };
  const pinchStart = () => {
    setZoomed(true);
    dismiss();
    setLive(false);
  };
  const pinch = usePinchGesture({
    onActivate: (e) => {
      'worklet';
      if (push.get() < 0.99) {
        pinching.set(false);
        return;
      }
      if (wide.get() && zoom.get() > 0.9) {
        // In the overview it opens whatever it is over.
        const on = Math.round(page.get());
        const { rects, tabs, scroll } = pages[on] ?? { rects: [], tabs: [], scroll: page };
        const hit = rects.findIndex((r) => {
          const y = r.y - scroll.get();
          return e.focalX > r.x - 8 && e.focalX < r.x + r.w + 8 && e.focalY > y - 8 && e.focalY < y + r.h + 40;
        });
        if (hit < 0) {
          pinching.set(false);
          return;
        }
        focus.set({ ...rects[hit], y: rects[hit].y - scroll.get(), page: on });
        page.set(on);
        scheduleOnRN(choose, tabs[hit]);
      }
      cancelAnimation(zoom);
      cancelAnimation(veil);
      reveal();
      pinching.set(true);
      origin.set(clamp(zoom.get(), 0, 1));
      hideMap();
      scheduleOnRN(pinchStart);
    },
    onUpdate: (e) => {
      'worklet';
      if (!pinching.get()) return;
      const w = focus.get().w;
      const now = (width - (width - w) * origin.get()) * e.scale;
      const p = (width - now) / (width - w);
      zoom.set(p < 0 ? 0 : p > 1 ? 1 + rubber((width * (p - 1)) / 2000) * 0.5 : p);
      veil.set(clamp(p * 1.7, 0, 1));
    },
    onDeactivate: (e) => {
      'worklet';
      if (!pinching.get()) return;
      pinching.set(false);
      const w = focus.get().w;
      const velocity = clamp((-width * e.velocity) / (width - w), -12, 12);
      const open = zoom.get() + velocity * 0.1 > 0.5;
      wide.set(open);
      zoomTo(camera, open ? 1 : 0, velocity);
      scheduleOnRN(pinchEnd, open);
    },
  });
  const gestures = useSimultaneousGestures(pan, pinch);

  /* What React has to know about the moving parts, told as they pass the middle. */
  useAnimatedReaction(
    () => clamp(Math.round(page.get()), 0, lastPage),
    (now, before) => {
      if (now !== before) scheduleOnRN(setFront, now);
    },
  );
  useAnimatedReaction(
    () => veil.get() > 0.4,
    (now, before) => {
      if (now !== before) scheduleOnRN(setOver, now);
    },
  );

  /* Typing goes through an invisible field; the pane draws what is in it. */
  const pane = tab.panes[tab.active];
  const cols = columns(width);
  const edit = (change: (p: Pane) => Pane) => act.editPane(tab.id, change);
  const key = (k: Key) => edit((p) => press(p, k, cols));
  const enterLine = () => {
    if (pane.program === 'shell' && pane.draft.trim() === 'exit') closePane();
    else key('enter');
  };
  const type = (text: string) => {
    const added = text.length > pane.draft.length ? text[pane.caret] : '';
    if (held === 'control' && added) {
      setHeld(null);
      if (added === 'c') key('interrupt');
      else if (added === 'l') key('clear');
      return;
    }
    if (held) setHeld(null);
    if (pane.program === 'neovim' || pane.program === 'git') {
      const move = ({ h: 'left', j: 'down', k: 'up', l: 'right' } as const)[text.slice(-1) as 'h'];
      if (move) key(move);
      return;
    }
    const next = held === 'shift' && added ? text.slice(0, pane.caret) + added.toUpperCase() + text.slice(pane.caret + 1) : text;
    edit((p) => ({ ...p, draft: next, caret: Math.max(0, p.caret + next.length - p.draft.length) }));
  };

  const leave = () => {
    dismiss();
    still.set(false);
    push.set(withSpring(0, PUSH));
  };
  const closePane = () => {
    if (count > 1) {
      act.closePane(tab.id);
      showMap();
      return;
    }
    // The tab goes with its last pane, once it is out of sight.
    leave();
    soon(() => act.closeTab(tab.id), 420);
  };

  const looks: MenuProps['groups'][number] = {
    title: 'Appearance',
    items: [
      { label: 'Light', sf: 'sun.max', on: palette.scheme === 'light', onPress: () => setScheme('light') },
      { label: 'Dark', sf: 'moon', on: palette.scheme === 'dark', onPress: () => setScheme('dark') },
    ],
  };
  const overview = { label: live ? 'Tab Overview' : 'Close Overview', sf: 'square.grid.2x2', onPress: live ? openOverview : closeOverview } as const;
  const groups: MenuProps['groups'] = [
    {
      items: live
        ? [{ label: 'New Pane', sf: 'plus.rectangle.on.rectangle', onPress: addPane }, overview, { label: 'Clear', sf: 'eraser', onPress: () => key('clear') }]
        : [overview],
    },
    looks,
    ...(live ? [{ items: [{ label: count > 1 ? 'Close Pane' : 'Close Tab', sf: 'xmark', destructive: true, onPress: closePane } as const] }] : []),
  ];

  // Rounded like the phone's own corners on the way in; square once there, so nothing shows behind them.
  const sheet = useAnimatedStyle(() => ({ borderRadius: push.get() > 0.999 ? 0 : DISPLAY_CORNER_RADIUS, transform: [{ translateX: (1 - push.get()) * width }] }));
  const black = useAnimatedStyle(() => ({ opacity: veil.get() }));

  return (
    <>
      <StatusBar style={over || palette.scheme === 'dark' ? 'light' : 'dark'} />
      <Animated.View style={[styles.sheet, { backgroundColor: palette.term }, sheet]}>
        <GestureDetector gesture={gestures}>
          <View style={StyleSheet.absoluteFill}>
            <Animated.View style={[StyleSheet.absoluteFill, styles.black, black]} />
            {pages.map((p, i) => (
              <OverviewPage key={p.id} over={p.over} scroll={p.scroll} active={!live && i === front}>
                {host.sessions[i].tabs.map((t, j) => (
                  <TabTile
                    key={t.id}
                    tab={t}
                    rect={p.rects[j]}
                    page={i}
                    scroll={p.scroll}
                    camera={camera}
                    keyboard={keyboard}
                    width={width}
                    height={height}
                    inset={inset}
                    selected={t.id === tab.id}
                    live={live && t.id === tab.id}
                    typing={typing}
                    onOpen={enter}
                    onType={() => input.current?.focus()}
                    onPane={goPane}
                    onAdd={addPane}
                  />
                ))}
              </OverviewPage>
            ))}
            <Scrim camera={camera} inset={inset} />
            <Minimap tab={tab} inset={inset} shown={map} />
            <Footer hosts={hosts} host={host} front={front} camera={camera} bottom={bottom} active={!live} onHost={viewHost} />
          </View>
        </GestureDetector>
        <KeyBar
          keyboard={keyboard}
          width={width}
          held={held}
          onHold={(k) => setHeld((h) => (h === k ? null : k))}
          onKey={key}
          onHide={dismiss}
          commands={groups}
        />
        <TextInput
          ref={input}
          accessible={false}
          value={pane.draft}
          selection={{ start: Math.min(pane.caret, pane.draft.length), end: Math.min(pane.caret, pane.draft.length) }}
          onChangeText={type}
          onSubmitEditing={enterLine}
          submitBehavior="submit"
          onFocus={() => setTyping(true)}
          onBlur={() => {
            setTyping(false);
            setHeld(null);
          }}
          keyboardAppearance={palette.scheme}
          keyboardType="ascii-capable"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          caretHidden
          contextMenuHidden
          style={styles.input}
        />
      </Animated.View>
      <Header
        tab={tab}
        session={place.host.sessions[place.session].name}
        camera={camera}
        push={push}
        still={still}
        width={width}
        inset={inset}
        over={over}
        groups={groups}
        onBack={live ? leave : closeOverview}
        onTitle={live ? openOverview : closeOverview}
      />
      <Hint show={there && live && !typing && !zoomed} on={palette.scheme} at={{ x: 158, y: inset + metrics.round + 1 }} words={{ x: 98, y: 27 }} bend={0.22} text="see all tabs" />
    </>
  );
}


const styles = StyleSheet.create({
  sheet: { ...StyleSheet.absoluteFill, overflow: 'hidden', borderCurve: 'continuous' },
  black: { backgroundColor: '#000' },
  input: { position: 'absolute', left: 20, bottom: -60, width: 120, height: 30, opacity: 0 },
});
