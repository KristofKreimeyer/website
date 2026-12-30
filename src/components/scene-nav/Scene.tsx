import { Canvas } from '@react-three/fiber';
import { useMemo } from 'react';
import { PCFSoftShadowMap } from 'three';
import { PARTS, SCENE_OFFSET } from '../../data/diorama';
import { voxelize } from '../../data/voxelize';
import type { NavId } from '../../data/nav';
import { SPOOLS } from '../../data/shelf';
import { useSceneColors } from './useSceneColors';
import { FirstFrame, FitCamera, Ticker } from './scene/canvas';
import { Glass } from './scene/Glass';
import { Ambient, LampLight } from './scene/Lights';
import { Animated, Lift } from './scene/motion';
import { Spool } from './scene/Spool';
import { Block, VoxelPart } from './scene/Voxels';

interface SceneProps {
  activeId: NavId | null;
  lift: number;
  /** Teilen-Zeichen unter Zeiger oder Fokus. */
  shareActive: boolean;
  /** Index der gewählten Palette im Filament-Regal und der Spule unter Zeiger oder Fokus. */
  spoolActive: number;
  spoolHover: number | null;
  /** Einmaliges Pulsieren der Spulen beim ersten Besuch. */
  pulse: boolean;
  onPulseDone: () => void;
  /** Dauerhaft zeichnen (30 fps). Aus bei reduzierter Bewegung, save-data, verdecktem Tab und offenem Overlay. */
  animate: boolean;
  onReady: () => void;
  onContextLost: () => void;
}

export default function Scene({ activeId, lift, shareActive, spoolActive, spoolHover, pulse, onPulseDone, animate, onReady, onContextLost }: SceneProps) {
  const colors = useSceneColors();
  const voxels = useMemo(() => PARTS.map((p, i) => (p.smooth ? [] : voxelize(p.boxes, p.tone, i + 1))), []);

  return (
    <Canvas
      orthographic
      shadows={{ type: PCFSoftShadowMap }}
      frameloop="demand"
      dpr={[1, 2]}
      resize={{ offsetSize: true }}
      camera={{ position: [10, 10, 10], near: 0.1, far: 100 }}
      style={{ touchAction: 'pan-y' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.25;
        gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true });
      }}
    >
      <FitCamera />
      <FirstFrame onReady={onReady} />
      <Ticker animate={animate} />
      <hemisphereLight args={[colors.sky, '#2b2418', 0.55 * colors.light]} />
      <directionalLight
        position={[-4, 9, 6]}
        intensity={1.15 * colors.light}
        color={colors.moon}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
      <group position={[...SCENE_OFFSET]}>
        <LampLight animate={animate} />
        <Ambient animate={animate} />
        <Glass colors={colors} />
        {SPOOLS.map((spool, i) => (
          <Spool
            key={spool.id}
            spool={spool}
            index={i}
            colors={colors}
            active={i === spoolActive}
            hover={i === spoolHover}
            animate={animate}
            pulse={pulse && animate}
            onPulseDone={onPulseDone}
          />
        ))}
        {PARTS.map((part, index) => {
          const { id } = part;
          const isActive = (id !== null && id === activeId) || (part.hover === 'share' && shareActive);
          return (
            <group key={index}>
              {/* Klick und Hover liegen als echte Links im DOM über der Szene (SceneNav), nicht hier. */}
              <Lift offset={part.liftBy ?? [0, lift, 0]} active={isActive} smooth={animate}>
                <Animated anim={part.anim} animate={animate}>
                  {part.smooth ? (
                    part.boxes.map((box, i) => <Block key={i} box={box} color={colors.tone[box.tone ?? part.tone]} glow={0} edge={null} />)
                  ) : (
                    <VoxelPart voxels={voxels[index] ?? []} colors={colors} active={isActive} animate={animate} smooth={animate} />
                  )}
                </Animated>
              </Lift>
            </group>
          );
        })}
      </group>
    </Canvas>
  );
}
