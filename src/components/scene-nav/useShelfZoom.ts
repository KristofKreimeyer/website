import { useEffect, useRef, useState } from 'react';
import type { NavId } from '../../data/nav';
import { useMediaQuery } from './useMediaQuery';

/** Zoom auf das Regal (nur kleine Bildschirme): Fokus auf die gewählte Spule, Esc beendet, ein geöffnetes Overlay auch. */
export function useShelfZoom(openId: NavId | null) {
    const [zoomed, setZoomed] = useState(false);
    const small = useMediaQuery('(max-width: 51.99rem)');
    const layerRef = useRef<HTMLDivElement>(null);
    const zoomOn = zoomed && small;

    useEffect(() => {
        if (!zoomOn) return;
        layerRef.current
            ?.querySelector<HTMLInputElement>('input:checked')
            ?.focus({ preventScroll: true });
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setZoomed(false);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [zoomOn]);
    useEffect(() => {
        if (zoomed && openId) setZoomed(false);
    }, [zoomed, openId]);

    return { layerRef, small, zoomed, setZoomed, zoomOn };
}
