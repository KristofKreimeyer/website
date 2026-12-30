import type { Vec3 } from './types';
import { BOUNDS, FLOOR_Y } from './world';

/** Linien der beiden Glaswände (Rasterabstand `step`). */
export function wallLines(step = 0.4): Array<[Vec3, Vec3]> {
  const { x0, x1, z0, z1, wallHeight: h } = BOUNDS;
  const lines: Array<[Vec3, Vec3]> = [];
  const span = (a: number, b: number) => {
    const n = Math.round((b - a) / step);
    return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  };
  for (const y of span(0, h)) {
    lines.push(
      [
        [x0, y, z0],
        [x0, y, z1],
      ],
      [
        [x0, y, z0],
        [x1, y, z0],
      ],
    );
  }
  for (const z of span(z0, z1))
    lines.push([
      [x0, 0, z],
      [x0, h, z],
    ]);
  for (const x of span(x0, x1))
    lines.push([
      [x, 0, z0],
      [x, h, z0],
    ]);
  return lines;
}

/** Bodenraster unter dem Erdblock; `fade` 0..1 nimmt nach außen ab. */
export function floorLines(extent = 11, step = 1): Array<{ a: Vec3; b: Vec3; fade: number }> {
  const [cx, cz] = [(BOUNDS.x0 + BOUNDS.x1) / 2, (BOUNDS.z0 + BOUNDS.z1) / 2];
  const fadeAt = (x: number, z: number) => Math.max(0, 1 - Math.hypot(x - cx, z - cz) / extent) ** 1.4;
  const out: Array<{ a: Vec3; b: Vec3; fade: number }> = [];
  const n = Math.floor(extent / step);
  const pieces = 24;
  for (let i = -n; i <= n; i++) {
    for (let p = 0; p < pieces; p++) {
      const t0 = -extent + (2 * extent * p) / pieces;
      const t1 = -extent + (2 * extent * (p + 1)) / pieces;
      const k = cx + i * step;
      const m = cz + i * step;
      out.push({ a: [k, FLOOR_Y, cz + t0], b: [k, FLOOR_Y, cz + t1], fade: fadeAt(k, cz + (t0 + t1) / 2) });
      out.push({ a: [cx + t0, FLOOR_Y, m], b: [cx + t1, FLOOR_Y, m], fade: fadeAt(cx + (t0 + t1) / 2, m) });
    }
  }
  return out;
}
