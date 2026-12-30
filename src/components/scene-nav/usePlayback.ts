import { useSyncExternalStore } from 'react';
import { readStorage } from '../../lib/storage';
import { prefersSaveData } from './useCanRender3d';

const never = () => () => {};
const onVisibility = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
};

/**
 * Zustände, die das Dauerzeichnen der Szene begrenzen: save-data, verdeckter Tab und die gemerkte Pause (WCAG 2.2.2).
 * Auf dem Server und beim Hydrieren gelten die Standardwerte (sichtbar, nicht gespart, nicht pausiert).
 */
export function usePlayback() {
  const tabVisible = useSyncExternalStore(
    onVisibility,
    () => !document.hidden,
    () => true,
  );
  const saveData = useSyncExternalStore(never, prefersSaveData, () => false);
  const paused = useSyncExternalStore(
    never,
    () => readStorage('motion') === 'paused',
    () => false,
  ); // gesperrter Speicher: ohne Merken weiter
  return { tabVisible, saveData, paused };
}
