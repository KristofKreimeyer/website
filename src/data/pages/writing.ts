import type { Locale } from '../nav';
import type { PageContent } from './types';

export const WRITING: Readonly<Record<Locale, PageContent>> = {
  de: {
    path: '~/writing',
    greeting: 'Notizen aus der Praxis',
    title: 'Texte',
    subtitle: 'Notizen zu Barrierefreiheit, React und TypeScript',
    sections: [
      {
        heading: 'Notizen',
        kind: 'list',
        items: [
          {
            title: 'Semantisches HTML zuerst',
            meta: 'HTML, Screenreader',
            text: 'Ein echtes button- oder a-Element bringt Tastaturbedienung, Fokus und Rolle schon mit. Ein div mit Klick-Handler muss all das nachbauen und schafft es selten vollständig. Erst das passende Element wählen, ARIA nur ergänzen, wenn HTML nicht reicht.',
          },
          {
            title: 'Fokus bewusst führen',
            meta: 'React, Tastatur',
            text: 'Öffnet sich ein Dialog, gehört der Fokus hinein, beim Schließen zurück zum Auslöser. Das native dialog-Element übernimmt Fokusfalle und Escape. Darauf aufzubauen ist in React meist robuster als eine eigene Fokusfalle.',
          },
          {
            title: 'Kontrast und Bewegung prüfen',
            meta: 'WCAG 2.2',
            text: 'Text braucht mindestens 4,5:1 Kontrast, Bedienelemente und Fokusrahmen 3:1. Animationen sollten sich über prefers-reduced-motion abschalten lassen. Beides lässt sich automatisiert testen und gehört in den Build.',
          },
          {
            title: 'Typen als Dokumentation',
            meta: 'TypeScript',
            text: 'Strikte Typen ohne any machen die Schnittstellen von Komponenten selbsterklärend. Falsche Props fallen beim Entwickeln auf, nicht erst bei den Nutzenden.',
          },
        ],
      },
    ],
  },
  en: {
    path: '~/writing',
    greeting: 'Notes from practice',
    title: 'Writing',
    subtitle: 'Notes on accessibility, React and TypeScript',
    sections: [
      {
        heading: 'Notes',
        kind: 'list',
        items: [
          {
            title: 'Semantic HTML first',
            meta: 'HTML, screen readers',
            text: 'A real button or link element already brings keyboard use, focus and role. A div with a click handler has to rebuild all of that and rarely gets it fully right. Choose the fitting element first, and add ARIA only where HTML falls short.',
          },
          {
            title: 'Manage focus deliberately',
            meta: 'React, keyboard',
            text: 'When a dialog opens, focus belongs inside it, and on closing it returns to the trigger. The native dialog element handles the focus trap and Escape. Building on it is usually more robust in React than writing your own focus trap.',
          },
          {
            title: 'Check contrast and motion',
            meta: 'WCAG 2.2',
            text: 'Text needs at least 4.5:1 contrast, controls and focus rings 3:1. Animations should be switchable via prefers-reduced-motion. Both can be tested automatically and belong in the build.',
          },
          {
            title: 'Types as documentation',
            meta: 'TypeScript',
            text: 'Strict types without any make component interfaces self-explanatory. Wrong props show up during development, not for your users.',
          },
        ],
      },
    ],
  },
};
