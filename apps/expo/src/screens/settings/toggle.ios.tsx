import { Host, Toggle as SwiftToggle } from '@expo/ui/swift-ui';
import { labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';

import { colors } from '@/theme';
import { withTap } from '@/utils/haptics';
import type { ToggleProps } from './toggle.types';

/** The system's own switch. */
export function Toggle({ label, value, onChange }: ToggleProps) {
  return (
    <Host matchContents colorScheme="dark">
      <SwiftToggle isOn={value} label={label} onIsOnChange={withTap(onChange)} modifiers={[labelsHidden(), tint(colors.accent)]} />
    </Host>
  );
}
