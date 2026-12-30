import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { Locale } from '../../data/nav';
import { PALETTES } from '../../data/palettes';
import { SPOOL_HIT } from '../../data/shelf';
import { SHELF_AT, SPOOL_SCREENS, WORLD, ZOOM_STYLE } from './layout';

interface ShelfProps {
    locale: Locale;
    layerRef: RefObject<HTMLDivElement | null>;
    paletteId: string;
    spoolActive: number;
    choosePalette: (id: string) => void;
    setSpoolHover: Dispatch<SetStateAction<number | null>>;
    /** Kleiner Bildschirm: das Regal ist erst nach einem Tipp (Zoom) bedienbar. */
    small: boolean;
    zoomOn: boolean;
    setZoomed: (zoomed: boolean) => void;
    reducedMotion: boolean;
}

/** Filament-Regal: echte Radiogruppe über den gezeichneten Spulen; sie trägt Tastatur, Screenreader und Klicks. */
export function Shelf({
    locale,
    layerRef,
    paletteId,
    spoolActive,
    choosePalette,
    setSpoolHover,
    small,
    zoomOn,
    setZoomed,
    reducedMotion,
}: ShelfProps) {
    const de = locale === 'de';
    const paletteLabel = de ? 'Farbpalette' : 'Colour palette';
    return (
        <>
            <div
                className='shelf-layer'
                ref={layerRef}
                data-zoomed={zoomOn || undefined}
                style={zoomOn ? ZOOM_STYLE : WORLD}
            >
                <div
                    className='shelf'
                    role='radiogroup'
                    aria-label={paletteLabel}
                    data-passive={(small && !zoomOn) || undefined}
                >
                    {PALETTES.map((p, i) => (
                        <label
                            key={p.id}
                            className='spool'
                            style={
                                {
                                    '--sx': SPOOL_SCREENS[i]![0],
                                    '--sy': SPOOL_SCREENS[i]![1],
                                    '--sw': SPOOL_HIT.width,
                                    '--sh': SPOOL_HIT.height,
                                } as React.CSSProperties
                            }
                            onPointerEnter={(event) => {
                                if (event.pointerType !== 'touch')
                                    setSpoolHover(i);
                            }}
                            onPointerLeave={() =>
                                setSpoolHover((h) => (h === i ? null : h))
                            }
                        >
                            <input
                                type='radio'
                                name='shelf-palette'
                                value={p.id}
                                checked={paletteId === p.id}
                                onChange={() => choosePalette(p.id)}
                                onFocus={(event) => {
                                    if (
                                        event.currentTarget.matches(
                                            ':focus-visible',
                                        )
                                    )
                                        setSpoolHover(i);
                                }}
                                onBlur={() =>
                                    setSpoolHover((h) => (h === i ? null : h))
                                }
                            />
                            <span className='visually-hidden'>
                                {p.name[locale]}
                            </span>
                        </label>
                    ))}
                </div>
                {small && !zoomOn && (
                    <button
                        type='button'
                        className='shelf-zoom'
                        aria-hidden='true'
                        tabIndex={-1}
                        style={
                            {
                                '--sx': SHELF_AT[0],
                                '--sy': SHELF_AT[1],
                            } as React.CSSProperties
                        }
                        onClick={() => {
                            layerRef.current?.scrollIntoView({
                                block: 'center',
                                behavior: reducedMotion ? 'auto' : 'smooth',
                            });
                            setZoomed(true);
                        }}
                    />
                )}
            </div>

            {zoomOn && (
                <div
                    className='shelf-bar'
                    role='group'
                    aria-label={paletteLabel}
                >
                    <span>
                        {paletteLabel}:{' '}
                        <strong>{PALETTES[spoolActive]!.name[locale]}</strong>
                    </span>
                    <button type='button' onClick={() => setZoomed(false)}>
                        {de ? 'Fertig' : 'Done'}
                    </button>
                </div>
            )}
        </>
    );
}
