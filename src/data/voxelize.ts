import { rng, type Box, type Tone } from './diorama';

export interface Voxel {
  /** Mittelpunkt in Weltkoordinaten. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly tone: Tone;
  /** Helligkeitsfaktor (Rauschen), damit die Würfel einzeln erkennbar bleiben. */
  readonly shade: number;
  /** Bildschirm-Pixel auf der Vorderseite: Farbe wechselt mit `screenPixelOn`. */
  readonly pix?: boolean;
}

/** Kantenlänge eines Voxels in Welteinheiten. */
export const VOXEL = 0.05;

const key = (i: number, j: number, k: number) => `${i},${j},${k}`;

/**
 * Rastert Quader in ein Voxelgitter. Es bleiben nur Oberflächen-Voxel übrig (innen sieht man nichts).
 * Dasselbe Gitter gilt für alle Objekte, deshalb passen Teile lückenlos aneinander.
 */
export function voxelize(boxes: readonly Box[], defaultTone: Tone, seed = 1): Voxel[] {
  const cells = new Map<string, { i: number; j: number; k: number; tone: Tone }>();
  for (const { at, size, tone } of boxes) {
    const lo = [0, 1, 2].map((a) => at[a]! - size[a]! / 2);
    const hi = [0, 1, 2].map((a) => at[a]! + size[a]! / 2);
    const range = (a: number) => [Math.ceil(lo[a]! / VOXEL - 0.5), Math.ceil(hi[a]! / VOXEL - 0.5) - 1] as const;
    const [[i0, i1], [j0, j1], [k0, k1]] = [range(0), range(1), range(2)];
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++)
        for (let k = k0; k <= k1; k++) {
          cells.set(key(i, j, k), { i, j, k, tone: tone ?? defaultTone });
        }
  }

  const has = (i: number, j: number, k: number) => cells.has(key(i, j, k));
  const noise = rng(seed);
  const out: Voxel[] = [];
  for (const { i, j, k, tone } of cells.values()) {
    const open = [has(i + 1, j, k), has(i - 1, j, k), has(i, j + 1, k), has(i, j - 1, k), has(i, j, k + 1), has(i, j, k - 1)];
    if (open.every(Boolean)) continue;
    const front = !has(i, j, k + 1); // zeigt zur Kamera (+z)
    let t: Tone = tone;
    // Bildschirm: Textzeilen auf der Vorderseite innerhalb eines Rands.
    const pix = tone === 'screen' && front && has(i - 2, j, k) && has(i + 2, j, k) && has(i, j - 2, k) && has(i, j + 2, k);
    if (pix && screenPixelOn(i, j, 0)) t = 'screenLine';
    const top0 = !has(i, j + 1, k);
    // Gaming-Stuhl: Karomuster auf Vorderseite und Oberseite.
    if (tone === 'checker') t = (front || top0) && (i + j + k) % 2 === 0 ? 'inkLight' : 'ink';
    // Tastatur: einzelne helle Tasten auf dunklem Grund.
    if (tone === 'keys') t = top0 && i % 2 === 0 && k % 2 === 0 ? 'keys' : 'ink';
    // Bücher: Seiten und Rücken wechseln sich ab.
    if ((tone === 'book' || tone === 'cream' || tone === 'accent') && front && i % 5 === 0) t = tone === 'cream' ? 'book' : 'cream';
    const top = !has(i, j + 1, k);
    const shade = 0.86 + noise() * 0.22 + (top ? 0.05 : 0);
    out.push({ x: (i + 0.5) * VOXEL, y: (j + 0.5) * VOXEL, z: (k + 0.5) * VOXEL, tone: t, shade, ...(pix ? { pix: true } : {}) });
  }
  return out;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Textzeilen auf dem Bildschirm; `step` schiebt sie nach unten (Lauftext). */
export function screenPixelOn(i: number, j: number, step: number): boolean {
  const row = j + step;
  return mod(row, 3) === 0 && mod(i * 7 + row * 13, 11) > 3;
}

/** Gitterindex eines Voxels aus seiner Position. */
export const cellOf = (v: number) => Math.round(v / VOXEL - 0.5);
