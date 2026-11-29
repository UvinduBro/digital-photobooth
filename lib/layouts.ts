export interface LayoutDef {
  id: string;
  name: string;
  /** number of photos to take */
  count: number;
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  gap: number;
  pad: number;
  /** extra space under the photos reserved for caption / date */
  footer: number;
}

export const LAYOUTS: LayoutDef[] = [
  { id: 'strip4', name: 'Classic strip', count: 4, cols: 1, rows: 4, cellW: 420, cellH: 525, gap: 28, pad: 44, footer: 0 },
  { id: 'grid4', name: 'Grid 2×2', count: 4, cols: 2, rows: 2, cellW: 380, cellH: 475, gap: 26, pad: 44, footer: 0 },
  { id: 'strip3', name: 'Triple', count: 3, cols: 1, rows: 3, cellW: 460, cellH: 575, gap: 28, pad: 44, footer: 0 },
  { id: 'polaroid', name: 'Polaroid', count: 1, cols: 1, rows: 1, cellW: 720, cellH: 900, gap: 0, pad: 56, footer: 150 },
];

export const getLayout = (id: string) => LAYOUTS.find(l => l.id === id) ?? LAYOUTS[0];
