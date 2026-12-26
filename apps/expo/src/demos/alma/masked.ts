import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import type { ComponentType } from 'react';

/** The package's class typings predate React 19's; same component, usable types. */
export const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;
