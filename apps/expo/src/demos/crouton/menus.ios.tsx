import { Button, Capsule, Circle, Divider, Host, Image, Label, Menu, Picker, Section, Text, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  contentShape,
  font,
  foregroundStyle,
  frame,
  menuOrder,
  pickerStyle,
  shapes,
  tag,
} from '@expo/ui/swift-ui/modifiers';

import { withTap } from '@/utils/haptics';
import { TEXT_SIZES, type DisplayMenuProps, type ShareMenuProps, type StepsMenuProps, type TextSize } from './menus.types';
import type { Units } from './scaling/quantity';
import { cr, metrics } from './theme';
import { TINTS, type Placement, type Tint } from './use-recipe';

const UNITS: { tag: Units; label: string }[] = [
  { tag: 'original', label: 'Original' },
  { tag: 'metric', label: 'Metric' },
  { tag: 'imperial', label: 'Imperial' },
];

const PLACEMENTS = [
  { tag: 'inline', label: 'Inline', icon: 'text.alignleft' },
  { tag: 'start', label: 'At Start', icon: 'list.dash' },
  { tag: 'end', label: 'At End', icon: 'text.alignright' },
] as const;

const TICKED = [pickerStyle('inline')];

/** What the display menu holds, wherever it opens from. */
export function DisplayItems({ recipe, onCopy }: Pick<DisplayMenuProps, 'recipe' | 'onCopy'>) {
  const placed = PLACEMENTS.find((p) => p.tag === recipe.placement);
  return (
    <>
      <Picker label="" selection={recipe.units} onSelectionChange={(v: Units) => recipe.setUnits(v)} modifiers={TICKED}>
        {UNITS.map((u) => (
          <Text key={u.tag} modifiers={[tag(u.tag)]}>
            {u.label}
          </Text>
        ))}
      </Picker>
      <Menu
        label={
          <>
            <Text>Quantity Placement</Text>
            <Text>{placed?.label ?? 'Inline'}</Text>
          </>
        }>
        <Picker label="" selection={recipe.placement} onSelectionChange={(v: Placement) => recipe.setPlacement(v)} modifiers={TICKED}>
          {PLACEMENTS.map((p) => (
            <Label key={p.tag} title={p.label} systemImage={p.icon} modifiers={[tag(p.tag)]} />
          ))}
        </Picker>
      </Menu>
      <Menu
        label={
          <>
            <Text>Color</Text>
            <Text>{recipe.tint}</Text>
          </>
        }>
        <Picker label="" selection={recipe.tint} onSelectionChange={(v: Tint) => recipe.setTint(v)} modifiers={TICKED}>
          {(Object.keys(TINTS) as Tint[]).map((t) => (
            <Text key={t} modifiers={[tag(t)]}>
              {t}
            </Text>
          ))}
        </Picker>
      </Menu>
      <Divider />
      <Button label="Copy" systemImage="doc.on.doc" onPress={withTap(onCopy)} />
    </>
  );
}

export function DisplayMenu({ recipe, onCopy }: DisplayMenuProps) {
  return (
    <Host style={{ width: 57, height: 25 }} colorScheme="dark" ignoreSafeArea="all">
      <Menu
        label={
          <ZStack modifiers={[frame({ width: 57, height: 25 }), contentShape(shapes.capsule())]}>
            <Capsule modifiers={[foregroundStyle(recipe.custom ? cr.blue : cr.blueDim)]} />
            <Image systemName="slider.horizontal.3" size={17} color={recipe.custom ? '#FFFFFF' : cr.blue} />
          </ZStack>
        }
        modifiers={[menuOrder('fixed'), accessibilityLabel('Ingredient display')]}>
        <DisplayItems recipe={recipe} onCopy={onCopy} />
      </Menu>
    </Host>
  );
}

export function ShareMenu({ onLink, onText, onMarkdown }: ShareMenuProps) {
  return (
    <Host style={{ width: 52, height: 52 }} colorScheme="dark" ignoreSafeArea="all">
      <Menu
        label={
          <ZStack modifiers={[frame({ width: 52, height: 52 }), contentShape(shapes.circle())]}>
            <Circle modifiers={[foregroundStyle(cr.share)]} />
            <Image systemName="square.and.arrow.up.fill" size={24} color={cr.shareInk} />
          </ZStack>
        }
        modifiers={[menuOrder('fixed'), accessibilityLabel('Share')]}>
        <Section>
          <Button label="Link" systemImage="link" onPress={withTap(onLink)} />
          <Button label="File" systemImage="doc" onPress={withTap(onText)} />
        </Section>
        <Section>
          <Button label="PDF" systemImage="doc.richtext" onPress={withTap(onText)} />
          <Button label="Plain Text" systemImage="doc.plaintext" onPress={withTap(onText)} />
          <Button label="Markdown" systemImage="arrow.down.doc" onPress={withTap(onMarkdown)} />
        </Section>
        <Section>
          <Button label="Copy Local Link" systemImage="link" onPress={withTap(onLink)} />
        </Section>
      </Menu>
    </Host>
  );
}

/** The "..." of the cooking steps. */
export function StepsMenu({ size, onSize, handsFree, onHandsFree }: StepsMenuProps) {
  return (
    <Host style={{ width: 54, height: metrics.nav }} colorScheme="dark" ignoreSafeArea="all">
      <Menu
        label={
          <Image
            systemName="ellipsis"
            color={cr.text}
            modifiers={[font({ size: 21, weight: 'medium' }), frame({ width: 54, height: metrics.nav }), contentShape(shapes.rectangle())]}
          />
        }
        modifiers={[menuOrder('fixed'), accessibilityLabel('More')]}>
        <Menu label="Text Size" systemImage="textformat.size">
          <Picker label="" selection={size} onSelectionChange={(v: TextSize) => onSize(v)} modifiers={TICKED}>
            {(Object.keys(TEXT_SIZES) as TextSize[]).map((s) => (
              <Text key={s} modifiers={[tag(s)]}>
                {s}
              </Text>
            ))}
          </Picker>
        </Menu>
        <Menu label="Hands Free Mode" systemImage="hand.raised">
          <Picker label="" selection={handsFree ? 'On' : 'Off'} onSelectionChange={(v: string) => onHandsFree(v === 'On')} modifiers={TICKED}>
            <Text modifiers={[tag('Off')]}>Off</Text>
            <Text modifiers={[tag('On')]}>On</Text>
          </Picker>
        </Menu>
      </Menu>
    </Host>
  );
}
