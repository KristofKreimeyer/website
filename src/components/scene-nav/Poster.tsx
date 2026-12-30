import { BOUNDS, PARTS, WORLD_HEIGHT, WORLD_WIDTH, floorLines, wallLines, type Box, type Vec3 } from '../../data/diorama';
import { projectPoint } from '../../data/projection';
import type { NavId } from '../../data/nav';
import { SPOOLS } from '../../data/shelf';

/** Koordinate mit drei Nachkommastellen (Tausendstel einer Welteinheit, weit unter einem Bildpunkt), ohne „-0“. */
const n3 = (n: number) => (Math.round(n * 1000) / 1000).toString();

/** Bodenraster: Linien, deren Deckkraft auf null rundet, sind unsichtbar und bleiben weg (spart rund die Hälfte des Posters). */
const FLOOR = floorLines().flatMap(({ a, b, fade }) => {
  const opacity = Math.round(fade * 0.55 * 1000) / 1000;
  if (opacity === 0) return [];
  const [x1, y1] = projectPoint(a);
  const [x2, y2] = projectPoint(b);
  return [{ x1: n3(x1), y1: n3(y1), x2: n3(x2), y2: n3(y2), opacity }];
});

const pt = (p: Vec3) =>
  projectPoint(p)
    .map((n) => n.toFixed(3))
    .join(',');

function faces({ at: [x, y, z], size: [w, h, d] }: Box, [lx, ly, lz]: Vec3) {
  const [x0, x1, y0, y1, z0, z1] = [x + lx - w / 2, x + lx + w / 2, y + ly - h / 2, y + ly + h / 2, z + lz - d / 2, z + lz + d / 2];
  const face = (...points: Vec3[]) => points.map(pt).join(' ');
  return {
    top: face([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]),
    front: face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
    side: face([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]),
  };
}

const { x0, x1, z0, z1, wallHeight: h } = BOUNDS;
const WALLS = [
  [
    [x0, 0, z0],
    [x0, 0, z1],
    [x0, h, z1],
    [x0, h, z0],
  ],
  [
    [x0, 0, z0],
    [x1, 0, z0],
    [x1, h, z0],
    [x0, h, z0],
  ],
] as const satisfies readonly (readonly Vec3[])[];

/** Statisches Bild derselben Szene (Fallback und Platzhalter bis zum Laden der 3D-Szene). */
export function Poster({
  activeId,
  lift,
  shareActive,
  spoolActive,
  spoolHover,
}: {
  activeId: NavId | null;
  lift: number;
  shareActive: boolean;
  spoolActive: number;
  spoolHover: number | null;
}) {
  return (
    <svg
      className="poster"
      viewBox={`${-WORLD_WIDTH / 2} ${-WORLD_HEIGHT / 2} ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
      aria-hidden="true"
    >
      <g>
        {FLOOR.map(({ x1, y1, x2, y2, opacity }, i) => (
          <line key={i} className="floor-line" x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={opacity} />
        ))}
      </g>
      <g>
        {WALLS.map((wall, i) => (
          <polygon key={i} className="glass" points={wall.map(pt).join(' ')} />
        ))}
        {wallLines().map(([a, b], i) => {
          const [ax, ay] = projectPoint(a);
          const [bx, by] = projectPoint(b);
          return <line key={i} className="glass-line" x1={ax} y1={ay} x2={bx} y2={by} strokeOpacity={0.22} />;
        })}
      </g>
      {PARTS.map((part, index) => {
        const active = (part.id !== null && part.id === activeId) || (part.hover === 'share' && shareActive);
        const offset: Vec3 = active ? (part.liftBy ?? [0, lift, 0]) : [0, 0, 0];
        return (
          <g key={index} data-kind={part.id ? 'nav' : 'static'} data-active={active || undefined}>
            {part.boxes.map((b, i) => {
              const f = faces(b, offset);
              const tone = b.tone ?? part.tone;
              return (
                <g key={i} data-tone={tone} style={{ '--tone': `var(--scene-${tone})` } as React.CSSProperties}>
                  <polygon className="face-top" points={f.top} />
                  <polygon className="face-front" points={f.front} />
                  <polygon className="face-side" points={f.side} />
                </g>
              );
            })}
          </g>
        );
      })}
      {SPOOLS.map((spool, i) => {
        const active = i === spoolActive;
        const lit = active || i === spoolHover;
        return (
          <g key={spool.id} data-kind="spool" data-lit={lit || undefined}>
            {spool.boxes.map(({ box, role }, k) => {
              const f = faces(box, [0, active ? 0.1 : 0, 0]);
              const tone = role === 'filament' ? spool.color : role === 'hole' ? 'var(--scene-ink)' : 'var(--scene-inkLight)';
              return (
                <g key={k} style={{ '--tone': tone } as React.CSSProperties} data-tone={role}>
                  <polygon className="face-top" points={f.top} />
                  <polygon className="face-front" points={f.front} />
                  <polygon className="face-side" points={f.side} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
