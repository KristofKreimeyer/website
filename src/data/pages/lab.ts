import type { Locale } from '../nav';
import type { PageContent } from './types';

export const LAB: Readonly<Record<Locale, PageContent>> = {
  de: {
    path: '~/lab',
    greeting: 'Kleine Versuche am Rand',
    title: 'Labor',
    subtitle: 'Experimente mit three.js, Farbe und CSS',
    sections: [
      {
        heading: 'Experimente',
        kind: 'list',
        items: [
          {
            title: 'Voxel-Zimmer',
            meta: 'three.js, React, Astro',
            text: 'Dieses Zimmer als Navigation: ein isometrisches Voxel-Modell, das aus Daten erzeugt wird. Ein statisches Poster ersetzt es auf Geräten ohne WebGL oder im Datensparmodus.',
          },
          {
            title: 'Farbpaletten mit Kontrastprüfung',
            meta: 'CSS, TypeScript',
            text: 'Zehn Paletten, wählbar am Filament-Regal in der Szene. Ein Skript prüft jede Palette gegen die WCAG-Kontrastwerte, zwei Paletten sind auf hohen Kontrast ausgelegt.',
          },
          {
            title: 'Layout ohne JavaScript',
            meta: 'HTML, CSS',
            text: 'Alle Seiten sind statisch vorgerendert. Inhalte, Navigation und Sprachwechsel funktionieren auch ohne JavaScript.',
          },
        ],
      },
    ],
  },
  en: {
    path: '~/lab',
    greeting: 'Small experiments on the side',
    title: 'Lab',
    subtitle: 'Experiments with three.js, colour and CSS',
    sections: [
      {
        heading: 'Experiments',
        kind: 'list',
        items: [
          {
            title: 'Voxel room',
            meta: 'three.js, React, Astro',
            text: 'This room as navigation: an isometric voxel model generated from data. A static poster replaces it on devices without WebGL or in data-saver mode.',
          },
          {
            title: 'Colour palettes with contrast checks',
            meta: 'CSS, TypeScript',
            text: 'Ten palettes, selectable at the filament shelf in the scene. A script checks every palette against the WCAG contrast values, and two palettes are built for high contrast.',
          },
          {
            title: 'Layout without JavaScript',
            meta: 'HTML, CSS',
            text: 'All pages are pre-rendered statically. Content, navigation and language switch also work without JavaScript.',
          },
        ],
      },
    ],
  },
};
