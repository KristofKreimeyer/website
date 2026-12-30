import { useEffect, useRef, useState } from 'react';
import type { Locale, NavId } from '../../data/nav';
import { PageView } from './PageView';

export interface OverlayPage {
  readonly id: NavId;
  readonly title: string;
  readonly text: string;
  /** Kurzbeschreibung für die Glaswand. */
  readonly blurb: string;
}

interface Props {
  locale: Locale;
  pages: readonly OverlayPage[];
  openId: NavId | null;
  onClose: () => void;
  onNavigate?: ((id: NavId) => void) | undefined;
}

/**
 * Seiten als Lightbox. Natives <dialog>: Fokusfalle, Escape und inerter Hintergrund kommen vom Browser.
 * Dieselbe Seite bleibt unter ihrer Adresse als eigene Seite erreichbar (Deep-Link, Neuladen, Strg+Klick).
 */
export function PageOverlay({ locale, pages, openId, onClose, onNavigate }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const page = pages.find((p) => p.id === openId);
  /** Beim Schließen bleibt der Inhalt stehen, bis das Overlay weg ist (kein Leerlaufen mitten im Ausblenden). */
  const [last, setLast] = useState<OverlayPage | undefined>(undefined);
  if (page && page !== last) setLast(page);
  const shown = page ?? last;
  const lastId = last?.id;
  const title = pageTitle(shown);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (openId !== null) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      // Wurde per Klick auf ein 3D-Objekt geöffnet, gibt es keinen Auslöser: Fokus zurück an den Objektlink.
      const id = lastId;
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) document.querySelector<HTMLElement>(`a[data-nav="${id}"]`)?.focus();
      });
    }
  }, [openId, lastId]);

  useEffect(() => {
    if (!shown || openId === null) return;
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [openId, shown, title]);

  return (
    <dialog
      ref={ref}
      className="overlay"
      aria-labelledby="overlay-title"
      onCancel={(event) => {
        // Escape: nicht selbst schließen, sondern den Verlauf zurückgehen.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose(); // Klick auf den Hintergrund
      }}
    >
      {shown && <PageView id={shown.id} locale={locale} onClose={onClose} onNavigate={onNavigate} />}
    </dialog>
  );
}

function pageTitle(page: OverlayPage | undefined): string {
  return page ? `${page.title} · Kristof Kreimeyer` : 'Kristof Kreimeyer';
}
