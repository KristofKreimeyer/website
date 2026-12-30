import { BOUNDS, SCENE_OFFSET, WORLD_HEIGHT, WORLD_WIDTH, hitbox, navBoxes, type Box, type Vec3 } from './diorama';
import type { NavId } from './nav';
import { SHELF_CENTER, SPOOLS } from './shelf';

/** Isometrische Projektion, identisch mit der orthografischen 3D-Kamera bei [10, 10, 10]. */
export function projectPoint([x, y, z]: Vec3): [number, number] {
  const [ox, oy, oz] = SCENE_OFFSET;
  const [px, py, pz] = [x + ox, y + oy, z + oz];
  return [(px - pz) / Math.SQRT2, (px + pz - 2 * py) / Math.sqrt(6)];
}

const A = 1 / Math.SQRT2;
const B = 1 / Math.sqrt(6);

export interface WallPlacement {
  /** Ursprung (oben links des Textfelds) in Welteinheiten ab Bildmitte. */
  readonly tx: number;
  readonly ty: number;
  /** Lineare Abbildung der Wandfläche (matrix(a, b, c, d)). */
  readonly matrix: readonly [number, number, number, number];
  readonly width: number;
}

const INSET = 0.3;
const TOP = BOUNDS.wallHeight - 0.06;

/** Linke Glaswand: Text läuft von vorn unten nach hinten oben zur Ecke. */
export function leftWall(): WallPlacement {
  const [tx, ty] = projectPoint([BOUNDS.x0, TOP, BOUNDS.z1 - INSET]);
  return { tx, ty, matrix: [A, -B, 0, 2 * B], width: BOUNDS.z1 - BOUNDS.z0 - 2 * INSET };
}

/** Rechte Glaswand: Text läuft von der Ecke nach vorn unten. */
export function rightWall(): WallPlacement {
  const [tx, ty] = projectPoint([BOUNDS.x0 + INSET, TOP, BOUNDS.z0]);
  return { tx, ty, matrix: [A, B, 0, 2 * B], width: BOUNDS.x1 - BOUNDS.x0 - 2 * INSET };
}

/** Größe des Weltausschnitts für das CSS (`--u` = Pixel je Welteinheit = min(Breite / --ww, Höhe / --wh)). */
export const WORLD_VARS = { '--ww': WORLD_WIDTH, '--wh': WORLD_HEIGHT } as const;

/** Inline-Style mit eigenen Eigenschaften; `--u` (Pixel je Welteinheit) kommt aus dem CSS. */
export function wallStyle(w: WallPlacement): Record<string, string | number> {
  return {
    ...WORLD_VARS,
    '--tx': w.tx,
    '--ty': w.ty,
    '--w': w.width,
    '--m': w.matrix.map((n) => n.toFixed(5)).join(', '),
  };
}

/** Bildposition (Welteinheiten ab Bildmitte) der Spulen-Vorderseiten und des Regalmittelpunkts. */
export const spoolScreens = (): Array<[number, number]> => SPOOLS.map((s) => projectPoint(s.front));
export const shelfScreenCenter = (): [number, number] => projectPoint(SHELF_CENTER);

/** Klickfläche eines Navigationsobjekts im Bild: Mittelpunkt und Größe in Welteinheiten, Umriss als clip-path (konvexe Hülle). */
export interface ObjectHit {
  readonly id: NavId;
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
  /** CSS `polygon(…)` in Prozent der Fläche. */
  readonly clip: string;
  /** Punkte für ein SVG mit viewBox 0 0 100 100. */
  readonly points: string;
}

type P = readonly [number, number];
const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Konvexe Hülle (Monotone Chain). */
function hull(points: P[]): P[] {
  const pts = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (list: P[]) => {
    const out: P[] = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2]!, out[out.length - 1]!, p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(pts), ...half([...pts].reverse())];
}

export function objectHit(id: NavId, padding: number): ObjectHit {
  return { id, ...boxesHit(navBoxes(id), padding) };
}

/** Klickfläche für beliebige Quader (z. B. das Teilen-Schild). */
export function boxesHit(boxes: readonly Box[], padding: number): Omit<ObjectHit, 'id'> {
  const {
    at: [x, y, z],
    size: [w, h, d],
  }: Box = hitbox(boxes, padding);
  const corners: P[] = [];
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) for (const sz of [-1, 1]) corners.push(projectPoint([x + (sx * w) / 2, y + (sy * h) / 2, z + (sz * d) / 2]));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const pct = ([px, py]: P): P => [(100 * (px - minX)) / (maxX - minX), (100 * (py - minY)) / (maxY - minY)];
  const shape = hull(corners).map(pct);
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    w: maxX - minX,
    h: maxY - minY,
    clip: `polygon(${shape.map(([px, py]) => `${px.toFixed(2)}% ${py.toFixed(2)}%`).join(', ')})`,
    points: shape.map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`).join(' '),
  };
}
