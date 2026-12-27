import { useEffect, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

/** `saveData` kennen nur Chromium-Browser; anderswo gilt nur das verzögerte Laden. */
function prefersSaveData(): boolean {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

/** Ruft `run` nach dem Laden der Seite in einer Leerlaufphase auf. */
function whenIdle(run: () => void): () => void {
  let cancel = () => {};
  const schedule = () => {
    if ('requestIdleCallback' in window) {
      const handle = window.requestIdleCallback(run, { timeout: 3000 });
      cancel = () => window.cancelIdleCallback(handle);
    } else {
      const handle = setTimeout(run, 200); // Safari
      cancel = () => clearTimeout(handle);
    }
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    window.removeEventListener('load', schedule);
    cancel();
  };
}

export function useCanRender3d(): boolean {
  const forcedColors = useMediaQuery('(forced-colors: active)');
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    if (prefersSaveData()) return;
    return whenIdle(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      setWebgl(gl !== null);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    });
  }, []);

  return webgl && !forcedColors;
}
