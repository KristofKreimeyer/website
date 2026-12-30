import { PALETTES } from './palettes';
import { type Box, type Vec3 } from './diorama';

/** Filamentfarbe je Palette (Hauptton, unabhängig von der aktiven Palette). */
const SPOOL_COLORS: Readonly<Record<string, string>> = {
  wald: '#3fae88',
  nacht: '#4d5bd8',
  sand: '#e0b472',
  'kontrast-dunkel': '#ffff00',
  'kontrast-hell': '#0a1f6e',
  violett: '#a56bff',
  glut: '#f0642d',
  ozean: '#3db7e8',
  mono: '#9a9a9a',
  sepia: '#a9774a',
};

/** Regalbrett an der rechten Glaswand, über Schreibtisch und Monitoren (rechtes Ende bei x = 3,86, Wandende 3,9). */
const BOARD_Y = 2.48;
/** 0,17 vor der rechten Glaswand (z = -1,5); nicht aus BOUNDS gelesen, weil diorama.ts dieses Modul lädt. */
const Z = -1.33;
const X0 = -0.45;
const PITCH = 0.465;
const RADIUS = 0.12;
const CENTER_Y = BOARD_Y + 0.025 + RADIUS;

const b = (at: Vec3, size: Vec3): Box => ({ at, size });

/** Brett und Winkel; als normales Teil in `PARTS` (Voxel). */
export const SHELF_BOXES: readonly Box[] = [
  b([X0 + (PITCH * (PALETTES.length - 1)) / 2, BOARD_Y, Z], [PITCH * (PALETTES.length - 1) + 0.24, 0.05, 0.3]),
  b([X0 - 0.05, BOARD_Y - 0.09, Z - 0.1], [0.05, 0.14, 0.1]),
  b([X0 + PITCH * (PALETTES.length - 1) + 0.05, BOARD_Y - 0.09, Z - 0.1], [0.05, 0.14, 0.1]),
];

export type SpoolRole = 'flange' | 'filament' | 'hole';
export interface Spool {
  readonly id: string;
  readonly color: string;
  readonly at: Vec3;
  readonly boxes: ReadonlyArray<{ readonly box: Box; readonly role: SpoolRole }>;
  /** Mittelpunkt der Vorderseite (Welt), dort sitzt die Klickfläche. */
  readonly front: Vec3;
}

/** Eine Spule (Achse in z): Achteck aus zwei gekreuzten Quadern, Flansche außen, Wicklung innen, Loch vorn. */
function spool(index: number): Spool {
  const p = PALETTES[index]!;
  const x = X0 + index * PITCH;
  const y = CENTER_Y;
  const octagon = (w: number, h: number, depth: number, z: number, role: SpoolRole) => [
    { box: b([x, y, z], [w, h, depth]), role },
    { box: b([x, y, z], [h, w, depth]), role },
  ];
  return {
    id: p.id,
    color: SPOOL_COLORS[p.id] ?? p.ui.active,
    at: [x, y, Z],
    boxes: [
      ...octagon(0.2, 0.12, 0.02, Z - 0.05, 'flange'),
      ...octagon(0.24, 0.16, 0.08, Z, 'filament'),
      ...octagon(0.2, 0.12, 0.02, Z + 0.05, 'flange'),
      { box: b([x, y, Z + 0.062], [0.06, 0.06, 0.004]), role: 'hole' },
    ],
    front: [x, y, Z + 0.06],
  };
}

export const SPOOLS: readonly Spool[] = PALETTES.map((_, i) => spool(i));

/** Mittelpunkt des Regals (Welt), für das Heranzoomen auf kleinen Bildschirmen. */
export const SHELF_CENTER: Vec3 = [X0 + (PITCH * (PALETTES.length - 1)) / 2, CENTER_Y, Z];

/** Größe der Klickfläche einer Spule in Welteinheiten. */
export const SPOOL_HIT = { width: 0.32, height: 0.25 } as const;
