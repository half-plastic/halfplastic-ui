/** Measured off the recording, scaled to a 402-point phone. */
export const metrics = {
  side: 31.5,
  card: { height: 57, radius: 15, padding: 15, box: 21, gap: 11 },
  button: { height: 48, radius: 9 },
  /** From the button's foot to the bottom of the screen, on a phone with a home bar. */
  underButton: 75,
  pill: { width: 288, height: 75, angle: 13.5 },
};

export const am = {
  page: '#F7F5F9',
  card: '#FDFDFD',
  ink: '#111111',
  soft: '#6A696B',
  time: '#757477',
  box: '#6F6E71',
  print: '#807F83',
  pill: 'rgba(205,240,218,0.93)',
  pillSoft: '#62C795',
  pillInk: '#2B9D5E',
  face: '#F2A6A8',
  arrow: '#2F9E60',
};

/** Inter, as in the app. Each weight is a file of its own, so there is no `fontWeight` to set. */
export const fonts = { medium: 'Amie-500', semibold: 'Amie-600' };

export const fontSources = {
  [fonts.medium]: require('@/assets/amie/inter-500.ttf'),
  [fonts.semibold]: require('@/assets/amie/inter-600.ttf'),
};
