import {
  BoxGeometry,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
} from 'three';
import { BOUNDS, LAMP_LIGHT, MUG_TOP, RUG_CENTER, floorLines, rng, wallLines, type Vec3 } from '../../../data/diorama';
import type { SceneColors } from '../useSceneColors';
import type { Engine } from './engine';

/** Flackerndes Licht der Schreibtischlampe plus weicher warmer Schein auf Boden und Teppich. */
export function createLampLight(engine: Engine, parent: Object3D) {
  const lamp = new PointLight('#ffb45a', 13, 7, 2);
  lamp.position.set(...LAMP_LIGHT);
  const glow = new PointLight('#ff9a4a', 4, 5, 2);
  glow.position.set(RUG_CENTER[0], 0.9, RUG_CENTER[2]);
  parent.add(lamp, glow);
  let animate = false;
  engine.onFrame((t) => {
    lamp.intensity = animate ? 13 * (1 + 0.05 * Math.sin(t * 7) + 0.04 * Math.sin(t * 13.7 + 1) + 0.03 * Math.sin(t * 29)) : 13;
  });
  return {
    setAnimate(on: boolean) {
      animate = on;
    },
  };
}

const PARTICLE = 0.05;

/** Dampf über der Tasse und Glühwürmchen: je eine Instanz-Zeichnung, keine neue Geometrie pro Frame. Ohne Bewegung bleibt die Szene still. */
export function createAmbient(engine: Engine, parent: Object3D) {
  const group = new Group();
  group.visible = false; // Ohne Bewegung bleibt die Szene still, ohne eingefrorene Partikel.
  const steam = new InstancedMesh(
    new BoxGeometry(PARTICLE, PARTICLE, PARTICLE),
    new MeshBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }),
    9,
  );
  steam.frustumCulled = false;
  const r = rng(11);
  const fireflies = Array.from({ length: 14 }, () => ({
    cx: BOUNDS.x0 + 0.4 + r() * (BOUNDS.x1 - BOUNDS.x0 - 0.8),
    cy: 0.5 + r() * 1.5,
    cz: BOUNDS.z0 + 0.4 + r() * (BOUNDS.z1 - BOUNDS.z0 - 0.8),
    ax: 0.2 + r() * 0.4,
    az: 0.2 + r() * 0.4,
    ay: 0.1 + r() * 0.2,
    sp: 0.3 + r() * 0.5,
    ph: r() * 6.28,
  }));
  const flies = new InstancedMesh(new BoxGeometry(0.045, 0.045, 0.045), new MeshBasicMaterial({ color: '#fff0a0', toneMapped: false }), fireflies.length);
  flies.frustumCulled = false;
  group.add(steam, flies);
  parent.add(group);

  const dummy = new Object3D();
  engine.onFrame((t) => {
    if (!group.visible) return;
    const n = steam.count;
    for (let i = 0; i < n; i++) {
      const p = (t * 0.35 + i / n) % 1;
      dummy.position.set(MUG_TOP[0] + 0.05 * Math.sin(p * 7 + i * 2), MUG_TOP[1] + 0.05 + p * 0.6, MUG_TOP[2] + 0.04 * Math.cos(p * 5 + i));
      dummy.scale.setScalar(Math.min(1, p * 5) * (1 - p) * 1.4);
      dummy.updateMatrix();
      steam.setMatrixAt(i, dummy.matrix);
    }
    steam.instanceMatrix.needsUpdate = true;
    fireflies.forEach((f, i) => {
      const a = t * f.sp + f.ph;
      dummy.position.set(f.cx + f.ax * Math.sin(a), f.cy + f.ay * Math.sin(a * 1.7), f.cz + f.az * Math.cos(a * 0.8));
      dummy.scale.setScalar(0.35 + 0.65 * Math.max(0, Math.sin(t * 1.6 + f.ph * 3)));
      dummy.updateMatrix();
      flies.setMatrixAt(i, dummy.matrix);
    });
    flies.instanceMatrix.needsUpdate = true;
  });
  return {
    setAnimate(on: boolean) {
      group.visible = on;
    },
  };
}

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
export function createGlass(parent: Object3D) {
  const { x0, x1, z0, z1, wallHeight: h } = BOUNDS;
  const glass = (opacity: number, side?: typeof DoubleSide) =>
    new MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, toneMapped: false, ...(side ? { side } : {}) });
  const line = (opacity: number) => new LineBasicMaterial({ transparent: true, opacity, depthWrite: false, toneMapped: false });

  // Wandflächen: x = x0 (links) und z = z0 (rechts)
  const left = new Mesh(new PlaneGeometry(z1 - z0, h), glass(0.07, DoubleSide));
  left.position.set(x0, h / 2, (z0 + z1) / 2);
  left.rotation.set(0, Math.PI / 2, 0);
  const right = new Mesh(new PlaneGeometry(x1 - x0, h), glass(0.07, DoubleSide));
  right.position.set((x0 + x1) / 2, h / 2, z0);

  const grid = new LineSegments(segmentGeometry(wallLines()), line(0.22));
  const rim = new LineSegments(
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
    line(0.9),
  );
  const floor = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
  parent.add(left, right, grid, rim, floor);

  const floorSegments = floorLines();
  let known: SceneColors | null = null;
  return {
    update(colors: SceneColors) {
      if (known === colors) return;
      known = colors;
      for (const material of [left.material, right.material, grid.material, rim.material]) material.color.set(colors.glass);
      const base = new Color(colors.floor);
      floor.geometry.dispose();
      floor.geometry = segmentGeometry(
        floorSegments.map((l) => [l.a, l.b] as const),
        floorSegments.flatMap((l) => [
          [base.r, base.g, base.b, l.fade * 0.55],
          [base.r, base.g, base.b, l.fade * 0.55],
        ]),
      );
    },
  };
}
