import { Text } from 'react-native';

import { withTap } from '@/utils/haptics';
import type { Run } from './data';
import { cr } from './theme';

/** A step's text with its ingredients, temperatures and times picked out, each of them tappable if asked. */
export function Runs({ step, ink, onPress }: { step: Run[]; ink: string; onPress?: (run: Run, index: number) => void }) {
  return step.map((run, i) => {
    if (!run.kind) return run.text;
    const color = run.kind === 'ingredient' ? ink : run.kind === 'heat' ? cr.heat : cr.time;
    const live = onPress && run.kind !== 'heat';
    return (
      <Text
        key={i}
        style={{ color }}
        suppressHighlighting
        accessibilityRole={live ? 'link' : undefined}
        onPress={live ? withTap(() => onPress(run, i)) : undefined}>
        {run.text}
      </Text>
    );
  });
}
