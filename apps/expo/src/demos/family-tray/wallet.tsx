import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { TokenLogo, You } from './bits';
import { HELD, type Token } from './data';
import { Nope } from './nope';
import { font, ft } from './theme';

/** The wallet's page: everything that steps back when a screen opens. */
export function Wallet() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + 5 }]}>
      <View style={styles.header}>
        <View style={styles.owner}>
          <Nope label="Juniper’s wallet" style={styles.ownerRow} dip={0.96} hitSlop={4}>
            <You />
            <Text style={styles.name}>Juniper</Text>
          </Nope>
        </View>
        <Nope label="More">
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={19} color={ft.ink} weight="bold" />
        </Nope>
        <Nope label="Search" place={styles.search}>
          <Icon sf="magnifyingglass" ion="search" size={24} color={ft.ink} weight="semibold" />
        </Nope>
        <Nope label="Scan">
          <Icon sf="viewfinder" ion="scan-outline" size={25} color={ft.ink} weight="semibold" />
        </Nope>
      </View>

      <View style={styles.tabs}>
        <Nope label="Tokens" place={styles.tabSlot} dip={0.96}>
          <Text style={styles.tab}>Tokens</Text>
        </Nope>
        <Nope label="Collectibles" place={styles.tabSlot} dip={0.96}>
          <Text style={[styles.tab, styles.tabOff]}>Collectibles</Text>
        </Nope>
        <Text style={styles.total}>$38.80</Text>
      </View>
      <View style={styles.line} />

      {HELD.map((token) => (
        <Held key={token.id} token={token} />
      ))}
    </View>
  );
}

function Held({ token }: { token: Token }) {
  return (
    <Nope label={`${token.name}, ${token.value}`} style={styles.row} dip={0.985} hitSlop={0}>
      <TokenLogo token={token} />
      <View style={styles.rowText}>
        <Text style={styles.title}>{token.name}</Text>
        <Text style={styles.sub}>{token.amount}</Text>
      </View>
      <View style={styles.rowEnd}>
        <Text style={styles.title}>{token.value}</Text>
        <Text style={styles.sub}>{token.change}</Text>
      </View>
    </Nope>
  );
}

export const TAB_BAR = 50;

export function TabBar() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { height: TAB_BAR + insets.bottom, paddingBottom: insets.bottom }]}>
      <Nope label="Activity" hitSlop={14}>
        <Icon sf="clock" ion="time-outline" size={25} color={ft.inkFaint} weight="medium" />
      </Nope>
      <Nope label="Wallet" style={styles.card} hitSlop={14}>
        <View style={styles.cardSlot} />
      </Nope>
      <Nope label="Browser" hitSlop={14}>
        <Icon sf="safari" ion="compass-outline" size={25} color={ft.inkFaint} weight="medium" />
      </Nope>
      <Nope label="Messages" hitSlop={14}>
        <Icon sf="message" ion="chatbubble-outline" size={25} color={ft.inkFaint} weight="medium" />
      </Nope>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22 },
  owner: { flex: 1, alignItems: 'flex-start' },
  ownerRow: { flexDirection: 'row', alignItems: 'center' },
  name: { marginLeft: 13, fontFamily: font.bold, fontSize: 25, color: ft.ink, letterSpacing: -0.2 },
  search: { marginLeft: 23, marginRight: 21 },
  tabs: { height: 40, marginTop: 6, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 23 },
  tab: { fontFamily: font.semibold, fontSize: 17, color: ft.ink },
  tabSlot: { marginRight: 19 },
  tabOff: { fontFamily: font.medium, color: ft.inkFaint },
  total: { flex: 1, textAlign: 'right', fontFamily: font.semibold, fontSize: 19.5, color: ft.ink },
  line: { height: StyleSheet.hairlineWidth * 2, marginHorizontal: 23, marginTop: 7, marginBottom: 10, backgroundColor: ft.line },
  row: { height: 62.5, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 23 },
  rowText: { flex: 1, marginLeft: 13, gap: 1 },
  rowEnd: { alignItems: 'flex-end', gap: 1 },
  title: { fontFamily: font.semibold, fontSize: 16.5, lineHeight: 20, color: ft.ink },
  sub: { fontFamily: font.regular, fontSize: 14.5, lineHeight: 18, color: ft.inkSoft },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 61,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: ft.line,
  },
  card: { width: 27, height: 22, borderRadius: 6, borderCurve: 'continuous', backgroundColor: ft.ink },
  cardSlot: { width: 11, height: 2.5, borderRadius: 1.25, backgroundColor: ft.page, marginLeft: 5, marginTop: 5 },
});
