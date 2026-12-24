// Line art etched on each glass plate: an interface, a data model and a delivery
// pipeline. One description feeds both the SVG of the CSS stack and the meshes
// of the 3D scene. Coordinates are in a 160 x 100 box, y growing downwards.
export const PATTERN_BOX = { width: 160, height: 100 } as const;

export type Primitive =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number; fill?: boolean }
  | { kind: 'circle'; cx: number; cy: number; r: number; fill?: boolean }
  | { kind: 'line'; points: Array<[number, number]> };

export interface LayerPattern {
  id: 'visual' | 'data' | 'delivery';
  primitives: Primitive[];
}

// Top plate first: what people see, then what holds the data, then what ships it.
export const LAYER_PATTERNS: LayerPattern[] = [
  {
    id: 'visual',
    primitives: [
      // Window bar
      { kind: 'line', points: [[12, 25], [148, 25]] },
      { kind: 'circle', cx: 19, cy: 17.5, r: 1.9, fill: true },
      { kind: 'circle', cx: 26, cy: 17.5, r: 1.9, fill: true },
      { kind: 'circle', cx: 33, cy: 17.5, r: 1.9, fill: true },
      { kind: 'rect', x: 100, y: 13.5, w: 42, h: 8, r: 4 },
      // Headline, text and button
      { kind: 'rect', x: 18, y: 36, w: 50, h: 7, r: 1.5, fill: true },
      { kind: 'rect', x: 18, y: 47, w: 36, h: 7, r: 1.5, fill: true },
      { kind: 'line', points: [[18, 62], [62, 62]] },
      { kind: 'line', points: [[18, 68], [54, 68]] },
      { kind: 'rect', x: 18, y: 76, w: 28, h: 10, r: 5 },
      // Picture
      { kind: 'rect', x: 84, y: 36, w: 58, h: 50, r: 4 },
      { kind: 'circle', cx: 98, cy: 49, r: 4 },
      { kind: 'line', points: [[84, 78], [101, 63], [113, 73], [125, 60], [142, 76]] },
    ],
  },
  {
    id: 'data',
    primitives: [
      // Three tables
      { kind: 'rect', x: 12, y: 12, w: 46, h: 36, r: 3 },
      { kind: 'line', points: [[12, 23], [58, 23]] },
      { kind: 'circle', cx: 19, cy: 17.5, r: 1.8, fill: true },
      { kind: 'line', points: [[18, 31], [42, 31]] },
      { kind: 'line', points: [[18, 39], [48, 39]] },
      { kind: 'rect', x: 102, y: 12, w: 46, h: 30, r: 3 },
      { kind: 'line', points: [[102, 23], [148, 23]] },
      { kind: 'circle', cx: 109, cy: 17.5, r: 1.8, fill: true },
      { kind: 'line', points: [[108, 32], [134, 32]] },
      { kind: 'rect', x: 57, y: 58, w: 46, h: 32, r: 3 },
      { kind: 'line', points: [[57, 69], [103, 69]] },
      { kind: 'circle', cx: 64, cy: 63.5, r: 1.8, fill: true },
      { kind: 'line', points: [[63, 77], [91, 77]] },
      { kind: 'line', points: [[63, 84], [83, 84]] },
      // Relations
      { kind: 'line', points: [[58, 31], [80, 31], [80, 58]] },
      { kind: 'circle', cx: 80, cy: 31, r: 2.2, fill: true },
      { kind: 'line', points: [[125, 42], [125, 77], [103, 77]] },
      { kind: 'circle', cx: 125, cy: 77, r: 2.2, fill: true },
    ],
  },
  {
    id: 'delivery',
    primitives: [
      // Source, build and container
      { kind: 'circle', cx: 22, cy: 50, r: 10 },
      { kind: 'circle', cx: 22, cy: 50, r: 3, fill: true },
      { kind: 'line', points: [[32, 50], [46, 50]] },
      { kind: 'rect', x: 46, y: 38, w: 28, h: 24, r: 4 },
      { kind: 'line', points: [[52, 46], [68, 46]] },
      { kind: 'line', points: [[52, 54], [62, 54]] },
      { kind: 'line', points: [[74, 50], [88, 50]] },
      { kind: 'rect', x: 88, y: 38, w: 28, h: 24, r: 4 },
      { kind: 'rect', x: 94, y: 44, w: 6, h: 12, r: 1, fill: true },
      { kind: 'rect', x: 104, y: 44, w: 6, h: 12, r: 1, fill: true },
      // Out to the edge
      { kind: 'line', points: [[116, 50], [128, 50], [128, 22], [137, 22]] },
      { kind: 'line', points: [[128, 50], [137, 50]] },
      { kind: 'line', points: [[128, 50], [128, 78], [137, 78]] },
      { kind: 'circle', cx: 143, cy: 22, r: 6 },
      { kind: 'circle', cx: 143, cy: 50, r: 6, fill: true },
      { kind: 'circle', cx: 143, cy: 78, r: 6 },
    ],
  },
];
