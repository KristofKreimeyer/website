import type { Box, Tone, Vec3 } from './types';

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
export const box = (at: Vec3, size: Vec3, tone?: Tone): Box => ({ at, size, ...(tone ? { tone } : {}) });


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
