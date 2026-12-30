import { useCallback, useEffect, useState } from 'react';
import { homeFor, hrefFor, NAV_ITEMS, type Locale, type NavId } from '../../data/nav';
import type { useActiveNav } from './useActiveNav';

/** Das geöffnete Seiten-Overlay samt Verlaufseintrag mit der echten Adresse (Zurück/Vor, Esc, Direktaufruf). */
export function useOverlayHistory(locale: Locale, setActive: ReturnType<typeof useActiveNav>['setActive']) {
    const [openId, setOpenId] = useState<NavId | null>(null);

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

    return { openId, open, close };
}
