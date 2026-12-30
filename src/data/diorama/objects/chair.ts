import type { Box, Source, Vec3 } from '../types';
import { box } from '../world';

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

/** Gaming-Stuhl (Über mich). */
export const CHAIR_PARTS: readonly Source[] = [
  {
    kind: 'nav',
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
];
