import type { Source } from '../types';
import { box } from '../world';

/** Schreibtisch mit Bildschirmen (Projekte), Schreibmaschine (Schreiben), Papier, Tastatur, Lampe und Tasse. */
export const DESK_PARTS: readonly Source[] = [
  {
    kind: 'decor',
    tone: 'wood',
    boxes: [
      box([-1.85, 0.45, -0.95], [0.12, 0.9, 0.12]),
      box([1.85, 0.45, -0.95], [0.12, 0.9, 0.12]),
      box([-1.85, 0.45, 0.15], [0.12, 0.9, 0.12]),
      box([1.85, 0.45, 0.15], [0.12, 0.9, 0.12]),
      box([0, 0.95, -0.4], [4, 0.12, 1.4]),
    ],
  },
  {
    kind: 'nav',
    id: 'projects',
    tone: 'screen',
    boxes: [
      // Monitorarm mit Klemme, daran der obere Monitor mittig über den beiden unteren
      box([0, 1.03, -1.0], [0.2, 0.05, 0.2], 'metal'),
      box([0, 1.4, -1.03], [0.08, 0.8, 0.08], 'metal'),
      box([0, 2.05, -1.0], [0.84, 0.52, 0.08]),
      box([-0.5, 1.1, -0.9], [0.1, 0.18, 0.08], 'metal'),
      box([0.5, 1.1, -0.9], [0.1, 0.18, 0.08], 'metal'),
      box([-0.5, 1.4, -0.88], [0.84, 0.52, 0.08]),
      box([0.5, 1.4, -0.88], [0.84, 0.52, 0.08]),
    ],
  },
  {
    kind: 'nav',
    id: 'writing',
    tone: 'cream',
    boxes: [
      box([-1.4, 1.17, -0.62], [0.72, 0.32, 0.5]),
      box([-1.4, 1.36, -0.62], [0.7, 0.06, 0.48], 'metal'),
      box([-1.4, 1.5, -0.86], [0.5, 0.25, 0.05]),
      box([-1.4, 1.12, -0.36], [0.5, 0.07, 0.04], 'ink'),
      box([-1.12, 1.3, -0.36], [0.16, 0.06, 0.04], 'plant'),
    ],
  },
  { kind: 'decor', tone: 'cream', anim: { kind: 'paper', pivot: [0, 0, 0] }, boxes: [box([-1.4, 1.07, -0.2], [0.4, 0.05, 0.3])] },
  {
    kind: 'decor',
    tone: 'keys',
    boxes: [box([0.35, 1.06, 0.0], [0.9, 0.06, 0.3]), box([1.15, 1.04, 0.0], [0.4, 0.05, 0.34], 'cabinet'), box([1.15, 1.09, 0.0], [0.1, 0.05, 0.16], 'ink')],
  },
  {
    kind: 'decor',
    tone: 'metal',
    boxes: [box([1.55, 1.04, -0.75], [0.26, 0.06, 0.26]), box([1.55, 1.34, -0.75], [0.05, 0.6, 0.05]), box([1.4, 1.66, -0.7], [0.38, 0.12, 0.22], 'lamp')],
  },
  { kind: 'decor', tone: 'cream', boxes: [box([1.5, 1.17, 0.1], [0.26, 0.32, 0.26]), box([1.68, 1.18, 0.1], [0.1, 0.16, 0.06])] },
];

/** Buch und kleine Pflanze auf dem Tisch. */
export const DESK_DECOR: readonly Source[] = [
  {
    kind: 'decor',
    tone: 'book',
    boxes: [box([-1.75, 1.09, 0.0], [0.16, 0.16, 0.16])],
  },
  {
    kind: 'decor',
    tone: 'plant',
    anim: { kind: 'sway', pivot: [-1.75, 1.17, 0.0] },
    boxes: [box([-1.75, 1.24, 0.0], [0.04, 0.14, 0.04]), box([-1.75, 1.36, 0.0], [0.22, 0.12, 0.22]), box([-1.75, 1.46, 0.0], [0.12, 0.1, 0.12])],
  },
];

/** Vorn auf dem Tisch: Mikrofonarm (Kontakt) und Headset auf Ständer. */
export const DESK_FRONT: readonly Source[] = [
  {
    kind: 'nav',
    id: 'contact',
    tone: 'ink',
    boxes: [
      // Mikrofonarm: Tischklemme, Standrohr, Ausleger über die Tastatur, Mikrofon mit Poppschutz
      box([-0.55, 1.04, 0.0], [0.18, 0.08, 0.18], 'metal'),
      box([-0.55, 1.3, 0.0], [0.08, 0.6, 0.08], 'metal'),
      box([-0.55, 1.62, 0.0], [0.1, 0.1, 0.1], 'metal'),
      box([-0.55, 1.62, -0.25], [0.08, 0.08, 0.5], 'metal'),
      box([-0.55, 1.62, -0.5], [0.12, 0.1, 0.12], 'metal'),
      box([-0.55, 1.46, -0.5], [0.16, 0.26, 0.16]),
      box([-0.55, 1.64, -0.5], [0.18, 0.1, 0.18], 'metal'),
      box([-0.55, 1.44, -0.39], [0.24, 0.24, 0.04], 'inkLight'),
    ],
  },
  {
    kind: 'decor',
    tone: 'ink',
    boxes: [
      // Headset auf Ständer
      box([1.2, 1.04, -0.35], [0.24, 0.04, 0.24], 'metal'),
      box([1.2, 1.25, -0.35], [0.08, 0.4, 0.08], 'metal'),
      box([1.2, 1.54, -0.35], [0.36, 0.05, 0.07]),
      box([1.04, 1.45, -0.35], [0.05, 0.14, 0.07]),
      box([1.36, 1.45, -0.35], [0.05, 0.14, 0.07]),
      box([1.02, 1.3, -0.35], [0.1, 0.2, 0.18]),
      box([1.38, 1.3, -0.35], [0.1, 0.2, 0.18]),
      box([1.1, 1.3, -0.35], [0.05, 0.14, 0.14], 'white'),
      box([1.3, 1.3, -0.35], [0.05, 0.14, 0.14], 'white'),
      box([0.98, 1.3, -0.35], [0.03, 0.1, 0.1], 'accent'),
      box([1.42, 1.3, -0.35], [0.03, 0.1, 0.1], 'accent'),
    ],
  },
];
