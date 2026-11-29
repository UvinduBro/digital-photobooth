import type { PatternId, PlacedSticker } from './strip';

export interface Design {
  border: string;
  pattern: PatternId;
  caption: string;
  showDate: boolean;
  stickers: PlacedSticker[];
}

export const BORDER_COLORS: { name: string; value: string }[] = [
  { name: 'White', value: '#ffffff' },
  { name: 'Cream', value: '#fff6e5' },
  { name: 'Baby pink', value: '#ffb3d9' },
  { name: 'Hot pink', value: '#ff4fa3' },
  { name: 'Lavender', value: '#cdb8ff' },
  { name: 'Cherry', value: '#c81e4b' },
  { name: 'Mint', value: '#bfe8d2' },
  { name: 'Sunny', value: '#f4c542' },
  { name: 'Cobalt', value: '#1a1f6e' },
  { name: 'Black', value: '#111111' },
];
