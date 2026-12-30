import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Object3D } from 'three';
import type { Anim, Vec3 } from '../../../data/diorama';

/** Dauer von Hover-Übergängen in Sekunden. */
const FADE = 0.3;
const ease = (p: number) => p * p * (3 - 2 * p);

/** Fortschritt 0..1 zum Ziel; läuft zeitbasiert (auch rückwärts mitten im Übergang) und hält das Rendern an, bis er ankommt. */
export function useFade(target: boolean, smooth: boolean, onStep: (eased: number) => void) {
  const invalidate = useThree((state) => state.invalidate);
  const p = useRef(target ? 1 : 0);
  const goal = target ? 1 : 0;
  useEffect(() => {
    if (!smooth) {
      p.current = goal;
      onStep(ease(goal));
    }
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, smooth]);
  useFrame((_, dt) => {
    if (p.current === goal) return;
    const d = Math.min(dt, 0.05) / FADE;
    p.current = goal > p.current ? Math.min(goal, p.current + d) : Math.max(goal, p.current - d);
    onStep(ease(p.current));
    if (p.current !== goal) invalidate();
  });
  return ease(p.current);
}

/** Hebt ein Objekt sanft an und senkt es wieder. */
export function Lift({ offset, active, smooth, children }: { offset: Vec3; active: boolean; smooth: boolean; children: ReactNode }) {
  const ref = useRef<Object3D>(null);
  useFade(active, smooth, (e) => {
    ref.current?.position.set(offset[0] * e, offset[1] * e, offset[2] * e);
  });
  return (
    <group ref={ref} position={active ? [...offset] : [0, 0, 0]}>
      {children}
    </group>
  );
}

/** Bewegt ein Teil um einen Drehpunkt: Atmen (Skalierung in y), Schwanzwippen und Wiegen. */
export function Animated({ anim, animate, children }: { anim: Anim | undefined; animate: boolean; children: ReactNode }) {
  const ref = useRef<Object3D>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !anim) return;
    const t = clock.elapsedTime;
    g.scale.set(1, 1, 1);
    g.rotation.set(0, 0, 0);
    g.position.set(...anim.pivot);
    if (!animate) return;
    if (anim.kind === 'breathe') g.scale.y = 1 + 0.025 * Math.sin(t * 2.2);
    if (anim.kind === 'swivel') g.rotation.y = 0.18 * Math.sin(t * 0.7);
    if (anim.kind === 'head') g.position.x += 0.26 * Math.sin(t * 1.3);
    if (anim.kind === 'paper') g.position.z += 0.05 + 0.05 * Math.sin(t * 1.8);
    if (anim.kind === 'wag') g.rotation.y = 0.6 * Math.sin(t * 8);
    if (anim.kind === 'tail') g.rotation.y = 0.45 * Math.sin(t * 3.1);
    if (anim.kind === 'sway') {
      g.rotation.z = 0.05 * Math.sin(t * 1.4);
      g.rotation.x = 0.03 * Math.sin(t * 1.1 + 1);
    }
  });
  if (!anim) return <>{children}</>;
  return (
    <group ref={ref} position={[...anim.pivot]}>
      <group position={[-anim.pivot[0], -anim.pivot[1], -anim.pivot[2]]}>{children}</group>
    </group>
  );
}
