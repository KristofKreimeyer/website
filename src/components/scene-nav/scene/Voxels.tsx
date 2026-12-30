import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { BoxGeometry, Color, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import type { Box, Tone } from '../../../data/diorama';
import { cellOf, screenPixelOn, VOXEL, type Voxel } from '../../../data/voxelize';
import type { SceneColors } from '../useSceneColors';
import { useFade } from './motion';

/** Leuchtende Flächen: Bildschirme und Lampe. */
const GLOW: Partial<Record<Tone, number>> = { screen: 0.45, screenLine: 0.9, lamp: 1.6 };

/** Ein Quader; mit Kantenfarbe zeichnet er seine Umrisse (nur klickbare Objekte). */
export function Block({ box, color, glow, edge }: { box: Box; color: string; glow: number; edge: string | null }) {
  const geometry = useMemo(() => new BoxGeometry(...box.size), [box]);
  return (
    <group position={[...box.at]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshLambertMaterial
          color={color}
          emissive={glow > 0 ? color : '#000000'}
          emissiveIntensity={glow}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
      {edge !== null && (
        <lineSegments>
          <edgesGeometry args={[geometry]} />
          <lineBasicMaterial color={edge} transparent opacity={0.5} />
        </lineSegments>
      )}
    </group>
  );
}

/** Ein Objekt aus Voxeln: je Leuchtart eine Instanz-Zeichnung. Hover färbt und hebt das ganze Objekt. */
export function VoxelPart({
  voxels,
  colors,
  active,
  animate,
  smooth,
}: {
  voxels: readonly Voxel[];
  colors: SceneColors;
  active: boolean;
  animate: boolean;
  smooth: boolean;
}) {
  const groups = useMemo(() => {
    const map = new Map<string, Voxel[]>();
    for (const v of voxels) {
      const k = v.pix ? 'pix' : GLOW[v.tone] ? v.tone : 'plain';
      map.set(k, [...(map.get(k) ?? []), v]);
    }
    return [...map];
  }, [voxels]);
  return (
    <>
      {groups.map(([k, list]) => (
        <VoxelMesh
          key={k}
          list={list}
          colors={colors}
          active={active}
          smooth={smooth}
          animate={animate && k === 'pix'}
          glow={k === 'plain' ? null : k === 'pix' ? 'screen' : (k as Tone)}
          pix={k === 'pix'}
        />
      ))}
    </>
  );
}

function VoxelMesh({
  list,
  colors,
  active,
  glow,
  pix,
  animate,
  smooth,
}: {
  list: readonly Voxel[];
  colors: SceneColors;
  active: boolean;
  glow: Tone | null;
  pix: boolean;
  animate: boolean;
  smooth: boolean;
}) {
  const ref = useRef<InstancedMesh>(null);
  const mat = useRef<MeshLambertMaterial>(null);
  const mix = useRef(active ? 1 : 0);
  const invalidate = useThree((state) => state.invalidate);
  const step = useRef(0);

  /** Farbe eines Voxels; Bildschirm-Pixel zeigen Textzeilen, die mit `step` nach unten laufen. */
  const paint = useMemo(() => {
    const base = new Color();
    const hi = new Color();
    return (mesh: InstancedMesh) => {
      const m = mix.current;
      list.forEach((v, i) => {
        const tone: Tone = pix ? (screenPixelOn(cellOf(v.x), cellOf(v.y), step.current) ? 'screenLine' : 'screen') : v.tone;
        base.set(colors.tone[tone]).multiplyScalar(v.shade);
        if (m > 0) {
          hi.set(colors.active).multiplyScalar(0.9 + (v.shade - 1) * 0.5);
          base.lerp(hi, m);
        }
        mesh.setColorAt(i, base);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
  }, [list, colors, pix]);

  const emissiveColor = useMemo(() => new Color(), []);
  const applyEmissive = useMemo(() => {
    const plain = new Color('#000000');
    const hi = new Color();
    return (m: number) => {
      const material = mat.current;
      if (!material) return;
      const own = glow === null ? 0 : (GLOW[glow] ?? 0);
      const ownColor = glow === null ? plain : emissiveColor.set(colors.tone[glow]);
      hi.set(colors.active);
      const activeI = glow === null ? 0.12 : 0.25;
      material.emissive.copy(ownColor).lerp(hi, m);
      material.emissiveIntensity = own + (activeI - own) * m;
    };
  }, [colors, glow, emissiveColor]);

  useFade(active, smooth, (e) => {
    mix.current = e;
    if (ref.current) paint(ref.current);
    applyEmissive(e);
  });

  // Lauftext: nur wenn Animation an ist, etwa dreimal pro Sekunde.
  useFrame(({ clock }) => {
    if (!animate || !ref.current) return;
    const next = Math.floor(clock.elapsedTime * 3);
    if (next === step.current) return;
    step.current = next;
    paint(ref.current);
  });
  useEffect(() => {
    if (!animate) step.current = 0;
  }, [animate]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new Object3D();
    list.forEach((v, i) => {
      dummy.position.set(v.x, v.y, v.z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [list, invalidate]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    paint(mesh);
    applyEmissive(mix.current);
    invalidate();
  }, [paint, applyEmissive, animate, invalidate]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, list.length]} castShadow receiveShadow frustumCulled={false}>
      <boxGeometry args={[VOXEL, VOXEL, VOXEL]} />
      <meshLambertMaterial ref={mat} />
    </instancedMesh>
  );
}
