import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { homeFor, hrefFor, type Locale, type NavId } from '../../data/nav';
import { PAGES } from '../../data/pages';

interface Props {
  id: NavId;
  locale: Locale;
  /** Overlay: Schließen-Schaltfläche statt Link zur Startseite. */
  onClose?: (() => void) | undefined;
  /** Overlay: interne Links öffnen die andere Seite im selben Overlay. */
  onNavigate?: ((id: NavId) => void) | undefined;
  /** Überschrift der Seite: Overlay `h2`, Einzelseite `h1`. */
  headingId?: string;
  standalone?: boolean;
}

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function Link({ href, locale, onNavigate, children }: { href: string; locale: Locale; onNavigate?: ((id: NavId) => void) | undefined; children: ReactNode }) {
  if (href.startsWith('nav:')) {
    const id = href.slice(4) as NavId;
    return (
      <a
        href={hrefFor(id, locale)}
        onClick={(event) => {
          if (!onNavigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onNavigate(id);
        }}
      >
        {children}
      </a>
    );
  }
  /* Externe Links öffnen im selben Tab (kein Hinweis nötig); `rel` schützt vor Zugriff auf `window.opener`. */
  const external = href.startsWith('http');
  return (
    <a href={href} {...(external ? { rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}

function Rich({ text, locale, onNavigate }: { text: string; locale: Locale; onNavigate?: ((id: NavId) => void) | undefined }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    parts.push(text.slice(last, match.index));
    parts.push(
      <Link key={match.index} href={match[2] ?? '#'} locale={locale} onNavigate={onNavigate}>
        {match[1]}
      </Link>,
    );
    last = (match.index ?? 0) + match[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

/** Neutrale Silhouette (rein dekorativ), bis ein Foto vorliegt. */
function Photo() {
  return (
    <svg className="pv-photo" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pv-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f9c8a" />
          <stop offset="1" stopColor="#d9825f" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#pv-bg)" />
      <circle cx="50" cy="40" r="17" fill="#0f1535" fillOpacity="0.75" />
      <path d="M14 100c2-24 16-34 36-34s34 10 36 34z" fill="#0f1535" fillOpacity="0.75" />
    </svg>
  );
}

/** Terminal-Fenster mit dem Inhalt einer Seite; wird im Overlay und auf der Einzelseite genutzt. */
export function PageView({ id, locale, onClose, onNavigate, headingId = 'overlay-title', standalone = false }: Props) {
  const page = PAGES[id][locale];
  const de = locale === 'de';
  const bodyRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  const measure = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return;
    setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
  }, []);

  useEffect(() => {
    measure();
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, id, locale]);

  const Heading = standalone ? 'h1' : 'h2';
  const Sub = standalone ? 'h2' : 'h3';
  const Item = standalone ? 'h3' : 'h4';

  return (
    <div className={`pv${standalone ? ' pv--standalone' : ''}`}>
      <div className="pv-bar">
        <span className="pv-path">
          {page.path}
          <span className="pv-cursor" aria-hidden="true" />
        </span>
        {onClose ? (
          <button type="button" className="pv-close" onClick={onClose}>
            <span aria-hidden="true">✕</span>
            <span className="visually-hidden">{de ? 'Schließen' : 'Close'}</span>
          </button>
        ) : (
          <a className="pv-close" href={homeFor(locale)}>
            <span aria-hidden="true">✕</span>
            <span className="visually-hidden">{de ? 'Zur Startseite' : 'Back to home'}</span>
          </a>
        )}
      </div>
      <div className="pv-scroll" ref={bodyRef} onScroll={measure} tabIndex={0} role="region" aria-labelledby={headingId}>
        <header className="pv-head">
          <div>
            <p className="pv-greeting">{page.greeting}</p>
            <Heading id={headingId} className="pv-title">
              {page.title}
            </Heading>
            <p className="pv-subtitle">{page.subtitle}</p>
          </div>
          {page.photo && <Photo />}
        </header>
        {page.sections.map((section) => (
          <section key={section.heading} className="pv-section">
            <Sub className="pv-h">{section.heading}</Sub>
            {section.kind === 'text' && (
              <>
                {section.paragraphs.map((text) => (
                  <p key={text}>
                    <Rich text={text} locale={locale} onNavigate={onNavigate} />
                  </p>
                ))}
                {section.link && (
                  <p className="pv-more">
                    <Link href={section.link.href} locale={locale} onNavigate={onNavigate}>
                      {section.link.label} <span aria-hidden="true">→</span>
                    </Link>
                  </p>
                )}
              </>
            )}
            {section.kind === 'timeline' && (
              <dl className="pv-timeline">
                {section.rows.map((row) => (
                  <Fragment key={row.when + row.text}>
                    <dt>{row.when}</dt>
                    <dd>
                      <Rich text={row.text} locale={locale} onNavigate={onNavigate} />
                    </dd>
                  </Fragment>
                ))}
              </dl>
            )}
            {section.kind === 'list' && (
              <ul className="pv-list">
                {section.items.map((item) => (
                  <li key={item.title}>
                    <Item>
                      {item.href ? (
                        <Link href={item.href} locale={locale}>
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </Item>
                    <p className="pv-meta">{item.meta}</p>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        {!standalone && (
          <p className="pv-own">
            <a href={hrefFor(id, locale)}>{de ? 'Als eigene Seite öffnen' : 'Open as its own page'}</a>
          </p>
        )}
      </div>
      {more && (
        <span className="pv-scrollhint" aria-hidden="true">
          ▼
        </span>
      )}
    </div>
  );
}
