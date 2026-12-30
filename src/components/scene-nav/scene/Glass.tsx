import { useMemo } from 'react';
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute } from 'three';
import { BOUNDS, floorLines, wallLines, type Vec3 } from '../../../data/diorama';
import type { SceneColors } from '../useSceneColors';

function segmentGeometry(segments: ReadonlyArray<readonly [Vec3, Vec3]>, colors?: number[][]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute(
    'position',
    new Float32BufferAttribute(
      segments.flatMap(([a, b]) => [...a, ...b]),
      3,
    ),
  );
  if (colors) g.setAttribute('color', new Float32BufferAttribute(colors.flat(), 4));
  return g;
}

/** Glaswände mit Raster an den zwei hinteren Seiten und Bodenraster, das nach außen verblasst. */
export function Glass({ colors }: { colors: SceneColors }) {
  const { x0, x1, z0, z1, wallHeight: h } = BOUNDS;
  const grid = useMemo(() => segmentGeometry(wallLines()), []);
  const rim = useMemo(
    () =>
      segmentGeometry([
        [
          [x0, 0, z0],
          [x0, h, z0],
        ],
        [
          [x0, h, z0],
          [x0, h, z1],
        ],
        [
          [x0, h, z0],
          [x1, h, z0],
        ],
        [
          [x0, 0, z1],
          [x0, h, z1],
        ],
        [
          [x1, 0, z0],
          [x1, h, z0],
        ],
      ]),
    [x0, x1, z0, z1, h],
  );
  const floor = useMemo(() => {
    const lines = floorLines();
    const base = new Color(colors.floor);
    return segmentGeometry(
      lines.map((l) => [l.a, l.b] as const),
      lines.flatMap((l) => [
        [base.r, base.g, base.b, l.fade * 0.55],
        [base.r, base.g, base.b, l.fade * 0.55],
      ]),
    );
  }, [colors.floor]);

  return (
    <>
      {/* Wandflächen: x = x0 (links) und z = z0 (rechts) */}
      <mesh position={[x0, h / 2, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[z1 - z0, h]} />
        <meshBasicMaterial color={colors.glass} transparent opacity={0.07} depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, h / 2, z0]}>
        <planeGeometry args={[x1 - x0, h]} />
        <meshBasicMaterial color={colors.glass} transparent opacity={0.07} depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
      <lineSegments geometry={grid}>
        <lineBasicMaterial color={colors.glass} transparent opacity={0.22} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={rim}>
        <lineBasicMaterial color={colors.glass} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={floor} position={[0, 0, 0]}>
        <lineBasicMaterial vertexColors transparent depthWrite={false} toneMapped={false} />
      </lineSegments>
    </>
  );
}
