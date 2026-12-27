import { lazy, Suspense, useCallback, useState } from 'react';
import { ACTIVE_LIFT } from '../../data/diorama';
import { hrefFor, NAV_ITEMS, type Locale } from '../../data/nav';
import { Poster } from './Poster';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { useActiveNav } from './useActiveNav';
import { useCanRender3d } from './useCanRender3d';
import { useMediaQuery } from './useMediaQuery';

const Scene = lazy(() => import('./Scene'));

export function SceneNav({ locale }: { locale: Locale }) {
  const { activeId, setActive } = useActiveNav();
  const supported = useCanRender3d();
  const lift = useMediaQuery('(prefers-reduced-motion: reduce)') ? 0 : ACTIVE_LIFT;
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const show3d = supported && !failed;

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  return (
    <>
      <nav className="scene-menu" aria-label={locale === 'de' ? 'Hauptnavigation' : 'Main navigation'}>
        <ul>
          {NAV_ITEMS.map(({ id, label }) => (
            <li key={id}>
              <a
                href={hrefFor(id, locale)}
                data-active={activeId === id || undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') setActive('hover', id);
                }}
                onPointerLeave={() => setActive('hover', null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) setActive('focus', id);
                }}
                onBlur={() => setActive('focus', null)}
              >
                {label[locale]}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="stage" aria-hidden="true" data-ready={(show3d && ready) || undefined}>
        <Poster activeId={activeId} lift={lift} />
        {show3d && (
          <SceneErrorBoundary onError={onFail}>
            <Suspense fallback={null}>
              <Scene activeId={activeId} lift={lift} locale={locale} onHover={setActive} onReady={onReady} onContextLost={onFail} />
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>
    </>
  );
}
