import type { SFSymbol } from 'expo-symbols';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { Eth, You } from './bits';
import { fam, type Nft } from './theme';

type Ion = ComponentProps<typeof Icon>['ion'];

function Heading({ sf, ion, children }: { sf: SFSymbol; ion: Ion; children: string }) {
  return (
    <View style={styles.heading}>
      <Icon sf={sf} ion={ion} size={16} color={fam.muted} />
      <Text style={styles.headingText}>{children}</Text>
    </View>
  );
}

function Rule({ color }: { color: string }) {
  return <View style={[styles.rule, { backgroundColor: color }]} />;
}

/** A paragraph that opens up to show the rest. */
function Expandable({ text, more }: { text: string; more: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Animated.View layout={LinearTransition.duration(240)}>
      <Text style={styles.body}>{open ? `${text} ${more}` : text}</Text>
      <Pressable style={styles.readMore} onPress={() => setOpen((o) => !o)} hitSlop={10} accessibilityRole="button">
        <Text style={styles.readMoreText}>{open ? 'Read Less' : 'Read More'}</Text>
        <Icon sf={open ? 'chevron.up' : 'chevron.down'} ion={open ? 'chevron-up' : 'chevron-down'} size={11} color={fam.text} weight="bold" />
      </Pressable>
    </Animated.View>
  );
}

function Stat({ label, loading, children }: { label: string; loading: boolean; children: ReactNode }) {
  return (
    <View style={styles.stat}>
      <Pressable style={styles.statLabel} hitSlop={10} accessibilityRole="button" accessibilityLabel={`About ${label}`}>
        <Text style={styles.statLabelText}>{label}</Text>
        <Icon sf="info.circle" ion="information-circle-outline" size={13} color={fam.muted} />
      </Pressable>
      <View style={styles.statValue}>
        {loading ? (
          <Animated.View key="skeleton" exiting={FadeOut.duration(160)} style={styles.skeleton} />
        ) : (
          <Animated.View key="value" entering={FadeIn.duration(260)} style={styles.statRow}>
            {children}
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function InfoRow({ sf, ion, label, shaded, children }: { sf: SFSymbol; ion: Ion; label: string; shaded?: string; children: ReactNode }) {
  return (
    <View style={[styles.infoRow, shaded ? { backgroundColor: shaded } : null]}>
      <Icon sf={sf} ion={ion} size={15} color={fam.muted} />
      <Text style={styles.infoLabel}>{label}</Text>
      {children}
    </View>
  );
}

type Props = {
  nft: Nft;
  /** The numbers are "fetched" each time the details open. */
  loading: boolean;
};

/** Everything under the name: prices, owner, and the long read below the fold. */
export function Details({ nft, loading }: Props) {
  return (
    <View>
      <Rule color={nft.line} />

      <View style={styles.stats}>
        <Stat label="Last Sale" loading={loading}>
          <Text style={styles.none}>No Sales Yet</Text>
        </Stat>
        <View style={[styles.statSplit, { backgroundColor: nft.line }]} />
        <Stat label="Floor Price" loading={loading}>
          <Eth size={18} />
          <Text style={styles.price}>{nft.floor}</Text>
        </Stat>
      </View>

      <Pressable style={[styles.owner, { backgroundColor: nft.raised }]} accessibilityRole="button" accessibilityLabel="Owned by you">
        <Text style={styles.ownerLabel}>Owned by</Text>
        <You size={16} />
        <Text style={styles.ownerName}>You</Text>
      </Pressable>

      <View style={styles.section}>
        <Heading sf="text.alignleft" ion="reorder-three-outline">
          Description
        </Heading>
        <Expandable text={nft.description} more={nft.more} />
      </View>
      <Rule color={nft.line} />

      <View style={styles.section}>
        <Heading sf="square.stack.3d.up" ion="layers-outline">
          Traits
        </Heading>
        <View style={styles.traits}>
          {nft.traits.map((t) => (
            <Pressable
              key={t.label}
              style={[styles.trait, { backgroundColor: nft.raised }]}
              accessibilityRole="button"
              accessibilityLabel={`${t.label}, ${t.value}`}>
              <Text style={styles.traitValue}>{t.value}</Text>
              <Text style={styles.traitLabel}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Rule color={nft.line} />

      <View style={styles.section}>
        <Heading sf="questionmark.circle" ion="help-circle-outline">
          {`About ${nft.collection}`}
        </Heading>
        <Expandable text={nft.about} more={nft.more} />
      </View>
      <Rule color={nft.line} />

      <View style={styles.section}>
        <Heading sf="link" ion="link-outline">
          Links
        </Heading>
        <Pressable style={[styles.link, { backgroundColor: nft.raised }]} accessibilityRole="button" accessibilityLabel="Contract address">
          <Icon sf="doc.text" ion="document-text-outline" size={15} color={fam.text} />
          <Text style={styles.linkText}>Contract Address</Text>
        </Pressable>
      </View>

      <Text style={styles.caption}>ADDITIONAL INFO</Text>
      <View style={styles.table}>
        <InfoRow sf="doc.text" ion="document-text-outline" label="Contract">
          <Text style={styles.infoValue}>{nft.contract}</Text>
        </InfoRow>
        <InfoRow sf="number" ion="keypad-outline" label="Token ID" shaded={nft.row}>
          <Text style={styles.infoValue}>{nft.tokenId}</Text>
        </InfoRow>
        <InfoRow sf="person.circle" ion="person-circle-outline" label="Previous Owners">
          <Text style={styles.infoValue}>{nft.owners}</Text>
        </InfoRow>
        <InfoRow sf="point.3.connected.trianglepath.dotted" ion="git-network-outline" label="Chain" shaded={nft.row}>
          <Eth size={16} />
          <Text style={[styles.infoValue, styles.chain]}>Ethereum</Text>
        </InfoRow>
        <InfoRow sf="asterisk" ion="medical-outline" label="Token Standard">
          <Text style={styles.infoValue}>ERC-721</Text>
        </InfoRow>
      </View>

      <View style={styles.note}>
        <Icon sf="lightbulb" ion="bulb-outline" size={14} color={fam.faint} />
        <Text style={styles.noteText}>
          We use publicly available data from the blockchain, as well as data procured by Family and related sources.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rule: {
    height: 1,
    opacity: 0.9,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 119,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
  },
  statSplit: {
    width: 1,
    height: 46,
  },
  statLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabelText: {
    color: fam.muted,
    fontSize: 15,
  },
  statValue: {
    height: 24,
    justifyContent: 'center',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  skeleton: {
    width: 90,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  none: {
    color: fam.faint,
    fontSize: 13.5,
  },
  price: {
    color: fam.text,
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  owner: {
    height: 43,
    borderRadius: 12,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ownerLabel: {
    color: fam.muted,
    fontSize: 15,
  },
  ownerName: {
    color: fam.text,
    fontSize: 15,
    fontWeight: '500',
  },
  section: {
    paddingTop: 35,
    paddingBottom: 34,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  headingText: {
    color: fam.text,
    fontSize: 17,
    fontWeight: '500',
  },
  body: {
    color: fam.muted,
    fontSize: 17,
    lineHeight: 24,
  },
  readMore: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
  },
  readMoreText: {
    color: fam.text,
    fontSize: 17,
    fontWeight: '500',
  },
  traits: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  trait: {
    height: 55,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderCurve: 'continuous',
    justifyContent: 'center',
    gap: 1,
  },
  traitValue: {
    color: fam.text,
    fontSize: 17,
    fontWeight: '600',
  },
  traitLabel: {
    color: fam.faint,
    fontSize: 14,
  },
  link: {
    alignSelf: 'flex-start',
    height: 39,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  linkText: {
    color: fam.text,
    fontSize: 16,
    fontWeight: '500',
  },
  caption: {
    marginTop: 22,
    marginLeft: 3,
    color: fam.muted,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  table: {
    marginTop: 20,
  },
  infoRow: {
    height: 36,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  infoLabel: {
    flex: 1,
    color: fam.muted,
    fontSize: 16,
  },
  infoValue: {
    color: fam.text,
    fontSize: 16,
    fontWeight: '500',
  },
  chain: {
    marginLeft: -5,
  },
  note: {
    marginTop: 38,
    marginHorizontal: 10,
    gap: 12,
  },
  noteText: {
    color: fam.faint,
    fontSize: 12.5,
    lineHeight: 16.5,
  },
});
