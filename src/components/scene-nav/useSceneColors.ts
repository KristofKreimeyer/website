import { useEffect, useState } from 'react';
import type { Tone } from '../../data/diorama';

const TONES: readonly Tone[] = [
  'dirt',
  'grass',
  'wood',
  'metal',
  'screen',
  'book',
  'cream',
  'chair',
  'cabinet',
  'accent',
  'lamp',
  'leaf',
  'leafDark',
  'screenLine',
  'fur',
  'furLight',
  'ink',
  'plant',
  'white',
  'inkLight',
  'keys',
  'checker',
  'plank',
  'plankLight',
  'plankDark',
  'plankMid',
  'rug',
  'rugLight',
  'furDark',
  'rugAccent',
  'pot',
  'frame',
  'art',
  'shelf',
  'leafLight',
];

function read() {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    tone: Object.fromEntries(TONES.map((t) => [t, token(`--scene-${t}`)])) as Record<Tone, string>,
    active: token('--scene-active'),
    edge: token('--scene-edge'),
    glass: token('--scene-glass'),
    sky: token('--scene-sky'),
    moon: token('--scene-moon'),
    light: Number.parseFloat(token('--scene-light')) || 1,
    floor: token('--scene-floor-grid'),
    tufts: [0, 1, 2].map((i) => token(`--scene-tuft-${i}`)),
    flowers: [0, 1, 2, 3].map((i) => token(`--scene-flower-${i}`)),
  };
}

export type SceneColors = ReturnType<typeof read>;

/** Szenenfarben aus den Palette-Tokens; wechselt live beim Umschalten der Palette. */
export function useSceneColors(): SceneColors {
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const update = () => setColors(read());
    update(); // Palette kann nach dem Rendern auf dem Server gewechselt haben
    window.addEventListener('palettechange', update);
    return () => window.removeEventListener('palettechange', update);
  }, []);
  return colors;
}
