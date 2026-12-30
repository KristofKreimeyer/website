import type { Source } from '../types';
import { plantLeaves, plantPot } from './plants';

/** Große Pflanze rechts neben dem Hund. */
export const PLANT_RIGHT: readonly Source[] = [
  { id: null, tone: 'pot', boxes: plantPot(3.45, 1.15, 0, 1.1) },
  { id: null, tone: 'leaf', anim: { kind: 'sway', pivot: [3.45, 0.2, 1.15] }, boxes: plantLeaves(3.45, 1.15, 0, 1.1) },
];

/** Große Pflanze vorn rechts. */
export const PLANT_FRONT: readonly Source[] = [
  { id: null, tone: 'pot', boxes: plantPot(3.45, 3.9, 0, 1.3) },
  { id: null, tone: 'leaf', anim: { kind: 'sway', pivot: [3.45, 0.2, 3.9] }, boxes: plantLeaves(3.45, 3.9, 0, 1.3) },
];
