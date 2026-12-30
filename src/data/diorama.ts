import type { NavId } from './nav';
import { SHELF_BOXES } from './shelf';

export type Vec3 = readonly [number, number, number];
export type Tone =
  | 'dirt' | 'grass' | 'wood' | 'metal' | 'screen' | 'book' | 'cream'
  | 'chair' | 'cabinet' | 'accent' | 'lamp' | 'leaf' | 'leafDark'
  | 'screenLine' | 'fur' | 'furLight' | 'ink' | 'plant'
  | 'white' | 'inkLight' | 'keys' | 'checker'
  | 'plankMid' | 'plank' | 'plankLight' | 'plankDark' | 'rug' | 'rugLight' | 'furDark'
  | 'rugAccent' | 'pot' | 'frame' | 'art' | 'shelf' | 'leafLight';

export interface Box {
  readonly at: Vec3;
  readonly size: Vec3;
  readonly tone?: Tone;
}
export type Anim = { readonly kind: 'breathe' | 'tail' | 'sway' | 'swivel' | 'head' | 'paper' | 'wag'; readonly pivot: Vec3 };

export interface Part {
  readonly id: NavId | null;
  /** Teile ohne Navigationsziel, die bei Hover oder Fokus eines eigenen Elements reagieren (Teilen-Schild). */
  readonly hover?: 'share';
  /** Verschiebung im aktiven Zustand; ohne Angabe hebt sich das Teil um `ACTIVE_LIFT` nach oben. */
  readonly liftBy?: Vec3;
  /** Bewegung des ganzen Teils um einen Drehpunkt (nur 3D). */
  readonly anim?: Anim;
  /** Glatte Fläche statt Voxel (Erdblock). */
  readonly smooth?: boolean;
  readonly tone: Tone;
  readonly boxes: readonly Box[];
}

/** Verschiebt die Szene (inkl. Glaswände) in die Bildmitte. Gilt für 3D und 2D. */
export const SCENE_OFFSET: Vec3 = [-0.8, -1.48, -1.6];
/** Sichtbarer Weltausschnitt in Einheiten; 3D-Kamera, SVG, Wandtexte und alle DOM-Schichten nutzen dieselben Werte. */
export const WORLD_WIDTH = 9;
export const WORLD_HEIGHT = 8.8;
/** Höhe, um die das aktive Objekt angehoben wird (nicht bei reduzierter Bewegung). */
export const ACTIVE_LIFT = 0.15;

/** Erdblock mit quadratischem Grundriss (6,2 × 6,2) und Glaswänden an den zwei hinteren Seiten (x = x0 links, z = z0 rechts). */
export const BOUNDS = { x0: -2.3, x1: 3.9, z0: -1.5, z1: 4.7, bottom: -0.6, wallHeight: 3.6 } as const;
export const FLOOR_Y = BOUNDS.bottom - 0.02;

/** Lichtquellen, die auch als Körper sichtbar sind. */
export const LAMP_LIGHT: Vec3 = [1.4, 1.55, -0.7];
/** Öffnung der Tasse, hier steigt Dampf auf. */
export const MUG_TOP: Vec3 = [1.5, 1.36, 0.1];
/** Mittelpunkt des Teppichs, dort liegt auch der Fülllicht-Schein. */
export const RUG_CENTER: Vec3 = [0.5, 0, 1.5];

/** Hilfsfunktion für lesbare Tabellen. */
const box = (at: Vec3, size: Vec3, tone?: Tone): Box => ({ at, size, ...(tone ? { tone } : {}) });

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

/** Zimmerpflanze: Topf (statisch) und Blätter (wiegen sich leicht). */
function plantPot(x: number, z: number, y = 0, s = 1): Box[] {
  return [box([x, y + 0.1 * s, z], [0.3 * s, 0.2 * s, 0.3 * s], 'pot'), box([x, y + 0.21 * s, z], [0.24 * s, 0.03 * s, 0.24 * s], 'wood')];
}
function plantLeaves(x: number, z: number, y = 0, s = 1): Box[] {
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

/** Gaming-Stuhl: Fünfstern-Fuß mit Rollen (Beine als gestufte Quader). */
function chairBase(cx: number, cz: number): Box[] {
  const out: Box[] = [];
  for (let k = 0; k < 5; k++) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 5;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    for (let t = 0.1; t <= 0.34; t += 0.08) out.push(box([cx + dx * t, 0.14, cz + dz * t], [0.09, 0.05, 0.09]));
    out.push(box([cx + dx * 0.4, 0.05, cz + dz * 0.4], [0.1, 0.1, 0.1], 'inkLight'));
  }
  out.push(box([cx, 0.16, cz], [0.14, 0.1, 0.14]), box([cx, 0.33, cz], [0.08, 0.3, 0.08], 'metal'));
  return out;
}

/** Stuhl mittig vor der Tastatur (x = 0,35); die Sitzvorderkante steht knapp unter der Tischkante (z = 0,3). Blick nach -z. */
const CHAIR: Vec3 = [0.35, 0, 0.8];
const [CX, , CZ] = CHAIR;

/*
 * Raumaufteilung (Grundriss 6,2 × 6,2, x −2,3…3,9, z −1,5…4,7):
 *  - rechte Glaswand (z = z0): Schreibtisch mit Bildschirmen, rechts davon Drucker-Schrank, darüber das Filament-Regal
 *  - linke Glaswand (x = x0): Bilderrahmen in der Wandmitte, Bücherregal mit Pflanze weiter vorn
 *  - Mitte: großer Teppich mit Stuhl und Hund; vorn Bücherstapel und eine große Pflanze
 * Teile, die nach vorn gerückt sind, stehen in ihren alten Koordinaten und tragen ein `shift`.
 */
/** Mitte des Teilen-Schilds auf der linken Wand (y, z); z wächst nach vorn, auf dem Bild liegt „rechts“ bei kleinerem z. */
export const SHARE_AT = { y: 1.35, z: 0.6 } as const;
export const SHARE_BOXES: readonly Box[] = (() => {
  const { y, z } = SHARE_AT;
  // Apple-Teilen-Zeichen ohne Hintergrund, frei vor der Glaswand: oben offenes Quadrat, aus dem ein Pfeil nach oben zeigt.
  // Maße in (dz, dy) ab Mitte, Stärke 0,1 = zwei Voxel.
  const part = (dz: number, dy: number, w: number, h: number, tone: Tone): Box => box([-2.2, y + dy, z + dz], [0.1, h, w], tone);
  return [
    part(0, -0.25, 0.7, 0.1, 'cream'),
    part(-0.3, -0.1, 0.1, 0.4, 'cream'),
    part(0.3, -0.1, 0.1, 0.4, 'cream'),
    part(0, 0.1, 0.1, 0.5, 'accent'),
    part(0, 0.4, 0.1, 0.1, 'accent'),
    part(-0.1, 0.3, 0.1, 0.1, 'accent'),
    part(0.1, 0.3, 0.1, 0.1, 'accent'),
    part(-0.2, 0.2, 0.1, 0.1, 'accent'),
    part(0.2, 0.2, 0.1, 0.1, 'accent'),
  ];
})();
/** Bei Hover oder Fokus tritt das Zeichen aus der Wand in den Raum (+x), um denselben Weg wie die Objekte (`ACTIVE_LIFT`). */
export const SHARE_LIFT: Vec3 = [ACTIVE_LIFT, 0, 0];

const LOW_SHELF: Vec3 = [0, 0, 2.2];
const FRAME: Vec3 = [0, 0.3, 2.3];
const DOG: Vec3 = [0.5, 0, 0.9];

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

type Source = Part & { readonly shift?: Vec3 };
const place = (part: Source): Part => {
  const { shift, ...rest } = part;
  if (!shift) return rest;
  const [dx, dy, dz] = shift;
  const move = ([x, y, z]: Vec3): Vec3 => [x + dx, y + dy, z + dz];
  return { ...rest, boxes: rest.boxes.map((b) => ({ ...b, at: move(b.at) })), ...(rest.anim ? { anim: { ...rest.anim, pivot: move(rest.anim.pivot) } } : {}) };
};

const CABINET_BOX: Box = box([2.95, 0.45, -0.5], [1.3, 0.9, 1.1]);

/** Reihenfolge = Zeichenreihenfolge im 2D-Bild (hinten nach vorne). */
const PARTS_SOURCE: readonly Source[] = [
  { id: null, smooth: true, tone: 'dirt', boxes: [box([(BOUNDS.x0 + BOUNDS.x1) / 2, -0.375, (BOUNDS.z0 + BOUNDS.z1) / 2], [BOUNDS.x1 - BOUNDS.x0, 0.55, BOUNDS.z1 - BOUNDS.z0])] },
  { id: null, smooth: true, tone: 'plank', boxes: planks() },
  { id: null, smooth: true, tone: 'rug', boxes: rug(RUG_CENTER, 1.35) },
  // Niedriges Regal an der linken Wand mit Pflanze und Büchern, Bilderrahmen an der Wand
  {
    id: null,
    shift: LOW_SHELF,
    tone: 'shelf',
    boxes: [
      box([-2.13, 0.4, 0.8], [0.3, 0.8, 1.1]),
      box([-2.0, 0.55, 0.8], [0.04, 0.03, 0.96], 'ink'),
      box([-2.0, 0.3, 0.8], [0.04, 0.03, 0.96], 'ink'),
      box([-2.0, 0.66, 1.15], [0.05, 0.2, 0.12], 'book'),
      box([-2.0, 0.64, 1.02], [0.05, 0.16, 0.1], 'accent'),
      box([-2.0, 0.17, 0.5], [0.05, 0.2, 0.16], 'cream'),
      box([-2.0, 0.19, 0.64], [0.05, 0.24, 0.1], 'book'),
      ...plantPot(-2.13, 0.55, 0.8, 0.55),
    ],
  },
  { id: null, shift: LOW_SHELF, tone: 'leaf', anim: { kind: 'sway', pivot: [-2.13, 0.85, 0.55] }, boxes: plantLeaves(-2.13, 0.55, 0.8, 0.55) },
  {
    id: null,
    shift: FRAME,
    tone: 'frame',
    boxes: [
      box([-2.26, 1.05, -0.7], [0.05, 0.5, 0.7]),
      box([-2.23, 1.05, -0.7], [0.03, 0.38, 0.58], 'art'),
      box([-2.21, 0.98, -0.8], [0.02, 0.12, 0.2], 'accent'),
      box([-2.21, 1.15, -0.6], [0.02, 0.1, 0.1], 'cream'),
    ],
  },
  // Teilen-Zeichen an der linken Wand, neben dem Bilderrahmen, auf gleicher Höhe (ohne Tafel, frei vor dem Glas).
  { id: null, hover: 'share', liftBy: SHARE_LIFT, tone: 'accent', boxes: SHARE_BOXES },
  {
    id: null,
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
  { id: null, tone: 'cream', anim: { kind: 'paper', pivot: [0, 0, 0] }, boxes: [box([-1.4, 1.07, -0.2], [0.4, 0.05, 0.3])] },
  {
    id: null,
    tone: 'keys',
    boxes: [box([0.35, 1.06, 0.0], [0.9, 0.06, 0.3]), box([1.15, 1.04, 0.0], [0.4, 0.05, 0.34], 'cabinet'), box([1.15, 1.09, 0.0], [0.1, 0.05, 0.16], 'ink')],
  },
  {
    id: null,
    tone: 'metal',
    boxes: [
      box([1.55, 1.04, -0.75], [0.26, 0.06, 0.26]),
      box([1.55, 1.34, -0.75], [0.05, 0.6, 0.05]),
      box([1.4, 1.66, -0.7], [0.38, 0.12, 0.22], 'lamp'),
    ],
  },
  { id: null, tone: 'cream', boxes: [box([1.5, 1.17, 0.1], [0.26, 0.32, 0.26]), box([1.68, 1.18, 0.1], [0.1, 0.16, 0.06])] },
  { id: null, tone: 'cabinet', boxes: [CABINET_BOX] },
  { id: null, tone: 'shelf', boxes: SHELF_BOXES },
  {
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
    id: null,
    tone: 'accent',
    anim: { kind: 'head', pivot: [0, 0, 0] },
    boxes: [box([2.95, 1.36, -0.5], [0.16, 0.18, 0.14]), box([2.95, 1.24, -0.5], [0.05, 0.08, 0.05], 'metal')],
  },
  {
    id: null,
    tone: 'book',
    boxes: [box([-1.75, 1.09, 0.0], [0.16, 0.16, 0.16])],
  },
  {
    id: null,
    tone: 'plant',
    anim: { kind: 'sway', pivot: [-1.75, 1.17, 0.0] },
    boxes: [
      box([-1.75, 1.24, 0.0], [0.04, 0.14, 0.04]),
      box([-1.75, 1.36, 0.0], [0.22, 0.12, 0.22]),
      box([-1.75, 1.46, 0.0], [0.12, 0.1, 0.12]),
    ],
  },
  {
    id: null,
    shift: DOG,
    tone: 'fur',
    anim: { kind: 'breathe', pivot: [1.0, 0, 1.05] },
    boxes: [
      box([1.0, 0.2, 1.05], [0.32, 0.4, 0.44]),
      box([1.0, 0.18, 1.28], [0.22, 0.3, 0.08], 'furLight'),
      box([1.0, 0.55, 1.22], [0.3, 0.28, 0.28]),
      box([1.0, 0.5, 1.38], [0.15, 0.13, 0.12], 'furLight'),
      box([1.0, 0.55, 1.45], [0.06, 0.05, 0.03], 'ink'),
      box([0.8, 0.54, 1.2], [0.08, 0.22, 0.12], 'furDark'),
      box([1.2, 0.54, 1.2], [0.08, 0.22, 0.12], 'furDark'),
      box([0.92, 0.6, 1.355], [0.04, 0.04, 0.02], 'ink'),
      box([1.08, 0.6, 1.355], [0.04, 0.04, 0.02], 'ink'),
      box([0.9, 0.06, 1.3], [0.1, 0.12, 0.12], 'furLight'),
      box([1.1, 0.06, 1.3], [0.1, 0.12, 0.12], 'furLight'),
    ],
  },
  {
    id: null,
    shift: DOG,
    tone: 'fur',
    anim: { kind: 'wag', pivot: [1.0, 0.15, 0.85] },
    boxes: [box([1.0, 0.14, 0.78], [0.08, 0.08, 0.2]), box([1.0, 0.26, 0.7], [0.08, 0.24, 0.08])],
  },
  { id: null, tone: 'pot', boxes: plantPot(3.45, 1.15, 0, 1.1) },
  { id: null, tone: 'leaf', anim: { kind: 'sway', pivot: [3.45, 0.2, 1.15] }, boxes: plantLeaves(3.45, 1.15, 0, 1.1) },
  {
    id: 'about',
    tone: 'ink',
    anim: { kind: 'swivel', pivot: [CX, 0, CZ] },
    boxes: [
      ...chairBase(CX, CZ),
      // Sitz: Polster mit Karomuster, weiße Wangen. Der Stuhl blickt zum Schreibtisch (-z), die Lehne steht zur Kamera.
      box([CX, 0.55, CZ - 0.02], [0.64, 0.08, 0.6]),
      box([CX, 0.64, CZ - 0.04], [0.4, 0.12, 0.56], 'checker'),
      box([CX - 0.27, 0.66, CZ - 0.04], [0.12, 0.18, 0.58], 'white'),
      box([CX + 0.27, 0.66, CZ - 0.04], [0.12, 0.18, 0.58], 'white'),
      // Rückenlehne: Karo-Mitte, weiße Flügel, Kopfstütze mit Kissen
      box([CX, 0.98, CZ + 0.28], [0.44, 0.7, 0.1], 'checker'),
      box([CX - 0.3, 1.05, CZ + 0.27], [0.12, 0.62, 0.14], 'white'),
      box([CX + 0.3, 1.05, CZ + 0.27], [0.12, 0.62, 0.14], 'white'),
      box([CX, 1.5, CZ + 0.28], [0.44, 0.34, 0.1]),
      box([CX - 0.3, 1.6, CZ + 0.27], [0.1, 0.5, 0.14], 'white'),
      box([CX + 0.3, 1.6, CZ + 0.27], [0.1, 0.5, 0.14], 'white'),
      box([CX, 1.5, CZ + 0.2], [0.28, 0.14, 0.06], 'white'),
      box([CX, 1.82, CZ + 0.28], [0.4, 0.06, 0.1], 'white'),
      // Armlehnen
      box([CX - 0.4, 0.78, CZ + 0.02], [0.06, 0.24, 0.06]),
      box([CX + 0.4, 0.78, CZ + 0.02], [0.06, 0.24, 0.06]),
      box([CX - 0.4, 0.93, CZ + 0.04], [0.12, 0.06, 0.32]),
      box([CX + 0.4, 0.93, CZ + 0.04], [0.12, 0.06, 0.32]),
    ],
  },
  {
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
    id: null,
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
  // Vorderer Raumteil: Bücherstapel auf dem Boden und eine große Pflanze (rein dekorativ)
  {
    id: null,
    tone: 'book',
    boxes: [
      box([0.3, 0.05, 4.2], [0.5, 0.1, 0.36]),
      box([0.32, 0.14, 4.2], [0.44, 0.08, 0.32], 'accent'),
      box([0.28, 0.21, 4.2], [0.4, 0.06, 0.3], 'cream'),
    ],
  },
  { id: null, tone: 'pot', boxes: plantPot(3.45, 3.9, 0, 1.3) },
  { id: null, tone: 'leaf', anim: { kind: 'sway', pivot: [3.45, 0.2, 3.9] }, boxes: plantLeaves(3.45, 3.9, 0, 1.3) },
];

export const PARTS: readonly Part[] = PARTS_SOURCE.map(place);

/** Alle Quader eines Navigationsobjekts samt dem, worauf es steht (Drucker: Schrank), für die Klickfläche. */
export function navBoxes(id: NavId): readonly Box[] {
  const part = PARTS.find((p) => p.id === id);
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

/** Selbe Zufallsfolge bei jedem Start (kein Flackern zwischen Server und Client). */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Linien der beiden Glaswände (Rasterabstand `step`). */
export function wallLines(step = 0.4): Array<[Vec3, Vec3]> {
  const { x0, x1, z0, z1, wallHeight: h } = BOUNDS;
  const lines: Array<[Vec3, Vec3]> = [];
  const span = (a: number, b: number) => {
    const n = Math.round((b - a) / step);
    return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  };
  for (const y of span(0, h)) {
    lines.push([[x0, y, z0], [x0, y, z1]], [[x0, y, z0], [x1, y, z0]]);
  }
  for (const z of span(z0, z1)) lines.push([[x0, 0, z], [x0, h, z]]);
  for (const x of span(x0, x1)) lines.push([[x, 0, z0], [x, h, z0]]);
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
