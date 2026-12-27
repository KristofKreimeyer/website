import { Canvas, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo } from 'react';
import { BoxGeometry } from 'three';
import { hitbox, PARTS, SCENE_OFFSET, WORLD_WIDTH, type Box } from '../../data/diorama';
import { hrefFor, type Locale, type NavId } from '../../data/nav';
import type { SetActive } from './useActiveNav';
import { useSceneColors } from './useSceneColors';

interface SceneProps {
  activeId: NavId | null;
  lift: number;
  locale: Locale;
  onHover: SetActive;
  onReady: () => void;
  onContextLost: () => void;
}

/** Hält den sichtbaren Weltausschnitt bei jeder Canvas-Breite gleich. */
function FitCamera() {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    camera.zoom = width / WORLD_WIDTH;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, width, invalidate]);

  return null;
}

/** Ein Quader; mit Kantenfarbe zeichnet er seine Umrisse (nur klickbare Objekte). */
function Block({ box, color, edge }: { box: Box; color: string; edge: string | null }) {
  const geometry = useMemo(() => new BoxGeometry(...box.size), [box]);
  return (
    <group position={[...box.at]}>
      <mesh geometry={geometry}>
        <meshLambertMaterial color={color} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      {edge !== null && (
        <lineSegments>
          <edgesGeometry args={[geometry]} />
          <lineBasicMaterial color={edge} />
        </lineSegments>
      )}
    </group>
  );
}

function open(href: string, newTab: boolean) {
  if (newTab) window.open(href, '_blank', 'noopener');
  else window.location.assign(href);
}

export default function Scene({ activeId, lift, locale, onHover, onReady, onContextLost }: SceneProps) {
  const colors = useSceneColors();

  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [10, 10, 10], near: 0.1, far: 100 }}
      style={{ touchAction: 'pan-y' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true });
        onReady();
      }}
    >
      <FitCamera />
      <ambientLight intensity={1.8} />
      <directionalLight position={[3, 8, 5]} intensity={1.4} />
      <group position={[...SCENE_OFFSET]}>
        {PARTS.map((part, index) => {
          const { id } = part;
          const color = id === null ? colors.base : id === activeId ? colors.active : colors.object;
          const hit = id === null ? null : hitbox(part.boxes);
          return (
            <group key={index}>
              {/* Nur die sichtbaren Teile heben sich; die Trefferfläche bleibt stehen, sonst flackert Hover. */}
              <group position={[0, id !== null && id === activeId ? lift : 0, 0]}>
                {part.boxes.map((box, i) => (
                  <Block key={i} box={box} color={color} edge={id === null ? null : colors.edge} />
                ))}
              </group>
              {id !== null && hit !== null && (
                <mesh
                  position={[...hit.at]}
                  visible={false}
                  onPointerOver={(event) => {
                    event.stopPropagation();
                    if (event.pointerType === 'touch') return;
                    document.body.style.cursor = 'pointer';
                    onHover('hover', id);
                  }}
                  onPointerOut={() => {
                    document.body.style.cursor = '';
                    onHover('hover', null);
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (event.delta > 8) return; // Wischen ist kein Tap
                    open(hrefFor(id, locale), event.metaKey || event.ctrlKey);
                  }}
                >
                  <boxGeometry args={[...hit.size]} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </Canvas>
  );
}
