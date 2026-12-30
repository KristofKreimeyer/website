import type { Source, Vec3 } from '../types';
import { box } from '../world';
import { plantLeaves, plantPot } from './plants';

const LOW_SHELF: Vec3 = [0, 0, 2.2];
const FRAME: Vec3 = [0, 0.3, 2.3];

/** Niedriges Regal an der linken Wand mit Pflanze und Büchern, Bilderrahmen an der Wand. */
export const WALL_PARTS: readonly Source[] = [
  {
    kind: 'decor',
    shift: LOW_SHELF,
    tone: 'shelf',
    boxes: [
      box([-2.13, 0.4, 0.8], [0.3, 0.8, 1.1]),
      box([-2.0, 0.55, 0.8], [0.04, 0.03, 0.96], 'ink'),
      box([-2.0, 0.3, 0.8], [0.04, 0.03, 0.96], 'ink'),
      box([-2.0, 0.66, 1.15], [0.05, 0.2, 0.12], 'book'),
      box([-2.0, 0.64, 1.02], [0.05, 0.16, 0.1], 'accent'),
      box([-2.0, 0.17, 0.5], [0.05, 0.2, 0.16], 'cream'),
      box([-2.0, 0.19, 0.64], [0.05, 0.24, 0.1], 'book'),
      ...plantPot(-2.13, 0.55, 0.8, 0.55),
    ],
  },
  { kind: 'decor', shift: LOW_SHELF, tone: 'leaf', anim: { kind: 'sway', pivot: [-2.13, 0.85, 0.55] }, boxes: plantLeaves(-2.13, 0.55, 0.8, 0.55) },
  {
    kind: 'decor',
    shift: FRAME,
    tone: 'frame',
    boxes: [
      box([-2.26, 1.05, -0.7], [0.05, 0.5, 0.7]),
      box([-2.23, 1.05, -0.7], [0.03, 0.38, 0.58], 'art'),
      box([-2.21, 0.98, -0.8], [0.02, 0.12, 0.2], 'accent'),
      box([-2.21, 1.15, -0.6], [0.02, 0.1, 0.1], 'cream'),
    ],
  },
];
