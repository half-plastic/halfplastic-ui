import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import type { Card, Run } from './data';
import { CostHex, InkGem, LorePip } from './ink';
import { alpha, bd, RARITY } from './theme';

export const SIDE = 18;
const CHIP_W = 84;
const CHIP_H = 42;

function Rule() {
  return <View style={styles.rule} />;
}

/** Rules text: underlined keywords, ABILITY NAMES in caps, reminder text in italics. */
function Paragraph({ runs }: { runs: Run[] }) {
  return (
    <Text style={styles.body}>
      {runs.map((r, i) => (
        <Text
          key={i}
          style={
            r.s === 'kw' ? styles.keyword : r.s === 'name' ? styles.abilityName : r.s === 'rem' ? styles.reminder : null
          }>
          {r.t}
        </Text>
      ))}
    </Text>
  );
}

/**
 * A capsule of glass, drawn by hand rather than with the system's material:
 * the whole details block fades in and out, and real glass switches itself
 * off the moment anything above it is less than opaque.
 *
 * Clear chips are a thin pane: lit along the top edge, a shade darker in the
 * middle. A tinted chip is coloured glass lit from within: the colour is
 * deep at the centre and glows towards the rim, and a little of it spills
 * onto the page.
 */
function Chip({ label, children, tint }: { label: string; children: ReactNode; tint?: [string, string] }) {
  return (
    <View style={styles.chipColumn}>
      <View style={[styles.chip, tint ? { backgroundColor: tint[1], boxShadow: `0 2 12 ${alpha(tint[0], 0.3)}` } : styles.chipClear]}>
        {tint ? (
          <>
            <LinearGradient
              colors={[alpha(tint[0], 0.95), alpha(tint[0], 0), alpha(tint[0], 0), alpha(tint[0], 0.8)]}
              locations={[0, 0.42, 0.6, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                styles.chipSheen,
                { boxShadow: `inset 0 0 9 1 ${alpha(tint[0], 0.9)}, inset 0 1 0.5 rgba(255,255,255,0.55), inset 0 -1 1 rgba(255,255,255,0.18)` },
              ]}
            />
          </>
        ) : (
          <>
            <LinearGradient
              colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.055)']}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.chipSheen, styles.chipSheenClear]} />
          </>
        )}
        {children}
      </View>
      <Text style={styles.chipLabel}>{label}</Text>
    </View>
  );
}

function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipScroll}
      contentContainerStyle={styles.chipRow}>
      {children}
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

/** Everything under the card: name, type, rules text, then the facts as chips. */
export function Details({ card }: { card: Card }) {
  const rarity = RARITY[card.rarity];
  return (
    <View>
      <View style={styles.titleRow}>
        <Text style={styles.title} numberOfLines={1}>
          {card.name}
          {card.version ? <Text style={styles.version}>{`  ${card.version}`}</Text> : null}
        </Text>
        <View style={styles.cost}>
          <CostHex cost={card.cost} inkable={card.inkable} />
          <InkGem ink={card.ink} />
        </View>
      </View>
      <Rule />
      <Text style={styles.typeLine}>{card.typeLine}</Text>
      <Rule />
      <View style={styles.text}>
        {card.text.map((runs, i) => (
          <Paragraph key={i} runs={runs} />
        ))}
        {card.flavor ? <Text style={styles.flavor}>{card.flavor}</Text> : null}
      </View>
      <Rule />

      <Text style={styles.heading}>Information</Text>
      <ChipRow>
        <Chip label={card.rarity} tint={rarity.chip}>
          <LorePip size={13} color={rarity.chipText} />
          <Text style={[styles.setCode, { color: rarity.chipText }]}>{`SET ${card.setCode}`}</Text>
        </Chip>
        <Chip label={'Collector\nNumber'}>
          <Text style={styles.mono}>{`#${card.number}`}</Text>
        </Chip>
        <Chip label={`${card.ink}\nInk`}>
          <InkGem ink={card.ink} size={22} />
        </Chip>
        <Chip label={'Ink\nCost'}>
          <Text style={styles.mono}>{card.cost.toFixed(1)}</Text>
        </Chip>
        <Chip label={card.inkable ? 'Inkable' : 'Not\nInkable'}>
          <Icon
            sf={card.inkable ? 'drop.fill' : 'drop'}
            ion={card.inkable ? 'water' : 'water-outline'}
            size={17}
            color={card.inkable ? '#E3C27A' : bd.textFaint}
          />
        </Chip>
        {card.strength != null ? (
          <Chip label="Strength">
            <Text style={styles.mono}>{card.strength}</Text>
          </Chip>
        ) : null}
        {card.willpower != null ? (
          <Chip label="Willpower">
            <Text style={styles.mono}>{card.willpower}</Text>
          </Chip>
        ) : null}
        {card.lore != null ? (
          <Chip label="Lore">
            <LorePip size={12} />
            <Text style={styles.mono}>{card.lore}</Text>
          </Chip>
        ) : null}
      </ChipRow>
      <Rule />

      <Text style={styles.heading}>Legality</Text>
      <ChipRow>
        {['Core', 'Infinity'].map((format) => (
          <Chip key={format} label={format} tint={['#4CC97A', '#1F7A42']}>
            <Text style={styles.legal}>LEGAL</Text>
          </Chip>
        ))}
      </ChipRow>
      <Rule />

      <Text style={styles.heading}>Details</Text>
      <View style={styles.facts}>
        <Fact label="Set" value={card.setName} />
        {card.story ? <Fact label="Story" value={card.story} /> : null}
        {card.artist ? <Fact label="Artist" value={card.artist} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rule: {
    height: StyleSheet.hairlineWidth,
    marginLeft: SIDE,
    backgroundColor: bd.hairline,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIDE,
    height: 35,
    gap: 12,
  },
  title: {
    flex: 1,
    color: bd.text,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  version: {
    color: bd.textDim,
    fontWeight: '500',
  },
  cost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  typeLine: {
    paddingHorizontal: SIDE,
    paddingVertical: 8,
    color: bd.text,
    fontSize: 16,
    lineHeight: 19,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  text: {
    paddingHorizontal: SIDE,
    paddingTop: 9,
    paddingBottom: 12,
    gap: 6,
  },
  body: {
    color: bd.text,
    fontSize: 15.5,
    lineHeight: 19.5,
    letterSpacing: -0.2,
  },
  keyword: {
    textDecorationLine: 'underline',
  },
  abilityName: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  reminder: {
    color: bd.textDim,
    fontFamily: 'Georgia-Italic',
    fontSize: 14.5,
  },
  flavor: {
    color: bd.textFaint,
    fontFamily: 'Georgia-Italic',
    fontSize: 14.5,
    lineHeight: 19.5,
  },
  heading: {
    paddingHorizontal: SIDE,
    paddingTop: 14,
    color: bd.text,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  chipScroll: {
    flexGrow: 0,
  },
  chipRow: {
    paddingHorizontal: SIDE,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 6,
  },
  chipColumn: {
    width: CHIP_W,
    alignItems: 'center',
    gap: 7,
  },
  chip: {
    width: CHIP_W,
    height: CHIP_H,
    borderRadius: CHIP_H / 2,
    borderCurve: 'continuous',
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  chipClear: {
    backgroundColor: 'rgba(255,255,255,0.055)',
    boxShadow: '0 3 8 rgba(0,0,0,0.22)',
  },
  // The rim: light caught along the edges, drawn inside the capsule.
  chipSheen: {
    ...StyleSheet.absoluteFill,
    borderRadius: CHIP_H / 2,
    borderCurve: 'continuous',
  },
  chipSheenClear: {
    boxShadow: 'inset 0 1 0.5 rgba(255,255,255,0.3), inset 0 -1 0.5 rgba(255,255,255,0.1), inset 0 0 6 rgba(255,255,255,0.07)',
  },
  chipLabel: {
    color: bd.textFaint,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  setCode: {
    fontFamily: 'AvenirNextCondensed-DemiBold',
    fontSize: 16,
    letterSpacing: 0.2,
  },
  mono: {
    color: 'rgba(255,255,255,0.86)',
    fontFamily: 'Menlo-Regular',
    fontSize: 15,
  },
  legal: {
    color: '#FFFFFF',
    fontFamily: 'AvenirNextCondensed-DemiBold',
    fontSize: 15,
    letterSpacing: 0.6,
  },
  facts: {
    paddingHorizontal: SIDE,
    paddingTop: 8,
  },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 7,
  },
  factLabel: {
    color: bd.textDim,
    fontSize: 14,
  },
  factValue: {
    flexShrink: 1,
    color: bd.text,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'right',
  },
});
