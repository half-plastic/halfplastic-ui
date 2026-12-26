import { StyleSheet } from 'react-native';

import { cf } from '../theme';

/** Headings are wide and set tight, whatever their size. */
export const wide = (size: number, color = '#111013') => ({ fontFamily: cf.wide, fontSize: size, letterSpacing: -size * 0.02, color });

export const grey = { mid: '#8B898F', soft: '#9C9AA0', text: '#504E54' };

/** The soft white things on the page all throw the same small shadow. */
export const lift = StyleSheet.create({
  low: { boxShadow: '0 2px 5px rgba(60,54,68,0.14), inset 0 -2px 3px rgba(60,54,68,0.06)' },
  high: { boxShadow: '0 1px 9px rgba(60,54,68,0.16)' },
  puffy: { boxShadow: '0 2px 7px rgba(60,54,68,0.15), inset 0 -4px 5px rgba(60,54,68,0.09)' },
});
