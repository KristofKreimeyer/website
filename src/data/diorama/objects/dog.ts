import type { Source, Vec3 } from '../types';
import { box } from '../world';

const DOG: Vec3 = [0.5, 0, 0.9];

/** Hund auf dem Teppich: Körper atmet, Schwanz wedelt. */
export const DOG_PARTS: readonly Source[] = [
  {
    kind: 'decor',
    shift: DOG,
    tone: 'fur',
    anim: { kind: 'breathe', pivot: [1.0, 0, 1.05] },
    boxes: [
      box([1.0, 0.2, 1.05], [0.32, 0.4, 0.44]),
      box([1.0, 0.18, 1.28], [0.22, 0.3, 0.08], 'furLight'),
      box([1.0, 0.55, 1.22], [0.3, 0.28, 0.28]),
      box([1.0, 0.5, 1.38], [0.15, 0.13, 0.12], 'furLight'),
      box([1.0, 0.55, 1.45], [0.06, 0.05, 0.03], 'ink'),
      box([0.8, 0.54, 1.2], [0.08, 0.22, 0.12], 'furDark'),
      box([1.2, 0.54, 1.2], [0.08, 0.22, 0.12], 'furDark'),
      box([0.92, 0.6, 1.355], [0.04, 0.04, 0.02], 'ink'),
      box([1.08, 0.6, 1.355], [0.04, 0.04, 0.02], 'ink'),
      box([0.9, 0.06, 1.3], [0.1, 0.12, 0.12], 'furLight'),
      box([1.1, 0.06, 1.3], [0.1, 0.12, 0.12], 'furLight'),
    ],
  },
  {
    kind: 'decor',
    shift: DOG,
    tone: 'fur',
    anim: { kind: 'wag', pivot: [1.0, 0.15, 0.85] },
    boxes: [box([1.0, 0.14, 0.78], [0.08, 0.08, 0.2]), box([1.0, 0.26, 0.7], [0.08, 0.24, 0.08])],
  },
];
