import { preferredColorScheme } from '@expo/ui/swift-ui/modifiers';

/** District is dark only; Expo Go's window isn't, so ask the sheet for dark glass. */
export const sheetModifiers = [preferredColorScheme('dark')];
