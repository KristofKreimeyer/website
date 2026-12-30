import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Object3D } from 'three';
import { SPOOLS, type Spool as SpoolData } from '../../../data/shelf';
import type { SceneColors } from '../useSceneColors';
import { Lift } from './motion';
import { Block } from './Voxels';

/** Höhe, um die die gewählte Spule angehoben sitzt (auch bei reduzierter Bewegung, dann ohne Übergang). */
const SPOOL_LIFT = 0.1;

/** Eine Filament-Spule. Gewählt: angehoben und heller Rand; Hover/Fokus: nur Rand. */
export function Spool({
  spool,
  index,
  colors,
  active,
  hover,
  animate,
  pulse,
  onPulseDone,
}: {
  spool: SpoolData;
  index: number;
  colors: SceneColors;
  active: boolean;
  hover: boolean;
  animate: boolean;
  pulse: boolean;
  onPulseDone: () => void;
}) {
  const pulseRef = useRef<Object3D>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const g = pulseRef.current;
    if (!g) return;
    if (!pulse) {
      g.position.y = 0;
      start.current = null;
      return;
    }
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current - index * 0.09;
    g.position.y = t > 0 && t < 0.5 ? SPOOL_LIFT * Math.sin((Math.PI * t) / 0.5) : 0;
    if (index === SPOOLS.length - 1 && t >= 0.5) onPulseDone();
  });
  const edge = active || hover ? colors.active : null;
  return (
    <Lift offset={[0, SPOOL_LIFT, 0]} active={active} smooth={animate}>
      <group ref={pulseRef}>
        {spool.boxes.map(({ box, role }, i) => (
          <Block
            key={i}
            box={box}
            color={role === 'filament' ? spool.color : role === 'hole' ? colors.tone.ink : colors.tone.inkLight}
            glow={0}
            edge={role === 'hole' ? null : edge}
          />
        ))}
      </group>
    </Lift>
  );
}
