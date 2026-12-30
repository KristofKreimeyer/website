import { useEffect, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

/** `saveData` kennen nur Chromium-Browser; anderswo gilt nur das verzögerte Laden. */
export function prefersSaveData(): boolean {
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

/** Schmale oder Touch-Geräte: Poster sofort zeigen, die 3D-Szene erst später laden (siehe Base.astro, dort derselbe Wert). */
export const DEFER_QUERY = '(max-width: 51.99rem), (pointer: coarse)';
/** Späteste Wartezeit nach dem Laden, bis die Szene ohne Interaktion nachgeladen wird. */
const DEFER_IDLE_MS = 6000;

/** Gibt `release` frei: bei erster Eingabe oder spät im Leerlauf, je nachdem, was zuerst kommt. */
function onFirstInteractionOrLate(release: () => void): () => void {
  const events = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const;
  let timer = 0;
  const done = () => {
    cleanup();
    release();
  };
  const cleanup = () => {
    events.forEach((e) => window.removeEventListener(e, done));
    window.clearTimeout(timer);
    window.removeEventListener('load', arm);
  };
  const arm = () => {
    timer = window.setTimeout(done, DEFER_IDLE_MS);
  };
  events.forEach((e) => window.addEventListener(e, done, { once: true, passive: true }));
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm, { once: true });
  return cleanup;
}

/** `pending`: noch unbekannt (der Poster bleibt unsichtbar, damit nichts aufblitzt); `no`: Poster als Ersatz zeigen. */
/** `deferred`: Poster steht schon, die Szene wartet noch auf Eingabe oder Leerlauf (Mobilgeräte). */
export type Render3d = 'pending' | 'yes' | 'no' | 'deferred';

export function useCanRender3d(): Render3d {
  const forcedColors = useMediaQuery('(forced-colors: active)');
  const [state, setState] = useState<Render3d>('pending');

  useEffect(() => {
    if (prefersSaveData() || window.matchMedia('(prefers-reduced-data: reduce)').matches) {
      setState('no');
      return;
    }
    const probe = () =>
      whenIdle(() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        setState(gl !== null ? 'yes' : 'no');
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      });
    if (!window.matchMedia(DEFER_QUERY).matches) return probe();
    setState('deferred');
    let stop = () => {};
    const cancelWait = onFirstInteractionOrLate(() => {
      stop = probe();
    });
    return () => {
      cancelWait();
      stop();
    };
  }, []);

  return forcedColors ? 'no' : state;
}
