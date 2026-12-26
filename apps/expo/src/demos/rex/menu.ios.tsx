import { Button, Host, Menu as SwiftMenu, Rectangle, Section } from '@expo/ui/swift-ui';
import { accessibilityLabel, contentShape, foregroundStyle, frame, menuOrder, shapes } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { withTap } from '@/utils/haptics';
import type { MenuProps } from './menu.types';

/** The system's own menu, on an invisible button laid over whatever it opens from. */
export function Menu({ label, groups, width, height, scheme, children }: MenuProps) {
  return (
    <View style={{ width, height }}>
      <View pointerEvents="none" accessibilityElementsHidden style={styles.face}>
        {children}
      </View>
      <Host style={[StyleSheet.absoluteFill, { width, height }]} colorScheme={scheme} ignoreSafeArea="all">
        <SwiftMenu
          label={<Rectangle modifiers={[foregroundStyle('#00000001'), frame({ width, height }), contentShape(shapes.rectangle())]} />}
          modifiers={[menuOrder('fixed'), accessibilityLabel(label)]}>
          {groups.map((group, i) => (
            <Section key={i} title={group.title}>
              {group.items.map((item) => (
                <Button
                  key={item.label}
                  label={item.label}
                  systemImage={item.on ? 'checkmark' : item.sf}
                  role={item.destructive ? 'destructive' : undefined}
                  onPress={withTap(item.onPress)}
                />
              ))}
            </Section>
          ))}
        </SwiftMenu>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({ face: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' } });
