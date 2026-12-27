import type { NavId } from './nav';

export type Vec3 = readonly [number, number, number];
export interface Box {
  readonly at: Vec3;
  readonly size: Vec3;
}
export interface Part {
  readonly id: NavId | null;
  readonly boxes: readonly Box[];
}

/** Verschiebt die Szene in die Bildmitte. Gilt für 3D und 2D. */
export const SCENE_OFFSET: Vec3 = [-0.6, -0.36, 0];
export const WORLD_WIDTH = 7;
/** Höhe, um die das aktive Objekt angehoben wird (nicht bei reduzierter Bewegung). */
export const ACTIVE_LIFT = 0.15;

const box = (at: Vec3, size: Vec3): Box => ({ at, size });

/** Reihenfolge = Zeichenreihenfolge im 2D-Bild (hinten nach vorne). */
export const PARTS: readonly Part[] = [
  { id: null, boxes: [box([0.8, -0.05, 0.1], [6.2, 0.1, 3.2])] },
  {
    id: null,
    boxes: [
      box([-1.85, 0.45, -0.95], [0.12, 0.9, 0.12]),
      box([1.85, 0.45, -0.95], [0.12, 0.9, 0.12]),
      box([-1.85, 0.45, 0.15], [0.12, 0.9, 0.12]),
      box([1.85, 0.45, 0.15], [0.12, 0.9, 0.12]),
      box([0, 0.95, -0.4], [4, 0.12, 1.4]),
    ],
  },
  {
    id: 'writing',
    boxes: [
      box([-1.5, 1.09, -0.3], [0.7, 0.16, 0.55]),
      box([-1.48, 1.23, -0.32], [0.6, 0.12, 0.5]),
      box([-1.52, 1.34, -0.3], [0.55, 0.1, 0.42]),
    ],
  },
  {
    id: 'projects',
    boxes: [
      box([-0.82, 1.55, -0.75], [0.76, 0.56, 0.08]),
      box([-0.82, 1.14, -0.78], [0.1, 0.26, 0.1]),
      box([0, 1.6, -0.82], [0.8, 0.6, 0.08]),
      box([0, 1.16, -0.85], [0.1, 0.3, 0.1]),
      box([0.82, 1.55, -0.75], [0.76, 0.56, 0.08]),
      box([0.82, 1.14, -0.78], [0.1, 0.26, 0.1]),
    ],
  },
  {
    id: 'contact',
    boxes: [box([1.45, 1.17, 0], [0.26, 0.32, 0.26]), box([1.63, 1.18, 0], [0.1, 0.16, 0.06])],
  },
  { id: null, boxes: [box([2.95, 0.45, -0.5], [1.3, 0.9, 1.1])] },
  {
    id: 'lab',
    boxes: [
      box([2.95, 0.98, -0.5], [0.9, 0.16, 0.8]),
      box([2.56, 1.45, -0.5], [0.08, 0.8, 0.08]),
      box([3.34, 1.45, -0.5], [0.08, 0.8, 0.08]),
      box([2.95, 1.89, -0.5], [0.9, 0.08, 0.14]),
      box([2.95, 1.68, -0.5], [0.18, 0.2, 0.18]),
      box([2.95, 1.16, -0.5], [0.24, 0.2, 0.24]),
    ],
  },
  {
    id: 'about',
    boxes: [
      box([-0.3, 0.06, 0.9], [0.7, 0.08, 0.7]),
      box([-0.3, 0.34, 0.9], [0.12, 0.48, 0.12]),
      box([-0.3, 0.62, 0.9], [0.75, 0.14, 0.7]),
      box([-0.3, 1.1, 1.22], [0.7, 0.75, 0.1]),
    ],
  },
];

/** Trefferfläche: Hüllquader aller Teile plus Rand, damit auch die Tasse gut klickbar ist. */
export function hitbox(boxes: readonly Box[], padding = 0.12): Box {
  const axis = (i: 0 | 1 | 2): [number, number] => {
    const min = Math.min(...boxes.map((b) => b.at[i] - b.size[i] / 2)) - padding;
    const max = Math.max(...boxes.map((b) => b.at[i] + b.size[i] / 2)) + padding;
    return [(min + max) / 2, max - min];
  };
  const [x, y, z] = [axis(0), axis(1), axis(2)];
  return box([x[0], y[0], z[0]], [x[1], y[1], z[1]]);
}
