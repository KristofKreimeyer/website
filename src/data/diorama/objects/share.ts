import type { Box, Source, Tone, Vec3 } from '../types';
import { ACTIVE_LIFT, box } from '../world';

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

// Teilen-Zeichen an der linken Wand, neben dem Bilderrahmen, auf gleicher Höhe (ohne Tafel, frei vor dem Glas).
export const SHARE_PART: Source = { id: null, hover: 'share', liftBy: SHARE_LIFT, tone: 'accent', boxes: SHARE_BOXES };
