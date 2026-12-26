import { StyleSheet, type TextStyle } from 'react-native';

export const colors = {
  page: '#FDFDF8',
  ink: '#1F1F1D',
  soft: '#5B5B57',
  /** Dates over the rows, and the second line of a row. */
  faint: '#8D8D88',
  placeholder: '#B4B4AF',
  lime: '#C7D257',
  limeSoft: '#E7ECCF',
  olive: '#6F7D1C',
  chip: '#EDEDE8',
  button: '#F3F3EE',
  handle: '#CBCBC4',
  /** What the frost adds to the blur. */
  milk: 'rgba(240,240,234,0.2)',
  lavender: '#DBD4ED',
  sky: '#BAD1F1',
  clay: '#EBD3C6',
};

/** Keys are the fonts' own names, which is what SwiftUI in the history sheet asks for. */
export const fonts = {
  serif: 'Besley-Regular',
  regular: 'ArchivoSemiBold-Regular',
  medium: 'Archivo-Medium',
  semibold: 'ArchivoSemiBold-SemiBold',
};

export const fontFiles = {
  [fonts.serif]: require('@/assets/granola-frosty/Besley-Regular.ttf'),
  [fonts.regular]: require('@/assets/granola-frosty/Archivo-Regular.ttf'),
  [fonts.medium]: require('@/assets/granola-crunched/Archivo-Medium.ttf'),
  [fonts.semibold]: require('@/assets/granola-frosty/Archivo-SemiBold.ttf'),
};

export const metrics = {
  margin: 16,
  button: 44,
  /** The bar at the foot of the list, and the composer once the keyboard is down, sit this far above the safe area. */
  foot: 12,
  bar: 62,
  /** Between the composer and the keyboard. */
  gap: 12,
};

/**
 * Up and down, the pane is one critically damped spring: (1 + wt)e^-wt with
 * w = 18.2 runs through every frame of the recording, both ways.
 */
export const PANE = { mass: 1, stiffness: 331, damping: 36.4, overshootClamping: true } as const;

/** The greeting waits for the pane to land and then comes up all at once. */
export const GREETING = { delay: 580, duration: 640 };

export const text = StyleSheet.create({
  date: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 20, color: colors.faint },
  title: { fontFamily: fonts.medium, fontSize: 15.6, lineHeight: 20, color: colors.ink },
  sub: { fontFamily: fonts.regular, fontSize: 13.8, lineHeight: 17, color: colors.faint },
} satisfies Record<string, TextStyle>);
