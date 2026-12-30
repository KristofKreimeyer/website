import type { Source } from '../types';
import { plantLeaves, plantPot } from './plants';

/** Große Pflanze rechts neben dem Hund. */
export const PLANT_RIGHT: readonly Source[] = [
  { kind: 'decor', tone: 'pot', boxes: plantPot(3.45, 1.15, 0, 1.1) },
  { kind: 'decor', tone: 'leaf', anim: { kind: 'sway', pivot: [3.45, 0.2, 1.15] }, boxes: plantLeaves(3.45, 1.15, 0, 1.1) },
];

/** Große Pflanze vorn rechts. */
export const PLANT_FRONT: readonly Source[] = [
  { kind: 'decor', tone: 'pot', boxes: plantPot(3.45, 3.9, 0, 1.3) },
  { kind: 'decor', tone: 'leaf', anim: { kind: 'sway', pivot: [3.45, 0.2, 3.9] }, boxes: plantLeaves(3.45, 3.9, 0, 1.3) },
];
