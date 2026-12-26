import { presentationBackgroundInteraction } from '@expo/ui/swift-ui/modifiers';

/** iOS dims far more than the app does, and only leaves it out for a sheet you can touch past. The demo dims by itself. */
export const sheetModifiers = [presentationBackgroundInteraction('enabled')];
