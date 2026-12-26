import { Button, Host, Menu as SwiftMenu, Rectangle } from '@expo/ui/swift-ui';
import { accessibilityLabel, contentShape, foregroundStyle, frame, menuOrder, shapes } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { withTap } from '@/utils/haptics';
import type { MenuProps } from './menu.types';

/** The system's own menu, on an invisible button laid over what it opens from. */
export function Menu({ label, width, height, items, children }: MenuProps) {
  return (
    <View style={{ width, height }}>
      <View pointerEvents="none" accessibilityElementsHidden>
        {children}
      </View>
      <Host style={[StyleSheet.absoluteFill, { width, height }]} colorScheme="light" ignoreSafeArea="all">
        <SwiftMenu
          label={<Rectangle modifiers={[foregroundStyle('#00000001'), frame({ width, height }), contentShape(shapes.rectangle())]} />}
          modifiers={[menuOrder('fixed'), accessibilityLabel(label)]}>
          {items.map((item) => (
            <Button key={item.label} label={item.label} systemImage={item.on ? 'checkmark' : undefined} onPress={withTap(item.onPress)} />
          ))}
        </SwiftMenu>
      </Host>
    </View>
  );
}
