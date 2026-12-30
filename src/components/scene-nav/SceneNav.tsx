import {
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { ACTIVE_LIFT } from '../../data/diorama';
import {
    homeFor,
    hrefFor,
    NAV_ITEMS,
    type Locale,
    type NavId,
} from '../../data/nav';
import { DEFAULT_PALETTE, PALETTES } from '../../data/palettes';
import {
    leftWall,
    objectHit,
    rightWall,
    shelfScreenCenter,
    spoolScreens,
    WORLD_VARS,
    wallStyle,
} from '../../data/projection';
import { SPOOL_HIT } from '../../data/shelf';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../data/diorama';
import { ShareObject } from './ShareObject';
import { PageOverlay, type OverlayPage } from './PageOverlay';
import { Poster } from './Poster';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { useActiveNav } from './useActiveNav';
import { prefersSaveData, useCanRender3d } from './useCanRender3d';
import { useMediaQuery } from './useMediaQuery';

const Scene = lazy(() => import('./Scene'));
const LEFT = wallStyle(leftWall()) as React.CSSProperties;
const RIGHT = wallStyle(rightWall()) as React.CSSProperties;
const SPOOL_SCREENS = spoolScreens();
const SHELF_AT = shelfScreenCenter();
/** Auf kleinen Bildschirmen zoomt ein Tipp auf das Regal so weit heran, dass die Spulen Fingergröße haben. */
const ZOOM = 2.4;
const SHELF_X = 50 + (100 * SHELF_AT[0]) / WORLD_WIDTH;
const SHELF_Y = 50 + (100 * SHELF_AT[1]) / WORLD_HEIGHT;
const WORLD = WORLD_VARS as React.CSSProperties;
const ZOOM_STYLE: React.CSSProperties = {
    ...WORLD,
    transformOrigin: `${SHELF_X}% ${SHELF_Y}%`,
    transform: `translate(${50 - SHELF_X}%, ${50 - SHELF_Y}%) scale(${ZOOM})`,
};

/** Klickflächen der fünf Objekte; Reihenfolge wie in der Navigation (= Tab-Reihenfolge). */
const OBJECTS = NAV_ITEMS.map(({ id }) =>
    objectHit(id, id === 'contact' ? 0.02 : id === 'writing' ? 0.03 : 0.12),
);
/** Überlappungen: das kleinere, weiter vorn stehende Objekt liegt oben (Mikrofon vor Monitor, Stuhl vor Schreibtisch). */
const OBJECT_Z: Record<NavId, number> = {
    about: 3,
    projects: 1,
    writing: 4,
    lab: 2,
    contact: 5,
};

interface SceneNavProps {
    locale: Locale;
    title: string;
    tagline: string;
    hint: string;
    pages: readonly OverlayPage[];
}

export function SceneNav({
    locale,
    title,
    tagline,
    hint,
    pages,
}: SceneNavProps) {
    const { activeId, setActive } = useActiveNav();
    const supported = useCanRender3d();
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const lift = reducedMotion ? 0 : ACTIVE_LIFT;
    const [tabVisible, setTabVisible] = useState(true);
    const [saveData, setSaveData] = useState(false);
    const [failed, setFailed] = useState(false);
    /** Vom Nutzer gewählte Pause (WCAG 2.2.2); bleibt gespeichert. */
    const [paused, setPaused] = useState(false);
    const [ready, setReady] = useState(false);
    const show3d = supported === 'yes' && !failed;
    /** Poster nur als Ersatz zeigen (kein WebGL, Szene gescheitert); sonst bleibt er unsichtbar, bis die Szene da ist. */
    const fallback = supported === 'no' || supported === 'deferred' || failed;

    const [openId, setOpenId] = useState<NavId | null>(null);

    /** Gewählte Palette (Quelle ist `data-palette` am Wurzelelement, siehe Base.astro). */
    const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE);
    const [spoolHover, setSpoolHover] = useState<number | null>(null);
    /** Teilen-Zeichen unter Zeiger oder Fokus: tritt aus der Wand. */
    const [shareActive, setShareActive] = useState(false);
    const [pulse, setPulse] = useState(false);
    const [zoomed, setZoomed] = useState(false);
    const small = useMediaQuery('(max-width: 51.99rem)');
    const layerRef = useRef<HTMLDivElement>(null);
    /** Dauerhaft zeichnen nur, wenn es sich lohnt und erlaubt ist. */
    const animate =
        !reducedMotion && !saveData && tabVisible && openId === null && !paused;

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

    useEffect(() => {
        setSaveData(prefersSaveData());
        try {
            setPaused(localStorage.getItem('motion') === 'paused');
        } catch {
            /* Speicher gesperrt: ohne Merken weiter */
        }
        const sync = () => setTabVisible(!document.hidden);
        sync();
        document.addEventListener('visibilitychange', sync);
        return () => document.removeEventListener('visibilitychange', sync);
    }, []);

    const idFromPath = useCallback(
        (path: string): NavId | null =>
            NAV_ITEMS.find(({ id }) => hrefFor(id, locale) === path)?.id ??
            null,
        [locale],
    );

    /** Öffnet die Seite als Overlay und legt einen Verlaufseintrag mit der echten Adresse an. */
    const open = useCallback(
        (id: NavId) => {
            const href = hrefFor(id, locale);
            if (window.location.pathname !== href)
                window.history.pushState({ overlay: id }, '', href);
            setActive('hover', null);
            setOpenId(id);
        },
        [locale, setActive],
    );

    /** Schließt per Zurück-Schritt, damit Verlauf und Adresse übereinstimmen. */
    const close = useCallback(() => {
        if ((window.history.state as { overlay?: NavId } | null)?.overlay)
            window.history.back();
        else {
            window.history.replaceState(null, '', homeFor(locale));
            setOpenId(null);
        }
    }, [locale]);

    useEffect(() => {
        const sync = () => setOpenId(idFromPath(window.location.pathname));
        window.addEventListener('popstate', sync);
        return () => window.removeEventListener('popstate', sync);
    }, [idFromPath]);

    /** Beim ersten Besuch pulsen die Spulen einmal, aber nur, wenn Bewegung erlaubt ist. */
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

    /** Meldet der Seite, dass Klicks jetzt hier behandelt werden; holt einen früheren Klick nach. */
    useEffect(() => {
        const state = (
            window as Window & {
                __sceneNav?: { ready: boolean; pending: string | null };
            }
        ).__sceneNav;
        if (!state) return;
        state.ready = true;
        const pending = NAV_ITEMS.find(({ id }) => id === state.pending)?.id;
        state.pending = null;
        if (pending) open(pending);
    }, [open]);

    /** Beim Verlassen bleibt der letzte Text stehen, damit er nicht mitten im Ausblenden wechselt. */
    const lastActive = useRef<NavId | null>(null);
    if (activeId) lastActive.current = activeId;
    const detail = pages.find((p) => p.id === (activeId ?? lastActive.current));
    const de = locale === 'de';
    const spoolActive = Math.max(
        0,
        PALETTES.findIndex((p) => p.id === paletteId),
    );
    const lastSpool = useRef<number | null>(null);
    if (spoolHover !== null) lastSpool.current = spoolHover;
    const spoolLabel = PALETTES[lastSpool.current ?? spoolActive]!.name[locale];
    const paletteLabel = de ? 'Farbpalette' : 'Colour palette';

    /** Startseite zeigt alles zugleich: sobald das erste 3D-Bild steht oder der Poster als Ersatz gilt (siehe Base.astro). */
    useEffect(() => {
        if ((show3d && ready) || fallback)
            document.documentElement.dataset.scene = 'ready';
    }, [show3d, ready, fallback]);

    const onReady = useCallback(() => setReady(true), []);
    const onFail = useCallback(() => {
        setFailed(true);
        setReady(false);
    }, []);

    return (
        <>
            {/* Echtes DOM: auf großen Bildschirmen liegt es per CSS-Transform auf der linken Glaswand. */}
            <div
                className='intro'
                style={LEFT}
                data-hover={activeId ? '' : undefined}
                data-hidden={zoomOn || undefined}
            >
                <div className='wall-layer'>
                    <h1>{title}</h1>
                    <p>{tagline}</p>
                </div>
                {/* Nur Optik: Screenreader bekommen dieselbe Beschreibung über aria-describedby am Objektlink. */}
                <div className='wall-layer wall-detail' aria-hidden='true'>
                    <div className='wall-title'>{detail?.title}</div>
                    <p>{detail?.blurb}</p>
                </div>
            </div>

            {/* Hauptnavigation: je ein unsichtbarer, fokussierbarer Link über jedem Objekt der Szene (Reihenfolge wie die Seitenstruktur). */}
            <nav
                className='objects'
                aria-label={de ? 'Hauptnavigation' : 'Main navigation'}
                style={WORLD}
                data-hidden={zoomOn || undefined}
            >
                <ul>
                    {NAV_ITEMS.map(({ id, label }, i) => {
                        const hit = OBJECTS[i]!;
                        return (
                            <li
                                key={id}
                                className='obj'
                                style={
                                    {
                                        '--ox': hit.cx,
                                        '--oy': hit.cy,
                                        '--ow': hit.w,
                                        '--oh': hit.h,
                                        '--oz': OBJECT_Z[id],
                                        '--min':
                                            id === 'contact'
                                                ? '1.5rem'
                                                : '2.75rem',
                                        '--min-small': '2.75rem',
                                        '--clip': hit.clip,
                                    } as React.CSSProperties
                                }
                            >
                                <a
                                    href={hrefFor(id, locale)}
                                    data-nav={id}
                                    aria-describedby={`blurb-${id}`}
                                    onClick={(event) => {
                                        if (
                                            event.button !== 0 ||
                                            event.metaKey ||
                                            event.ctrlKey ||
                                            event.shiftKey ||
                                            event.altKey
                                        )
                                            return;
                                        event.preventDefault();
                                        open(id);
                                    }}
                                    data-active={activeId === id || undefined}
                                    onPointerEnter={(event) => {
                                        if (event.pointerType !== 'touch')
                                            setActive('hover', id);
                                    }}
                                    onPointerLeave={() =>
                                        setActive('hover', null)
                                    }
                                    onFocus={(event) => {
                                        if (
                                            event.currentTarget.matches(
                                                ':focus-visible',
                                            )
                                        )
                                            setActive('focus', id);
                                    }}
                                    onBlur={() => setActive('focus', null)}
                                >
                                    <span className='visually-hidden'>
                                        {label[locale]}
                                    </span>
                                </a>
                                {/* Fokusrahmen in Objektform: ein Rand am Link selbst würde vom clip-path abgeschnitten. */}
                                <svg
                                    className='obj-ring'
                                    viewBox='0 0 100 100'
                                    preserveAspectRatio='none'
                                    aria-hidden='true'
                                    focusable='false'
                                >
                                    <polygon
                                        className='obj-ring-under'
                                        points={hit.points}
                                    />
                                    <polygon
                                        className='obj-ring-line'
                                        points={hit.points}
                                    />
                                </svg>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {pages.map((p) => (
                <span key={p.id} id={`blurb-${p.id}`} hidden>
                    {p.blurb}
                </span>
            ))}

            <p
                className='hint'
                style={RIGHT}
                aria-hidden='true'
                data-hover={activeId || spoolHover !== null ? '' : undefined}
            >
                <span className='wall-layer'>{hint}</span>
                <span className='wall-layer wall-detail'>
                    {spoolHover !== null
                        ? `${paletteLabel}: ${spoolLabel}`
                        : detail
                          ? de
                              ? `Klicke, um „${detail.title}“ zu öffnen.`
                              : `Click to open “${detail.title}”.`
                          : ''}
                </span>
            </p>

            <div
                className='stage'
                aria-hidden='true'
                data-ready={(show3d && ready) || undefined}
                data-fallback={fallback || undefined}
                data-zoomed={zoomOn || undefined}
                style={zoomOn ? ZOOM_STYLE : WORLD}
            >
                <Poster
                    activeId={activeId}
                    lift={lift}
                    shareActive={shareActive}
                    spoolActive={spoolActive}
                    spoolHover={spoolHover}
                />
                {show3d && (
                    <SceneErrorBoundary onError={onFail}>
                        <Suspense fallback={null}>
                            <Scene
                                activeId={activeId}
                                lift={lift}
                                shareActive={shareActive}
                                spoolActive={spoolActive}
                                spoolHover={spoolHover}
                                pulse={pulse}
                                onPulseDone={onPulseDone}
                                animate={animate}
                                onReady={onReady}
                                onContextLost={onFail}
                            />
                        </Suspense>
                    </SceneErrorBoundary>
                )}
            </div>

            {/* Filament-Regal: echte Radiogruppe über den gezeichneten Spulen; sie trägt Tastatur, Screenreader und Klicks. */}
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

            {/* Teilen-Schild an der linken Wand (Tab-Reihenfolge: nach dem Regal). */}
            <ShareObject
                locale={locale}
                title={title}
                hidden={zoomOn}
                onActive={setShareActive}
            />

            <PageOverlay
                locale={locale}
                pages={pages}
                openId={openId}
                onClose={close}
                onNavigate={open}
            />
        </>
    );
}
