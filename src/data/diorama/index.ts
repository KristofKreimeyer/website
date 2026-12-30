import type { NavId } from '../nav';
import type { Box, Part, Source, Vec3 } from './types';
import { box } from './world';
import { CHAIR_PARTS } from './objects/chair';
import { PLANT_FRONT, PLANT_RIGHT } from './objects/corner-plants';
import { DESK_DECOR, DESK_FRONT, DESK_PARTS } from './objects/desk';
import { DOG_PARTS } from './objects/dog';
import { CABINET_BOX, PRINTER_PARTS } from './objects/printer';
import { FLOOR_BOOKS, ROOM_PARTS } from './objects/room';
import { SHARE_PART } from './objects/share';
import { WALL_PARTS } from './objects/wall';

export type { Anim, Box, Part, Tone, Vec3 } from './types';
export { ACTIVE_LIFT, BOUNDS, FLOOR_Y, LAMP_LIGHT, MUG_TOP, RUG_CENTER, SCENE_OFFSET, WORLD_HEIGHT, WORLD_WIDTH, rng } from './world';
export { floorLines, wallLines } from './lines';
export { SHARE_AT, SHARE_BOXES, SHARE_LIFT } from './objects/share';

const place = (part: Source): Part => {
  const { shift, ...rest } = part;
  if (!shift) return rest;
  const [dx, dy, dz] = shift;
  const move = ([x, y, z]: Vec3): Vec3 => [x + dx, y + dy, z + dz];
  return { ...rest, boxes: rest.boxes.map((b) => ({ ...b, at: move(b.at) })), ...(rest.anim ? { anim: { ...rest.anim, pivot: move(rest.anim.pivot) } } : {}) };
};

/**
 * Raumaufteilung (Grundriss 6,2 × 6,2, x −2,3…3,9, z −1,5…4,7):
 *  - rechte Glaswand (z = z0): Schreibtisch mit Bildschirmen, rechts davon Drucker-Schrank, darüber das Filament-Regal
 *  - linke Glaswand (x = x0): Bilderrahmen in der Wandmitte, Bücherregal mit Pflanze weiter vorn
 *  - Mitte: großer Teppich mit Stuhl und Hund; vorn Bücherstapel und eine große Pflanze
 * Teile, die nach vorn gerückt sind, stehen in ihren alten Koordinaten und tragen ein `shift`.
 *
 * Reihenfolge = Zeichenreihenfolge im 2D-Bild (hinten nach vorne).
 */
const PARTS_SOURCE: readonly Source[] = [
  ...ROOM_PARTS,
  ...WALL_PARTS,
  SHARE_PART,
  ...DESK_PARTS,
  ...PRINTER_PARTS,
  ...DESK_DECOR,
  ...DOG_PARTS,
  ...PLANT_RIGHT,
  ...CHAIR_PARTS,
  ...DESK_FRONT,
  FLOOR_BOOKS,
  ...PLANT_FRONT,
];

export const PARTS: readonly Part[] = PARTS_SOURCE.map(place);

/** Ob ein Teil gerade angehoben ist: sein Navigationsobjekt ist aktiv oder das Teilen-Zeichen liegt unter Zeiger oder Fokus. */
export function isPartActive(part: Part, activeId: NavId | null, shareActive: boolean): boolean {
  return part.kind === 'nav' ? part.id === activeId : part.kind === 'share' && shareActive;
}

/** Verschiebung im aktiven Zustand: Navigationsobjekte heben sich um `lift`, das Teilen-Zeichen tritt aus der Wand. */
export function activeOffset(part: Part, lift: number): Vec3 {
  return part.kind === 'share' ? part.liftBy : [0, lift, 0];
}

/** Alle Quader eines Navigationsobjekts samt dem, worauf es steht (Drucker: Schrank), für die Klickfläche. */
export function navBoxes(id: NavId): readonly Box[] {
  const part = PARTS.find((p) => p.kind === 'nav' && p.id === id);
  const own = part?.boxes ?? [];
  return id === 'lab' ? [...own, CABINET_BOX] : own;
}

/** Trefferfläche: Hüllquader aller Teile plus Rand, damit auch die Tasse gut klickbar ist. */
export function hitbox(boxes: readonly Box[], padding = 0.12): Box {
  const axis = (i: 0 | 1 | 2): [number, number] => {
    const min = Math.min(...boxes.map((b) => b.at[i] - b.size[i] / 2)) - padding;
    const max = Math.max(...boxes.map((b) => b.at[i] + b.size[i] / 2)) + padding;
    return [(min + max) / 2, max - min];
  };
  const [x, y, z] = [axis(0), axis(1), axis(2)];
  return box([x[0], y[0], z[0]], [x[1], y[1], z[1]]);
}
