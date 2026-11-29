import type { PatternId, PhotoStyle, PlacedSticker } from './strip';

export interface Design {
  border: string;
  pattern: PatternId;
  photoStyle: PhotoStyle;
  matte: boolean;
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

export interface StylePreset { name: string; emoji: string; patch: Partial<Design> }
export const PRESETS: StylePreset[] = [
  { name: 'Clean', emoji: '◻️', patch: { border: '#ffffff', pattern: 'none', photoStyle: 'soft', matte: false } },
  { name: 'Coquette', emoji: '🎀', patch: { border: '#fff6e5', pattern: 'gingham', photoStyle: 'round', matte: true } },
  { name: 'Bubblegum', emoji: '🫧', patch: { border: '#ffb3d9', pattern: 'hearts', photoStyle: 'round', matte: true } },
  { name: 'Y2K Holo', emoji: '💿', patch: { border: 'g:holo', pattern: 'sparkle', photoStyle: 'soft', matte: true } },
  { name: 'Sunset', emoji: '🌅', patch: { border: 'g:sunset', pattern: 'stars', photoStyle: 'soft', matte: false } },
  { name: 'Film', emoji: '🎞️', patch: { border: '#111111', pattern: 'film', photoStyle: 'square', matte: false } },
  { name: 'Lavender', emoji: '🦋', patch: { border: '#cdb8ff', pattern: 'flowers', photoStyle: 'round', matte: true } },
  { name: 'Picnic', emoji: '🧺', patch: { border: '#ffd1d9', pattern: 'checker', photoStyle: 'soft', matte: true } },
];
