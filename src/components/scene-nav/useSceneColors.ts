import { useEffect, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

function read() {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    base: token('--scene-static'),
    object: token('--scene-object'),
    active: token('--scene-object-active'),
    edge: token('--scene-edge'),
  };
}

export function useSceneColors() {
  const dark = useMediaQuery('(prefers-color-scheme: dark)');
  const [colors, setColors] = useState(read);
  useEffect(() => setColors(read()), [dark]);
  return colors;
}
