import { useEffect, useState } from 'react';
import { readStorage } from '../../lib/storage';
import { prefersSaveData } from './useCanRender3d';

/** Zustände, die das Dauerzeichnen der Szene begrenzen: save-data, verdeckter Tab und die gemerkte Pause (WCAG 2.2.2). */
export function usePlayback() {
  const [tabVisible, setTabVisible] = useState(true);
  const [saveData, setSaveData] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setSaveData(prefersSaveData());
    setPaused(readStorage('motion') === 'paused'); // gesperrter Speicher: ohne Merken weiter
    const sync = () => setTabVisible(!document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  return { tabVisible, saveData, paused };
}
