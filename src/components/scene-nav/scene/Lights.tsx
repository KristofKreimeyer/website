import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { InstancedMesh, Object3D, PointLight } from 'three';
import { BOUNDS, LAMP_LIGHT, MUG_TOP, RUG_CENTER, rng } from '../../../data/diorama';

/** Flackerndes Licht der Schreibtischlampe. */
export function LampLight({ animate }: { animate: boolean }) {
  const ref = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.intensity = animate ? 13 * (1 + 0.05 * Math.sin(t * 7) + 0.04 * Math.sin(t * 13.7 + 1) + 0.03 * Math.sin(t * 29)) : 13;
  });
  return (
    <>
      <pointLight ref={ref} position={[...LAMP_LIGHT]} color="#ffb45a" intensity={13} distance={7} decay={2} />
      {/* weicher warmer Schein auf Boden und Teppich */}
      <pointLight position={[RUG_CENTER[0], 0.9, RUG_CENTER[2]]} color="#ff9a4a" intensity={4} distance={5} decay={2} />
    </>
  );
}

const PARTICLE = 0.05;

/** Dampf über der Tasse und Glühwürmchen: je eine Instanz-Zeichnung, keine neue Geometrie pro Frame. */
export function Ambient({ animate }: { animate: boolean }) {
  const steam = useRef<InstancedMesh>(null);
  const flies = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const fireflies = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 14 }, () => ({
      cx: BOUNDS.x0 + 0.4 + r() * (BOUNDS.x1 - BOUNDS.x0 - 0.8),
      cy: 0.5 + r() * 1.5,
      cz: BOUNDS.z0 + 0.4 + r() * (BOUNDS.z1 - BOUNDS.z0 - 0.8),
      ax: 0.2 + r() * 0.4,
      az: 0.2 + r() * 0.4,
      ay: 0.1 + r() * 0.2,
      sp: 0.3 + r() * 0.5,
      ph: r() * 6.28,
    }));
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (steam.current) {
      const n = steam.current.count;
      for (let i = 0; i < n; i++) {
        const p = (t * 0.35 + i / n) % 1;
        dummy.position.set(MUG_TOP[0] + 0.05 * Math.sin(p * 7 + i * 2), MUG_TOP[1] + 0.05 + p * 0.6, MUG_TOP[2] + 0.04 * Math.cos(p * 5 + i));
        dummy.scale.setScalar(Math.min(1, p * 5) * (1 - p) * 1.4);
        dummy.updateMatrix();
        steam.current.setMatrixAt(i, dummy.matrix);
      }
      steam.current.instanceMatrix.needsUpdate = true;
    }
    if (flies.current) {
      fireflies.forEach((f, i) => {
        const a = t * f.sp + f.ph;
        dummy.position.set(f.cx + f.ax * Math.sin(a), f.cy + f.ay * Math.sin(a * 1.7), f.cz + f.az * Math.cos(a * 0.8));
        dummy.scale.setScalar(0.35 + 0.65 * Math.max(0, Math.sin(t * 1.6 + f.ph * 3)));
        dummy.updateMatrix();
        flies.current?.setMatrixAt(i, dummy.matrix);
      });
      flies.current.instanceMatrix.needsUpdate = true;
    }
  });

  if (!animate) return null; // Ohne Bewegung bleibt die Szene still, ohne eingefrorene Partikel.
  return (
    <>
      <instancedMesh ref={steam} args={[undefined, undefined, 9]} frustumCulled={false}>
        <boxGeometry args={[PARTICLE, PARTICLE, PARTICLE]} />
        <meshBasicMaterial color="#e8f0ff" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={flies} args={[undefined, undefined, fireflies.length]} frustumCulled={false}>
        <boxGeometry args={[0.045, 0.045, 0.045]} />
        <meshBasicMaterial color="#fff0a0" toneMapped={false} />
      </instancedMesh>
    </>
  );
}
