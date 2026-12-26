import type { ImageSource } from 'expo-image';

export type Piece = {
  id: string;
  name: string;
  /** Who archived it. The people are made up. */
  by: string;
  image: ImageSource;
  location: string;
  category: string;
  tags: string[];
};

/** The feed, which starts over after the last one. */
export const pieces: Piece[] = [
  {
    id: 'cola',
    name: 'Diet Coke 330 ml Can',
    by: 'marenko',
    image: require('@/assets/archiv/cola.webp'),
    location: 'Lisbon, Portugal',
    category: 'Beverage Containers',
    tags: ['Diet Coke', 'Coca-Cola', 'beverage can', 'aluminum', 'silver packaging', '330 ml'],
  },
  {
    id: 'le-labo',
    name: 'Le Labo Another 13 Eau de Parfum Travel Spray',
    by: 'marenko',
    image: require('@/assets/archiv/le-labo.webp'),
    location: 'Antwerp, Flanders',
    category: 'Fragrance',
    tags: ['Le Labo', 'Another 13', 'eau de parfum', '15 ml', 'glass', 'travel size'],
  },
  {
    id: 'room-spray',
    name: 'MUJI Amber & Sandalwood Room Spray 250 ml',
    by: 'marenko',
    image: require('@/assets/archiv/room-spray.webp'),
    location: 'Hamburg, Germany',
    category: 'Home Fragrance',
    tags: ['MUJI', 'room spray', 'amber glass', 'trigger bottle', 'sandalwood'],
  },
  {
    id: 'camera',
    name: 'Fujifilm QuickSnap Black and White Camera',
    by: 'olejulian',
    image: require('@/assets/archiv/camera.webp'),
    location: 'Bergen, Vestland',
    category: 'Cameras',
    tags: ['Fujifilm', 'QuickSnap', 'single use', '35 mm', 'black and white'],
  },
  {
    id: 'mug',
    name: 'Ribbed Pale Green Stoneware Mug',
    by: 'olejulian',
    image: require('@/assets/archiv/mug.webp'),
    location: 'Bergen, Vestland',
    category: 'Drinkware',
    tags: ['mug', 'stoneware', 'ribbed', 'pale green', 'glazed'],
  },
  {
    id: 'planter',
    name: 'Glazed Ceramic Planter in Dark Green',
    by: 'marenko',
    image: require('@/assets/archiv/planter.webp'),
    location: 'Lisbon, Portugal',
    category: 'Plant Pots',
    tags: ['planter', 'ceramic', 'high-fired', 'dark green', 'outdoor'],
  },
  {
    id: 'printer',
    name: 'Bambu Lab H2S with AMS 2 Pro',
    by: 'olejulian',
    image: require('@/assets/archiv/printer.webp'),
    location: 'Bergen, Vestland',
    category: '3D Printers',
    tags: ['Bambu Lab', 'H2S', 'AMS 2 Pro', '3D printer', 'filament', 'enclosed'],
  },
  {
    id: 'cap',
    name: 'Wood Wood Corduroy Cap in Black',
    by: 'marenko',
    image: require('@/assets/archiv/cap.webp'),
    location: 'Copenhagen, Denmark',
    category: 'Headwear',
    tags: ['Wood Wood', 'cap', 'corduroy', 'black', 'low profile'],
  },
  {
    id: 'medicated-oil',
    name: 'Baiyunshan Feng You Jing Medicated Oil',
    by: 'marenko',
    image: require('@/assets/archiv/medicated-oil.webp'),
    location: 'Porto, Portugal',
    category: 'Remedies',
    tags: ['Baiyunshan', 'feng you jing', 'medicated oil', '3 ml', 'glass bottle'],
  },
  {
    id: 'ear-cushion',
    name: 'Apple AirPods Max Ear Cushion',
    by: 'marenko',
    image: require('@/assets/archiv/ear-cushion.webp'),
    location: 'Lisbon, Portugal',
    category: 'Headphone Ear Cushions',
    tags: ['Apple', 'AirPods Max', 'headphone accessory', 'ear cushion', 'mesh', 'replacement part'],
  },
];

/** The card the feed opens on. */
export const FIRST = 1;
