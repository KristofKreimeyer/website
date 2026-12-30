import { useEffect, useRef } from 'react';
import type { NavId } from '../../data/nav';
import { useSceneColors } from './useSceneColors';
import { createSceneModel, type SceneModel, type SceneState } from './scene/model';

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

/** Die 3D-Szene: ein Container, in den three.js direkt zeichnet (Aufbau und Bewegung in `scene/`). */
export default function Scene({ activeId, lift, shareActive, spoolActive, spoolHover, pulse, onPulseDone, animate, onReady, onContextLost }: SceneProps) {
  const colors = useSceneColors();
  const hostRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<SceneModel | null>(null);
  const stateRef = useRef<SceneState | null>(null);
  const hooksRef = useRef({ onReady, onContextLost, onPulseDone });

  useEffect(() => {
    hooksRef.current = { onReady, onContextLost, onPulseDone };
    stateRef.current = { colors, activeId, lift, shareActive, spoolActive, spoolHover, pulse, animate };
    if (stateRef.current) modelRef.current?.update(stateRef.current);
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const model = createSceneModel(host, {
      onReady: () => hooksRef.current.onReady(),
      onContextLost: () => hooksRef.current.onContextLost(),
      onPulseDone: () => hooksRef.current.onPulseDone(),
    });
    modelRef.current = model;
    if (stateRef.current) model.update(stateRef.current);
    return () => {
      modelRef.current = null;
      model.dispose();
    };
  }, []);

  return <div ref={hostRef} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', touchAction: 'pan-y' }} />;
}
