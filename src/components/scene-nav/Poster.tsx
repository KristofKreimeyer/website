import { PARTS, SCENE_OFFSET, WORLD_WIDTH, type Box, type Vec3 } from '../../data/diorama';
import type { NavId } from '../../data/nav';

const HEIGHT = WORLD_WIDTH * 0.75;

/** Dieselbe isometrische Projektion wie die 3D-Kamera. */
function project([x, y, z]: Vec3): string {
  const [ox, oy, oz] = SCENE_OFFSET;
  const [px, py, pz] = [x + ox, y + oy, z + oz];
  const sx = (px - pz) / Math.SQRT2;
  const sy = -(2 * py - px - pz) / Math.sqrt(6);
  return `${sx.toFixed(3)},${sy.toFixed(3)}`;
}

function faces({ at: [x, y, z], size: [w, h, d] }: Box, lift: number) {
  const [x0, x1, y0, y1, z0, z1] = [x - w / 2, x + w / 2, y + lift - h / 2, y + lift + h / 2, z - d / 2, z + d / 2];
  const face = (...points: Vec3[]) => points.map(project).join(' ');
  return {
    top: face([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]),
    front: face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
    side: face([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]),
  };
}

export function Poster({ activeId, lift }: { activeId: NavId | null; lift: number }) {
  return (
    <svg className="poster" viewBox={`${-WORLD_WIDTH / 2} ${-HEIGHT / 2} ${WORLD_WIDTH} ${HEIGHT}`} focusable="false">
      {PARTS.map((part, index) => (
        <g key={index} data-kind={part.id ? 'nav' : 'static'} data-active={(part.id !== null && part.id === activeId) || undefined}>
          {part.boxes.map((b, i) => {
            const f = faces(b, part.id !== null && part.id === activeId ? lift : 0);
            return (
              <g key={i}>
                <polygon className="face-top" points={f.top} />
                <polygon className="face-front" points={f.front} />
                <polygon className="face-side" points={f.side} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
