import type { Locale } from '../nav';
import type { PageContent } from './types';

export const ABOUT: Readonly<Record<Locale, PageContent>> = {
  de: {
    path: '~/about',
    greeting: 'Hallo, ich bin Kristof!',
    title: 'Kristof Kreimeyer',
    subtitle: 'Frontend-Entwicklung ( Barrierefreiheit / React / TypeScript )',
    photo: true,
    sections: [
      {
        heading: 'Arbeit',
        kind: 'text',
        paragraphs: [
          'Ich entwickle Weboberflächen mit React und TypeScript und lege dabei besonderen Wert auf Barrierefreiheit. Ausgangspunkt ist semantisches HTML, denn darauf bauen Tastaturbedienung, Screenreader und Zoom zuverlässig auf. Fokus, Kontrast und Bewegung plane ich von Anfang an mit, statt sie erst am Ende zu prüfen.',
          'Maßstab sind die Web Content Accessibility Guidelines (WCAG 2.2, Stufe AA). Gute Barrierefreiheit hilft allen: Menschen mit Einschränkungen genauso wie Menschen mit Touch-Geräten, schwachem Netz oder greller Umgebung. Auch Ladezeit und Auffindbarkeit in Suchmaschinen gehören dazu.',
          'Diese Seite ist ein Beispiel: Die Navigation ist ein isometrisches Voxel-Zimmer in three.js und bleibt trotzdem mit Tastatur, Screenreader und ohne JavaScript nutzbar. Die Details stehen bei den [Projekten](nav:projects).',
        ],
        link: { label: 'Mein Portfolio', href: 'nav:projects' },
      },
      {
        heading: 'Schwerpunkte',
        kind: 'timeline',
        rows: [
          {
            when: 'Barrierefreiheit',
            text: 'WCAG 2.2 AA, Tastaturbedienung, Fokusführung, verständliche Namen für Screenreader, Kontrast und reduzierte Bewegung.',
          },
          { when: 'React und TypeScript', text: 'Typsichere Komponenten ohne any, klare Schnittstellen und wiederverwendbare Bausteine.' },
          { when: 'Architektur', text: 'Statische Seiten mit Astro, interaktive Inseln mit React, Design-Tokens statt Einzelwerten.' },
          { when: 'Performance', text: 'Kleine Bundles, schwere Teile erst bei Bedarf laden, stabile Layouts ohne Sprünge.' },
        ],
      },
    ],
  },
  en: {
    path: '~/about',
    greeting: "Hello, I'm Kristof!",
    title: 'Kristof Kreimeyer',
    subtitle: 'Frontend development ( Accessibility / React / TypeScript )',
    photo: true,
    sections: [
      {
        heading: 'Work',
        kind: 'text',
        paragraphs: [
          'I build web interfaces with React and TypeScript, with a particular focus on accessibility. I start from semantic HTML, because keyboard use, screen readers and zoom reliably build on it. I plan focus, contrast and motion from the beginning instead of checking them at the end.',
          'My yardstick is the Web Content Accessibility Guidelines (WCAG 2.2, level AA). Good accessibility helps everyone: people with disabilities as much as people on touch devices, weak networks or in bright light. Load time and findability in search engines belong to it as well.',
          'This site is an example: its navigation is an isometric voxel room in three.js, yet it stays usable with a keyboard, a screen reader and without JavaScript. The details are in the [projects](nav:projects).',
        ],
        link: { label: 'My portfolio', href: 'nav:projects' },
      },
      {
        heading: 'Focus areas',
        kind: 'timeline',
        rows: [
          { when: 'Accessibility', text: 'WCAG 2.2 AA, keyboard use, focus management, meaningful names for screen readers, contrast and reduced motion.' },
          { when: 'React and TypeScript', text: 'Type-safe components without any, clear interfaces and reusable building blocks.' },
          { when: 'Architecture', text: 'Static pages with Astro, interactive islands with React, design tokens instead of one-off values.' },
          { when: 'Performance', text: 'Small bundles, heavy parts loaded only when needed, stable layouts without jumps.' },
        ],
      },
    ],
  },
};
