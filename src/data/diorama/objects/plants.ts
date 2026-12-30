import type { Box, Tone } from '../types';
import { box } from '../world';

/** Zimmerpflanze: Topf (statisch) und Blätter (wiegen sich leicht). */
export function plantPot(x: number, z: number, y = 0, s = 1): Box[] {
  return [box([x, y + 0.1 * s, z], [0.3 * s, 0.2 * s, 0.3 * s], 'pot'), box([x, y + 0.21 * s, z], [0.24 * s, 0.03 * s, 0.24 * s], 'wood')];
}
export function plantLeaves(x: number, z: number, y = 0, s = 1): Box[] {
  const L = (dx: number, dy: number, dz: number, w: number, h: number, d: number, t: Tone = 'plant') =>
    box([x + dx * s, y + dy * s, z + dz * s], [w * s, h * s, d * s], t);
  return [
    L(0, 0.4, 0, 0.06, 0.4, 0.06, 'leafDark'),
    L(0, 0.62, 0, 0.5, 0.08, 0.34),
    L(-0.12, 0.74, 0.06, 0.34, 0.08, 0.4, 'leafLight'),
    L(0.14, 0.8, -0.04, 0.3, 0.08, 0.36),
    L(0, 0.92, 0, 0.26, 0.08, 0.26, 'leafLight'),
    L(0.2, 0.5, 0.14, 0.22, 0.07, 0.24, 'leafDark'),
    L(-0.22, 0.52, -0.1, 0.22, 0.07, 0.22, 'leafDark'),
  ];
}
