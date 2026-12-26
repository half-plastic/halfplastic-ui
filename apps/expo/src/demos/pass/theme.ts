/** Pass: a white card on a pale page, one green. */
export const ps = {
  page: '#F6F6F7',
  card: '#FFFFFF',
  text: '#1B1B1F',
  muted: '#7C7C82',
  faint: '#A6A6AC',
  line: '#E7E7EA',
  green: '#22A565',
  greenText: '#2B9A63',
  ink: '#26272B',
  caret: '#3A5BD0',
} as const;

export type Rule = { id: string; label: string; test: (password: string) => boolean };

export const RULES: Rule[] = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'number', label: 'A number', test: (p) => /\d/.test(p) },
  { id: 'upper', label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { id: 'symbol', label: 'A symbol', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

// Sizes, in points. Measured off the reference and scaled to a phone.
export const SIDE = 26;
export const ICON = 88;
export const FIELD_H = 42;
export const ROW_H = 28;
export const BUTTON_H = 40;
/** Space above the first row and below the last one. */
export const LIST_PAD_TOP = 12;
export const LIST_PAD_BOTTOM = 16;
/** Gap between the field and the button when there is no list. */
export const REST_GAP = 18;
export const STRONG_H = 34;
