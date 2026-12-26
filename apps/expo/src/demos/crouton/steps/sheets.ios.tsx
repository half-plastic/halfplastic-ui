import {
  BottomSheet,
  Button,
  Group,
  Host,
  HStack,
  Image,
  Menu,
  NavigationStack,
  Picker,
  RoundedRectangle,
  ScrollView,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  accessibilityValue,
  animation,
  Animation,
  buttonStyle,
  contentShape,
  contentTransition,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  lineLimit,
  menuOrder,
  monospacedDigit,
  navigationBarTitleDisplayMode,
  offset,
  opacity,
  padding,
  pickerStyle,
  preferredColorScheme,
  presentationBackgroundInteraction,
  presentationDetents,
  presentationDragIndicator,
  shapes,
  tag,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import type { SFSymbol } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { withTap } from '@/utils/haptics';
import { INGREDIENTS, STEPS } from '../data';
import { DisplayItems } from '../menus.ios';
import { decimal, describe } from '../scaling/quantity';
import { cr } from '../theme';
import { KEYS, SCALES, type IngredientsSheetProps, type TimerSheetProps } from './sheets.types';
import { TIMER_UNITS, useTimerInput, type TimerUnit } from './use-timer';

const LOW = { fraction: 0.4 } as const;

/**
 * The system's sheet, resting at two fifths of the screen or all of it. While
 * it is low the step behind stays bright and can still be turned; dragging it
 * up dims the step and turns the glass solid, all of which iOS does itself.
 */
export function IngredientsSheet({ open, onClose, onGone, recipe, step, ticked, onTick, onCopy }: IngredientsSheetProps) {
  const [scope, setScope] = useState<'all' | 'step'>('all');
  const used = STEPS[step].flatMap((r) => (r.kind === 'ingredient' ? [r.id] : []));
  const items = scope === 'all' ? INGREDIENTS : INGREDIENTS.filter((i) => used.includes(i.id));
  return (
    <Host style={styles.anchor} colorScheme="dark" pointerEvents="none">
      <BottomSheet isPresented={open} onIsPresentedChange={(on) => !on && onClose()} onDismiss={onGone}>
        <Group
          modifiers={[
            presentationDetents([LOW, 'large']),
            presentationBackgroundInteraction({ type: 'enabledUpThrough', detent: LOW }),
            presentationDragIndicator('hidden'),
            preferredColorScheme('dark'),
          ]}>
          <ZStack alignment="topLeading">
            <NavigationStack>
              <Toolbar modifiers={[navigationBarTitleDisplayMode('inline')]}>
                <ScrollView>
                  <VStack spacing={0} alignment="leading" modifiers={[padding({ top: -14, bottom: 20 })]}>
                    {items.map((item, i) => {
                      const on = ticked.includes(item.id);
                      const { quantity, name } = describe(item, recipe.scale, recipe.units);
                      return (
                        <VStack key={item.id} spacing={0}>
                          <HStack spacing={0} modifiers={[frame({ height: 46.5 }), padding({ leading: 20, trailing: 14 })]}>
                            <Button
                              onPress={withTap(() => onTick(item.id))}
                              modifiers={[buttonStyle('plain'), accessibilityLabel(`${quantity} ${name}`), accessibilityValue(on ? 'Ticked' : 'Not ticked')]}>
                              <HStack spacing={12.5} modifiers={[frame({ height: 46.5 }), contentShape(shapes.rectangle())]}>
                                <ZStack modifiers={[frame({ width: 26, height: 26 })]}>
                                  <RoundedRectangle cornerRadius={8} modifiers={[foregroundStyle(on ? recipe.color : 'rgba(255,255,255,0.09)')]} />
                                  <Image systemName="checkmark" color="#FFFFFF" modifiers={[font({ size: 13, weight: 'bold' }), opacity(on ? 1 : 0)]} />
                                </ZStack>
                                <Text modifiers={[font({ size: 17, design: 'rounded' }), lineLimit(1), opacity(on ? 0.4 : 1)]}>
                                  <Text modifiers={[foregroundStyle(recipe.color)]}>{`${quantity} `}</Text>
                                  <Text>{name}</Text>
                                </Text>
                                <Spacer />
                              </HStack>
                            </Button>
                            <Menu
                              label={
                                <Image
                                  systemName="ellipsis"
                                  color="rgba(255,255,255,0.36)"
                                  modifiers={[font({ size: 17, weight: 'medium' }), frame({ width: 30, height: 44 }), contentShape(shapes.rectangle())]}
                                />
                              }
                              modifiers={[accessibilityLabel(`More for ${name}`)]}>
                              <Button label={on ? 'Untick' : 'Tick off'} systemImage={on ? 'circle' : 'checkmark'} onPress={withTap(() => onTick(item.id))} />
                              <Button label="Copy All" systemImage="doc.on.doc" onPress={withTap(onCopy)} />
                            </Menu>
                          </HStack>
                          {i < items.length - 1 ? (
                            <RoundedRectangle
                              cornerRadius={0}
                              modifiers={[foregroundStyle('rgba(255,255,255,0.07)'), frame({ height: 0.7 }), padding({ leading: 58, trailing: 14 })]}
                            />
                          ) : null}
                        </VStack>
                      );
                    })}
                  </VStack>
                </ScrollView>
                <Toolbar.Content>
                  {/* Nothing to see, but a bar with nothing in it doesn't soften the rows going under it. */}
                  <ToolbarItem placement="principal">
                    <Text>{' '}</Text>
                  </ToolbarItem>
                </Toolbar.Content>
              </Toolbar>
            </NavigationStack>
            <HStack spacing={8} modifiers={[padding({ trailing: 15 }), offset({ y: 14 }), frame({ maxWidth: Infinity, alignment: 'trailing' })]}>
              <Menu label={<RoundIcon name="slider.horizontal.3" />} modifiers={[menuOrder('fixed'), accessibilityLabel('Ingredient display')]}>
                <DisplayItems recipe={recipe} onCopy={onCopy} />
              </Menu>
              <Menu label={<RoundIcon name="gauge.with.dots.needle.bottom.50percent" />} modifiers={[menuOrder('fixed'), accessibilityLabel('Scale')]}>
                <Picker label="" selection={recipe.scale} onSelectionChange={(v: number) => recipe.setScale(v)} modifiers={[pickerStyle('inline')]}>
                  {SCALES.map((s) => (
                    <Text key={s} modifiers={[tag(s)]}>{`x ${decimal(s)}`}</Text>
                  ))}
                </Picker>
              </Menu>
            </HStack>
            <Menu
              label={
                <HStack spacing={11} modifiers={[frame({ height: 44 }), contentShape(shapes.rectangle())]}>
                  <Text modifiers={[font({ size: 24, weight: 'semibold', design: 'rounded' }), foregroundStyle(cr.text)]}>
                    {scope === 'all' ? 'All Ingredients' : 'This Step'}
                  </Text>
                  <Image systemName="chevron.down" color={cr.blue} modifiers={[font({ size: 20, weight: 'semibold' })]} />
                </HStack>
              }
              modifiers={[menuOrder('fixed'), padding({ leading: 22 }), offset({ y: 14 })]}>
              <Picker label="" selection={scope} onSelectionChange={(v: 'all' | 'step') => setScope(v)} modifiers={[pickerStyle('inline')]}>
                <Text modifiers={[tag('all')]}>All Ingredients</Text>
                <Text modifiers={[tag('step')]}>This Step</Text>
              </Picker>
            </Menu>
          </ZStack>
        </Group>
      </BottomSheet>
    </Host>
  );
}

function RoundIcon({ name }: { name: SFSymbol }) {
  return (
    <Image
      systemName={name}
      color={cr.text}
      modifiers={[
        font({ size: 19, weight: 'medium' }),
        frame({ width: 44, height: 44 }),
        contentShape(shapes.circle()),
        glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
      ]}
    />
  );
}

export function TimerSheet({ open, onClose, onGone, seconds, onStart }: TimerSheetProps) {
  return (
    <Host style={styles.anchor} colorScheme="dark" pointerEvents="none">
      <BottomSheet isPresented={open} onIsPresentedChange={(on) => !on && onClose()} onDismiss={onGone}>
        <Group
          modifiers={[
            presentationDetents(['medium']),
            presentationBackgroundInteraction({ type: 'enabledUpThrough', detent: 'medium' }),
            presentationDragIndicator('hidden'),
            preferredColorScheme('dark'),
          ]}>
          <Keypad seconds={seconds} onClose={onClose} onStart={onStart} />
        </Group>
      </BottomSheet>
    </Host>
  );
}

function Keypad({ seconds, onClose, onStart }: Omit<TimerSheetProps, 'open' | 'onGone'>) {
  const input = useTimerInput(seconds);
  const press = (key: string) => {
    if (key === 'delete') input.remove();
    else if (key.startsWith('+')) input.add(Number(key));
    else input.digit(Number(key));
  };
  return (
    <NavigationStack>
      <Toolbar modifiers={[navigationBarTitleDisplayMode('inline')]}>
        <VStack spacing={0} modifiers={[padding({ horizontal: 20, top: 18.5 }), frame({ maxHeight: Infinity, alignment: 'top' })]}>
          <ZStack modifiers={[frame({ height: 62 })]}>
            <RoundedRectangle cornerRadius={24} modifiers={[foregroundStyle('rgba(255,255,255,0.055)')]} />
            <Text
              modifiers={[
                font({ size: 40, weight: 'bold', design: 'rounded' }),
                monospacedDigit(),
                contentTransition('numericText'),
                animation(Animation.smooth({ duration: 0.25 }), input.seconds),
              ]}>
              {input.display}
            </Text>
          </ZStack>
          <Picker selection={input.unit} onSelectionChange={withTap((u: TimerUnit) => input.setUnit(u))} modifiers={[pickerStyle('segmented'), padding({ top: 12, bottom: 12 })]}>
            {TIMER_UNITS.map((u) => (
              <Text key={u} modifiers={[tag(u)]}>
                {u}
              </Text>
            ))}
          </Picker>
          <VStack spacing={8}>
            {KEYS.map((row) => (
              <HStack key={row[0]} spacing={0}>
                {row.flatMap((key, i) => [
                  // Spread to the edges of the field above, whatever the width of the phone.
                  i > 0 ? <Spacer key={`gap-${i}`} minLength={0} /> : null,
                  key === '' ? (
                    <Spacer key="hole" modifiers={[frame({ width: 57.5, height: 57.5 })]} />
                  ) : (
                    <Button
                      key={key}
                      onPress={withTap(() => press(key))}
                      modifiers={[buttonStyle('plain'), accessibilityLabel(key === 'delete' ? 'Delete' : key.startsWith('+') ? `Add ${key.slice(1)} ${input.unit}` : key)]}>
                      <ZStack
                        modifiers={[
                          frame({ width: 57.5, height: 57.5 }),
                          contentShape(shapes.circle()),
                          glassEffect({
                            glass: {
                              variant: 'regular',
                              interactive: true,
                              tint: key.startsWith('+') ? 'rgba(0,197,122,0.24)' : key === 'delete' ? 'rgba(255,66,69,0.3)' : undefined,
                            },
                            shape: 'circle',
                          }),
                        ]}>
                        {key === 'delete' ? (
                          <Image systemName="delete.left" color="#FF2D2F" modifiers={[font({ size: 22, weight: 'semibold' })]} />
                        ) : (
                          <Text
                            modifiers={[
                              font({ size: key.startsWith('+') ? 17 : 25, weight: 'semibold', design: 'rounded' }),
                              foregroundStyle(key.startsWith('+') ? cr.green : cr.text),
                            ]}>
                            {key}
                          </Text>
                        )}
                      </ZStack>
                    </Button>
                  ),
                ])}
              </HStack>
            ))}
          </VStack>
        </VStack>
        <Toolbar.Content>
          <ToolbarItem placement="cancellationAction">
            <Button role="close" onPress={withTap(onClose)} />
          </ToolbarItem>
          <ToolbarItem placement="principal">
            <Text modifiers={[font({ size: 17, weight: 'semibold', design: 'rounded' })]}>Create Timer</Text>
          </ToolbarItem>
          <ToolbarItem placement="confirmationAction">
            <Button
              onPress={withTap(() => {
                if (input.seconds > 0) onStart(input.seconds);
                else onClose();
              })}
              modifiers={[buttonStyle('glassProminent'), tint(cr.blue), accessibilityLabel('Start timer')]}>
              <Image systemName="checkmark" color="#FFFFFF" modifiers={[font({ size: 17, weight: 'semibold' })]} />
            </Button>
          </ToolbarItem>
        </Toolbar.Content>
      </Toolbar>
    </NavigationStack>
  );
}

const styles = StyleSheet.create({ anchor: { position: 'absolute', width: 1, height: 1, bottom: 0 } });
