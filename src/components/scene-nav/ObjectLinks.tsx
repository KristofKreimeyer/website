import { hrefFor, NAV_ITEMS, type Locale, type NavId } from '../../data/nav';
import type { useActiveNav } from './useActiveNav';
import { OBJECT_Z, OBJECTS, WORLD } from './layout';

interface ObjectLinksProps {
    locale: Locale;
    activeId: NavId | null;
    setActive: ReturnType<typeof useActiveNav>['setActive'];
    open: (id: NavId) => void;
    hidden: boolean;
}

/** Hauptnavigation: je ein unsichtbarer, fokussierbarer Link über jedem Objekt der Szene (Reihenfolge wie die Seitenstruktur). */
export function ObjectLinks({ locale, activeId, setActive, open, hidden }: ObjectLinksProps) {
    return (
        <nav
            className='objects'
            aria-label={locale === 'de' ? 'Hauptnavigation' : 'Main navigation'}
            style={WORLD}
            data-hidden={hidden || undefined}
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
                                        id === 'contact' ? '1.5rem' : '2.75rem',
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
                                onPointerLeave={() => setActive('hover', null)}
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
    );
}
