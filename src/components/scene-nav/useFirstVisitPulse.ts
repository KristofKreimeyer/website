import { readStorage, writeStorage } from '../../lib/storage';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Beim ersten Besuch pulsen die Spulen einmal, aber nur, wenn Bewegung erlaubt ist. */
export function useFirstVisitPulse(ready: boolean, animate: boolean) {
  const [pulse, setPulse] = useState(false);
  const pulsed = useRef(false);
  useEffect(() => {
    if (pulsed.current || !ready || !animate) return;
    pulsed.current = true;
    if (readStorage('shelf-seen')) return;
    if (!writeStorage('shelf-seen', '1')) return; // gesperrter Speicher: lieber kein Puls als bei jedem Besuch
    setPulse(true);
  }, [ready, animate]);
  const onPulseDone = useCallback(() => setPulse(false), []);
  return { pulse, onPulseDone };
}
