import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../../data/diorama';

/** Hält den sichtbaren Weltausschnitt bei jeder Canvas-Größe gleich (wie `--u` im CSS). */
export function FitCamera() {
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    camera.zoom = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, width, height, invalidate]);

  return null;
}

/** Meldet `onReady` erst, nachdem der erste Frame gezeichnet wurde (nicht schon bei `onCreated`), damit der Poster nie vor dem Bild verschwindet. */
export function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

/** Zeichnet etwa 30-mal pro Sekunde, solange die Animation an ist (sonst nur bei Änderungen). */
export function Ticker({ animate }: { animate: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(invalidate, 1000 / 30);
    return () => window.clearInterval(id);
  }, [animate, invalidate]);
  return null;
}
