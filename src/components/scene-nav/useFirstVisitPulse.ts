import { useCallback, useEffect, useRef, useState } from 'react';

/** Beim ersten Besuch pulsen die Spulen einmal, aber nur, wenn Bewegung erlaubt ist. */
export function useFirstVisitPulse(ready: boolean, animate: boolean) {
    const [pulse, setPulse] = useState(false);
    const pulsed = useRef(false);
    useEffect(() => {
        if (pulsed.current || !ready || !animate) return;
        pulsed.current = true;
        try {
            if (localStorage.getItem('shelf-seen')) return;
            localStorage.setItem('shelf-seen', '1');
        } catch {
            return;
        }
        setPulse(true);
    }, [ready, animate]);
    const onPulseDone = useCallback(() => setPulse(false), []);
    return { pulse, onPulseDone };
}
