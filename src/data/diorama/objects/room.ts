import type { Box, Source, Tone, Vec3 } from '../types';
import { BOUNDS, RUG_CENTER, box, rng } from '../world';

/** Dielenboden: lange Bretter mit versetzten Stößen, leichten Tonunterschieden und sichtbaren Fugen. */
function planks(): Box[] {
  const r = rng(5);
  const tones: Tone[] = ['plank', 'plankLight', 'plankDark', 'plankMid', 'plank', 'plankMid'];
  const out: Box[] = [];
  const rowW = 0.2;
  for (let z = BOUNDS.z0; z < BOUNDS.z1 - 1e-6; z += rowW) {
    let x = BOUNDS.x0 - r() * 1.1;
    while (x < BOUNDS.x1 - 1e-6) {
      const len = 1.1 + r() * 1.2;
      const [a, b] = [Math.max(x, BOUNDS.x0), Math.min(x + len, BOUNDS.x1)];
      if (b - a > 0.05) out.push(box([(a + b) / 2, -0.05, z + rowW / 2], [b - a - 0.035, 0.1, rowW - 0.035], tones[Math.floor(r() * tones.length)]));
      x += len;
    }
  }
  return out;
}

/** Teppich aus Schichten um den Mittelpunkt `c`, Maßstab `s`. */
function rug([cx, , cz]: Vec3, s: number): Box[] {
  const layer = (y: number, w: number, d: number, tone?: Tone) => box([cx, y, cz], [w * s, y < 0.02 ? 0.03 : 0.02, d * s], tone);
  const corner = (dx: number, dz: number) => box([cx + dx * s, 0.055, cz + dz * s], [0.3 * s, 0.02, 0.3 * s], 'rugAccent');
  return [
    layer(0.015, 3.1, 2.1),
    layer(0.035, 2.85, 1.85, 'rugLight'),
    layer(0.045, 2.65, 1.65),
    layer(0.055, 2.0, 1.0, 'rugAccent'),
    layer(0.065, 1.7, 0.7, 'rugLight'),
    layer(0.075, 0.9, 0.3),
    corner(-1.15, -0.7), corner(1.15, -0.7), corner(-1.15, 0.7), corner(1.15, 0.7),
  ];
}

/** Erdblock, Dielenboden und Teppich (hinterste Schicht). */
export const ROOM_PARTS: readonly Source[] = [
  { id: null, smooth: true, tone: 'dirt', boxes: [box([(BOUNDS.x0 + BOUNDS.x1) / 2, -0.375, (BOUNDS.z0 + BOUNDS.z1) / 2], [BOUNDS.x1 - BOUNDS.x0, 0.55, BOUNDS.z1 - BOUNDS.z0])] },
  { id: null, smooth: true, tone: 'plank', boxes: planks() },
  { id: null, smooth: true, tone: 'rug', boxes: rug(RUG_CENTER, 1.35) },
];

/** Bücherstapel auf dem Boden vorn (rein dekorativ). */
export const FLOOR_BOOKS: Source = {
    id: null,
    tone: 'book',
    boxes: [
      box([0.3, 0.05, 4.2], [0.5, 0.1, 0.36]),
      box([0.32, 0.14, 4.2], [0.44, 0.08, 0.32], 'accent'),
      box([0.28, 0.21, 4.2], [0.4, 0.06, 0.3], 'cream'),
    ],
  };
