import { useCallback, useEffect, useRef, useState } from 'react';
import { homeFor, type Locale } from '../../data/nav';
import { SHARE_BOXES, SHARE_LIFT } from '../../data/diorama';
import { boxesHit, WORLD_VARS } from '../../data/projection';

/** Trefferfläche deckt Ruhe- und Hover-Lage ab, damit das Schild unter dem Zeiger nicht flackert. */
const HIT = boxesHit(
    [
        ...SHARE_BOXES,
        ...SHARE_BOXES.map((b) => ({
            ...b,
            at: [
                b.at[0] + SHARE_LIFT[0],
                b.at[1] + SHARE_LIFT[1],
                b.at[2] + SHARE_LIFT[2],
            ] as const,
        })),
    ],
    0.04,
);
const STYLE = {
    ...WORLD_VARS,
    '--sx': HIT.cx,
    '--sy': HIT.cy,
    '--sw': HIT.w,
    '--sh': HIT.h,
    '--sclip': HIT.clip,
} as React.CSSProperties;

const TEXT = {
    de: {
        label: 'Teilen',
        copied: 'Link kopiert',
        failed: 'Kopieren fehlgeschlagen. Bitte die Adresse aus der Browserleiste kopieren.',
    },
    en: {
        label: 'Share',
        copied: 'Link copied',
        failed: 'Copying failed. Please copy the address from the browser bar.',
    },
} as const satisfies Record<Locale, Record<string, string>>;

/** Adresse der Startseite in der aktuellen Sprache (kanonisch, ohne `?palette=…`). */
function shareUrl(locale: Locale): string {
    const canonical = document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
    )?.href;
    return canonical ?? new URL(homeFor(locale), window.location.origin).href;
}

/** Zwischenablage; ohne Clipboard-API (unsicherer Kontext, alter Browser) über ein verstecktes Textfeld. */
async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        /* weiter mit dem Ersatzweg */
    }
    const previous = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch {
        ok = false;
    }
    area.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    return ok;
}

interface ShareObjectProps {
    locale: Locale;
    /** Titel für das Teilen-Menü des Geräts. */
    title: string;
    hidden?: boolean;
    /** Zeiger oder Tastaturfokus liegt auf dem Zeichen: es tritt in der Szene aus der Wand. */
    onActive: (active: boolean) => void;
}

/**
 * Teilen-Zeichen in der Szene (Voxel, siehe `SHARE_BOXES`): echter Button (Tastatur, Screenreader) darüber.
 * Touch-Geräte öffnen das Teilen-Menü des Geräts, alle anderen kopieren den Link.
 * Die Rückmeldung steht sichtbar neben dem Schriftzug und zugleich in einer Live-Region.
 */
export function ShareObject({ locale, title, hidden, onActive }: ShareObjectProps) {
    const hover = useRef(false);
    const focus = useRef(false);
    const sync = useCallback(() => onActive(hover.current || focus.current), [onActive]);
    const t = TEXT[locale];
    const [status, setStatus] = useState('');
    const [toast, setToast] = useState({ text: '', ok: true });
    const [shown, setShown] = useState(false);
    const timers = useRef<number[]>([]);

    useEffect(
        () => () => {
            for (const id of timers.current) window.clearTimeout(id);
        },
        [],
    );

    const later = useCallback((fn: () => void, ms: number) => {
        timers.current.push(window.setTimeout(fn, ms));
    }, []);

    const report = useCallback(
        (text: string, ok: boolean) => {
            for (const id of timers.current) window.clearTimeout(id);
            timers.current = [];
            // Erst leeren, dann setzen: so liest der Screenreader dieselbe Meldung auch beim zweiten Mal vor.
            setStatus('');
            setToast({ text, ok });
            setShown(true);
            later(() => setStatus(text), 60);
            later(() => setShown(false), ok ? 2600 : 6000);
            later(() => setStatus(''), 6000);
        },
        [later],
    );

    const activate = useCallback(async () => {
        const url = shareUrl(locale);
        const touch = window.matchMedia('(pointer: coarse)').matches;
        if (
            touch &&
            typeof navigator.share === 'function' &&
            (typeof navigator.canShare !== 'function' ||
                navigator.canShare({ url }))
        ) {
            try {
                await navigator.share({ title, url });
                return;
            } catch (error) {
                // Abbruch im Teilen-Menü ist keine Störung.
                if (error instanceof DOMException && error.name === 'AbortError')
                    return;
            }
        }
        const ok = await copyText(url);
        report(ok ? t.copied : t.failed, ok);
    }, [locale, title, report, t]);

    return (
        <div
            className='share-layer'
            style={STYLE}
            data-hidden={hidden || undefined}
        >
            <div className='share'>
                {/* Unsichtbarer Button über dem Voxel-Schild in der Szene (wie die Objekt-Links); Name nur per aria-label. */}
                <button
                    type='button'
                    className='share-btn'
                    aria-label={t.label}
                    onClick={() => void activate()}
                    onPointerEnter={(event) => {
                        if (event.pointerType === 'touch') return;
                        hover.current = true;
                        sync();
                    }}
                    onPointerLeave={() => {
                        hover.current = false;
                        sync();
                    }}
                    onFocus={(event) => {
                        focus.current = event.currentTarget.matches(
                            ':focus-visible',
                        );
                        sync();
                    }}
                    onBlur={() => {
                        focus.current = false;
                        sync();
                    }}
                />
                {/* Rahmen in Form des Zeichens bei Tastaturfokus (wie bei den Objekten); bei Hover tritt das Zeichen in der Szene aus der Wand. */}
                <svg
                    className='obj-ring share-ring'
                    viewBox='0 0 100 100'
                    preserveAspectRatio='none'
                    aria-hidden='true'
                    focusable='false'
                >
                    <polygon className='obj-ring-under' points={HIT.points} />
                    <polygon className='obj-ring-line' points={HIT.points} />
                </svg>
                <span
                    className='share-toast'
                    aria-hidden='true'
                    data-show={shown || undefined}
                    data-ok={toast.ok ? undefined : 'false'}
                >
                    {toast.text}
                </span>
                <p className='visually-hidden' role='status'>
                    {status}
                </p>
            </div>
        </div>
    );
}
