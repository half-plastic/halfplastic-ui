import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { Bar } from './bar';
import { CartSheet } from './cart-sheet';
import type { Product } from './data';
import { Dim } from './dim';
import { Feed } from './feed';
import { Page } from './page';
import { StageContext, type OpenPage, type Stage } from './stage';
import { BUD, fontSources, sh, TOSS } from './theme';
import { TossCard, useToss } from './toss';
import { useCart } from './use-cart';

const HOME = 0;

type Adding = { page: number; product: Product };

/**
 * A store's feed, the product pages that grow out of its tiles, and the cart
 * they are thrown into.
 */
function Shop() {
  const depth = useSharedValue(0);
  const grip = useSharedValue(0);
  const hidden = useSharedValue('');
  const bud = useSharedValue(0);
  const swiped = useSharedValue(false);
  const toss = useToss();
  const cart = useCart();

  const [pages, setPages] = useState<OpenPage[]>([]);
  const [leaving, setLeaving] = useState<ReadonlySet<number>>(new Set());
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const [tab, setTab] = useState(HOME);
  const [adding, setAdding] = useState<Adding | null>(null);
  const [flying, setFlying] = useState<Product | null>(null);
  const [orders, setOrders] = useState(0);
  const [sheet, setSheet] = useState(false);

  const ids = useRef(1);
  const closers = useRef(new Map<number, () => void>());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, then: () => void) => timers.current.push(setTimeout(then, ms));

  const up = pages.filter((p) => !leaving.has(p.id));
  const top = up.at(-1);

  const back = () => {
    if (top) closers.current.get(top.id)?.();
  };

  const bringOutCart = () => bud.set(withSpring(1, BUD));

  const stage: Stage = useMemo(
    () => ({
      depth,
      grip,
      hidden,
      toss,
      unlessSwiped: (then) => () => {
        if (!swiped.get()) then();
      },
      swiped,
      cart,
      saved,
      orders,
      adding: adding?.page ?? null,
      open: (product, tile, from) => {
        const page = { id: ids.current++, product, tile, from };
        // One still on its last few points home gives way at once.
        setPages((all) => [...all.filter((p) => !leaving.has(p.id)), page]);
      },
      toggleSaved: (id) =>
        setSaved((s) => {
          const next = new Set(s);
          if (!next.delete(id)) next.add(id);
          return next;
        }),
      addToCart: (page, count, centre) => {
        if (adding) return;
        setAdding({ page: page.id, product: page.product });
        setFlying(page.product);
        bringOutCart();
        const landed = () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
          cart.add(page.product, count);
        };
        scheduleOnUI(toss.start, page.id, centre, landed);
        later(TOSS.sheet, () => setSheet(true));
      },
      buyNow: (product, count) => {
        if (adding) return;
        cart.add(product, count);
        bringOutCart();
        setSheet(true);
      },
    }),
    // Shared values and refs stay the same for good.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, saved, orders, adding, leaving],
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <StageContext value={stage}>
        <Feed />
        {pages.map((page, i) => (
          <Page
            key={page.id}
            page={page}
            first={i === 0}
            register={(id, close) => {
              closers.current.set(id, close);
              return () => closers.current.delete(id);
            }}
            onLeaving={(id) => {
              setLeaving((s) => new Set(s).add(id));
              // Back on the feed, whichever tab the page was opened from.
              if (i === 0) setTab(HOME);
            }}
            onCaught={(id) =>
              setLeaving((s) => {
                const next = new Set(s);
                next.delete(id);
                return next;
              })
            }
            onGone={(id) => {
              setPages((all) => all.filter((p) => p.id !== id));
              setLeaving((s) => {
                const next = new Set(s);
                next.delete(id);
                return next;
              });
            }}
          />
        ))}
        <Bar
          tab={tab}
          onTab={(i) => {
            if (i === HOME) back();
            setTab(i);
          }}
          open={up.length > 0}
          onBack={back}
          onCart={() => setSheet(true)}
          bud={bud}
          count={adding ? 0 : cart.count}
        />
        <TossCard toss={toss} product={flying} />
        <Dim on={sheet} onPress={() => setSheet(false)} />
        <CartSheet
          open={sheet}
          onClose={() => setSheet(false)}
          onUp={() => {
            // Out of sight: the button is itself again and the count takes the card's place.
            setAdding(null);
            scheduleOnUI(toss.clear);
          }}
          onOrdered={() => {
            setSheet(false);
            setOrders((n) => n + 1);
            later(260, () => {
              cart.empty();
              bud.set(withSpring(0, BUD));
            });
          }}
        />
      </StageContext>
    </View>
  );
}

export function ShopScreen() {
  const [loaded] = useFonts(fontSources);
  if (!loaded) return <View style={styles.root} />;
  return <Shop />;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: sh.page, overflow: 'hidden' } });
