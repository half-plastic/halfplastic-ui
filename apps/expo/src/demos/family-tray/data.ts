export type TokenArt = 'eth' | number;

export type Token = {
  id: string;
  name: string;
  /** On the wallet's page, and to the last digit in Swap. */
  amount: string;
  exact: string;
  value: string;
  change?: string;
  art: TokenArt;
  /** The network's little badge, for tokens that don't live on mainnet. */
  base?: boolean;
  /** Worldcoin's mark is drawn bare on the white page. */
  bare?: boolean;
};

export const TOKENS: Token[] = [
  { id: 'eth', name: 'Ethereum', amount: '0.005596 ETH', exact: '0.00559632 ETH', value: '$12.32', change: '-9.15%', art: 'eth' },
  { id: 'wld', name: 'Worldcoin', amount: '3.311 WLD', exact: '3.31147508 WLD', value: '$2.69', change: '-5.17%', art: require('@/assets/family-tray/wld.webp'), bare: true },
  { id: 'uni', name: 'Uniswap', amount: '0.7028 UNI', exact: '0.70281124 UNI', value: '$4.44', change: '-7.23%', art: require('@/assets/family-tray/uni.webp') },
  { id: 'pepe', name: 'Pepe', amount: '1,359,927.47 PEPE', exact: '1,359,927.4705349 PEPE', value: '$11.94', change: '-9.42%', art: require('@/assets/family-tray/pepe.webp') },
  { id: 'boomer', name: 'Boomer', amount: '0.0168 BOOMER', exact: '0.0168 BOOMER', value: '$0.00', art: require('@/assets/family-tray/boomer.webp'), base: true },
  { id: 'usdt', name: 'Tether', amount: '7.389 USDT', exact: '7.389954 USDT', value: '$7.39', art: require('@/assets/family-tray/usdt.webp') },
  { id: 'degen', name: 'Degen', amount: '3 DEGEN', exact: '3.00 DEGEN', value: '$0.01', art: require('@/assets/family-tray/degen.webp'), base: true },
];

/** The page only lists what is worth something on mainnet. */
export const HELD = TOKENS.slice(0, 4);

export type Contact = { name: string; handle: string; colors: [string, string]; when: string };

export const CONTACTS: Contact[] = [
  { name: 'Marlow', handle: 'marlow.example.eth', colors: ['#FFB35C', '#F2543D'], when: '2d' },
  { name: 'Odette', handle: 'odette.example.eth', colors: ['#7FD8FF', '#2F6BFF'], when: '5d' },
  { name: 'Tobias', handle: 'tobias.example.eth', colors: ['#B6F09C', '#1FA971'], when: '1w' },
  { name: 'Wren', handle: 'wren.example.eth', colors: ['#E7B3FF', '#8A4DFF'], when: '3w' },
];

export const HANDLE = 'juniper.example.eth';

/** A real QR code, of the words "halfplastic ui: not a real wallet". */
export const QR = [
  '11111110100100011100001111111',
  '10000010111110001111101000001',
  '10111010101100011011001011101',
  '10111010000010001100101011101',
  '10111010110100111111101011101',
  '10000010010000011100101000001',
  '11111110101010101010101111111',
  '00000000001111011001100000000',
  '10011111111001001101010010111',
  '00100001010011001011010111100',
  '11010111111111010110100110000',
  '01101000010111001100011111001',
  '01110111001101011001101100000',
  '01001100110111100110101011101',
  '11111110010111011001010101001',
  '10001101011000000010011011111',
  '01001011110100111010010100010',
  '11010100110001110111110011100',
  '11101011001010010111010011101',
  '11100001000100101010001000100',
  '11010010110101111100111111110',
  '00000000101110110000100010100',
  '11111110111100110001101011100',
  '10000010100100100101100011011',
  '10111010111111101001111110011',
  '10111010100001011011000001101',
  '10111010001000111010110110111',
  '10000010010101000000001011101',
  '11111110110100100001110011000',
];
