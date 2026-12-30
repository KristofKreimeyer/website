import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ACTIVE_LIFT } from '../../data/diorama';
import type { Locale, NavId } from '../../data/nav';
import { PALETTES } from '../../data/palettes';
import { ObjectLinks } from './ObjectLinks';
import { PageOverlay, type OverlayPage } from './PageOverlay';
import { Poster } from './Poster';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { Shelf } from './Shelf';
import { ShareObject } from './ShareObject';
import { WallText } from './WallText';
import { RIGHT, WORLD, ZOOM_STYLE } from './layout';
import { useActiveNav } from './useActiveNav';
import { useCanRender3d } from './useCanRender3d';
import { useFirstVisitPulse } from './useFirstVisitPulse';
import { useMediaQuery } from './useMediaQuery';
import { useOverlayHistory } from './useOverlayHistory';
import { usePalette } from './usePalette';
import { usePlayback } from './usePlayback';
import { useShelfZoom } from './useShelfZoom';

const Scene = lazy(() => import('./Scene'));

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
    const { tabVisible, saveData, paused } = usePlayback();
    const [failed, setFailed] = useState(false);
    const [ready, setReady] = useState(false);
    const show3d = supported === 'yes' && !failed;
    /** Poster nur als Ersatz zeigen (kein WebGL, Szene gescheitert); sonst bleibt er unsichtbar, bis die Szene da ist. */
    const fallback = supported === 'no' || supported === 'deferred' || failed;

    const { openId, open, close } = useOverlayHistory(locale, setActive);
    const { paletteId, choosePalette } = usePalette();
    const [spoolHover, setSpoolHover] = useState<number | null>(null);
    /** Teilen-Zeichen unter Zeiger oder Fokus: tritt aus der Wand. */
    const [shareActive, setShareActive] = useState(false);
    const { layerRef, small, setZoomed, zoomOn } = useShelfZoom(openId);
    /** Dauerhaft zeichnen nur, wenn es sich lohnt und erlaubt ist. */
    const animate =
        !reducedMotion && !saveData && tabVisible && openId === null && !paused;
    const { pulse, onPulseDone } = useFirstVisitPulse(ready, animate);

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
            <WallText
                title={title}
                tagline={tagline}
                detail={detail}
                hovered={activeId !== null}
                hidden={zoomOn}
            />
            <ObjectLinks
                locale={locale}
                activeId={activeId}
                setActive={setActive}
                open={open}
                hidden={zoomOn}
            />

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

            <Shelf
                locale={locale}
                layerRef={layerRef}
                paletteId={paletteId}
                spoolActive={spoolActive}
                choosePalette={choosePalette}
                setSpoolHover={setSpoolHover}
                small={small}
                zoomOn={zoomOn}
                setZoomed={setZoomed}
                reducedMotion={reducedMotion}
            />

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
