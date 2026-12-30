import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PALETTE } from '../../data/palettes';

/** Gewählte Palette (Quelle ist `data-palette` am Wurzelelement, siehe Base.astro) und das Wählen einer Palette. */
export function usePalette() {
    const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE);

    useEffect(() => {
        const sync = () =>
            setPaletteId(
                document.documentElement.dataset.palette ?? DEFAULT_PALETTE,
            );
        sync();
        window.addEventListener('palettechange', sync);
        return () => window.removeEventListener('palettechange', sync);
    }, []);

    const choosePalette = useCallback((id: string) => {
        document.documentElement.dataset.palette = id;
        try {
            localStorage.setItem('palette', id);
        } catch {
            /* Speicher gesperrt: Wahl gilt nur für diesen Besuch */
        }
        window.dispatchEvent(
            new CustomEvent('palettechange', { detail: { announce: true } }),
        );
    }, []);

    return { paletteId, choosePalette };
}
