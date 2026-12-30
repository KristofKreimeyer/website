import type { Box, Source } from '../types';
import { box } from '../world';
import { SHELF_BOXES } from '../../shelf';

export const CABINET_BOX: Box = box([2.95, 0.45, -0.5], [1.3, 0.9, 1.1]);

/** Drucker-Schrank mit Filament-Regal darüber und dem Drucker (Labor). */
export const PRINTER_PARTS: readonly Source[] = [
  { kind: 'decor', tone: 'cabinet', boxes: [CABINET_BOX] },
  { kind: 'decor', tone: 'shelf', boxes: SHELF_BOXES },
  {
    kind: 'nav',
    id: 'lab',
    tone: 'metal',
    boxes: [
      box([2.95, 0.98, -0.5], [0.9, 0.16, 0.8], 'cabinet'),
      box([2.52, 1.5, -0.85], [0.07, 0.85, 0.07]),
      box([3.38, 1.5, -0.85], [0.07, 0.85, 0.07]),
      box([2.52, 1.5, -0.15], [0.07, 0.85, 0.07]),
      box([3.38, 1.5, -0.15], [0.07, 0.85, 0.07]),
      box([2.95, 1.94, -0.85], [0.9, 0.06, 0.07]),
      box([2.95, 1.94, -0.15], [0.9, 0.06, 0.07]),
      box([2.52, 1.94, -0.5], [0.07, 0.06, 0.7]),
      box([3.38, 1.94, -0.5], [0.07, 0.06, 0.7]),
      box([2.52, 1.45, -0.5], [0.07, 0.05, 0.7]),
      box([3.38, 1.45, -0.5], [0.07, 0.05, 0.7]),
      box([2.95, 1.45, -0.5], [0.8, 0.05, 0.06]),
      box([2.95, 1.17, -0.5], [0.22, 0.2, 0.22], 'accent'),
      box([2.95, 2.1, -0.5], [0.36, 0.34, 0.1], 'accent'),
      box([2.95, 2.1, -0.5], [0.12, 0.12, 0.12], 'ink'),
    ],
  },
  {
    kind: 'decor',
    tone: 'accent',
    anim: { kind: 'head', pivot: [0, 0, 0] },
    boxes: [box([2.95, 1.36, -0.5], [0.16, 0.18, 0.14]), box([2.95, 1.24, -0.5], [0.05, 0.08, 0.05], 'metal')],
  },
];
