export type Nft = {
  id: string;
  name: string;
  collection: string;
  /** A still of the art; shown until the video (if any) is ready. */
  image: number;
  video?: number;
  /** The sheet takes its colour from the piece on show. */
  bg: string;
  /** Raised surfaces (pills, chips) and the alternate table rows. */
  raised: string;
  row: string;
  line: string;
  /** The Send button: the background, taken nearly to black. */
  deep: string;
  /** Two colours for the collection's little avatar. */
  avatar: [string, string];
  floor: string;
  description: string;
  about: string;
  more: string;
  traits: { value: string; label: string }[];
  contract: string;
  tokenId: string;
  owners: string;
};

/** Left to right in the carousel. Colours sampled from the reference. */
export const NFTS: Nft[] = [
  {
    id: 'bear',
    name: 'An Electromechanical Bear Portrait',
    collection: 'Family Portraits',
    image: require('@/assets/nfts/bear.jpg'),
    bg: '#1E1F1A',
    raised: '#2D2F28',
    row: '#262821',
    line: '#2A2C25',
    deep: '#0D0E0B',
    avatar: ['#7C8CFF', '#4B5BE0'],
    floor: '0.0120',
    description: 'A robot and a bear, side by side, in the sepia of an old family album.',
    about: 'Portraits of the Family household, one print at a time.',
    more: 'Each portrait is minted once, on the day it was taken, and kept by whoever sat for it.',
    traits: [
      { value: 'Sepia', label: 'tone' },
      { value: 'Duo', label: 'sitters' },
    ],
    contract: '0x71a3····9c2e',
    tokenId: '118',
    owners: '2',
  },
  {
    id: 'fc-mesh',
    name: 'FC-MESH 2407',
    collection: 'FC-MESH',
    image: require('@/assets/nfts/fc-mesh.jpg'),
    video: require('@/assets/nfts/fc-mesh.mp4'),
    bg: '#3D363E',
    raised: '#4C454D',
    row: '#433B44',
    line: '#443D45',
    deep: '#1A131B',
    avatar: ['#FF3D8B', '#2A1B3D'],
    floor: '0.0046',
    description: 'Special commemorative open edition from Family.',
    about: 'Special commemorative open edition from Family.',
    more: 'One frame, remade again and again: in neon, in circuitry, in cookie dough, in pool floats.',
    traits: [
      { value: 'FC-MESH', label: 'name' },
      { value: '2407', label: 'number' },
    ],
    contract: '0x905c····3704',
    tokenId: '2407',
    owners: '0',
  },
];

/** The demo opens on the animated piece, as the reference does. */
export const START = 1;

export const fam = {
  text: '#F4F1F5',
  soft: '#C9C4CB',
  muted: '#8F8891',
  faint: '#6D666F',
} as const;
