export interface ThemeDef {
  id: string;
  name: string;
  girly: boolean;
  /** two colours used for the swatch preview */
  swatch: [string, string];
  /** floating background decoration glyphs */
  decor: string[];
  defaultBorder: string;
  defaultFilter: string;
  defaultPack: string;
}

export const THEMES: ThemeDef[] = [
  { id: 'cobalt', name: 'Cobalt', girly: false, swatch: ['#8fb0e0', '#1b4778'], decor: ['✦', '●'], defaultBorder: '#ffffff', defaultFilter: 'blue', defaultPack: 'blue' },
  { id: 'sunshine', name: 'Sunshine', girly: false, swatch: ['#ffd86b', '#b36b00'], decor: ['✦', '☀'], defaultBorder: '#f4c542', defaultFilter: 'gold', defaultPack: 'yellow' },
  { id: 'midnight', name: 'Midnight', girly: false, swatch: ['#1c1442', '#a78bfa'], decor: ['✦', '·'], defaultBorder: '#111111', defaultFilter: 'noir', defaultPack: 'fun' },
  { id: 'matcha', name: 'Matcha', girly: false, swatch: ['#bfe0b0', '#4c8f3c'], decor: ['🍃', '✦'], defaultBorder: '#bfe8d2', defaultFilter: 'natural', defaultPack: 'fun' },
  { id: 'bubblegum', name: 'Bubblegum', girly: true, swatch: ['#ffb3d9', '#ff4fa3'], decor: ['♥', '✦', '🎀'], defaultBorder: '#ffb3d9', defaultFilter: 'bubblegum', defaultPack: 'girly' },
  { id: 'lavender', name: 'Lavender Dream', girly: true, swatch: ['#cdb8ff', '#8b5cf6'], decor: ['✦', '♥', '🦋'], defaultBorder: '#cdb8ff', defaultFilter: 'lavender', defaultPack: 'girly' },
  { id: 'coquette', name: 'Cherry Coquette', girly: true, swatch: ['#ffdadf', '#c81e4b'], decor: ['🍒', '🎀', '♥'], defaultBorder: '#fff6e5', defaultFilter: 'glow', defaultPack: 'cute' },
  { id: 'peach', name: 'Peach Fizz', girly: true, swatch: ['#ffc7b0', '#f0714a'], decor: ['🍑', '✦', '♥'], defaultBorder: '#fff6e5', defaultFilter: 'glow', defaultPack: 'cute' },
  { id: 'y2k', name: 'Y2K Holo', girly: true, swatch: ['#ffb8ec', '#7fd8ff'], decor: ['✦', '💿', '★'], defaultBorder: '#ffffff', defaultFilter: 'bubblegum', defaultPack: 'girly' },
];

export const getTheme = (id: string) => THEMES.find(t => t.id === id) ?? THEMES[0];
