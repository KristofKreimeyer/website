import type { Locale } from '../nav';
import type { PageContent } from './types';

export const PROJECTS: Readonly<Record<Locale, PageContent>> = {
  de: {
    path: '~/projects',
    greeting: 'Ausgewählte Arbeit',
    title: 'Projekte',
    subtitle: 'Fallstudie zu barrierefreier Frontend-Entwicklung',
    sections: [
      {
        heading: 'Fallstudie',
        kind: 'list',
        items: [
          {
            title: 'Dieses Portfolio',
            meta: 'Astro, React, TypeScript, three.js',
            text: 'Problem: Eine Navigation mit 3D-Szene sieht beeindruckend aus, schließt aber schnell Menschen aus, die keine Maus, kein WebGL oder kein JavaScript nutzen. Architektur: Die Seiten sind statisch vorgerendert, die echten Links liegen im DOM über den Objekten, und die 3D-Szene ist eine rein visuelle Schicht, die erst nach dem ersten Bild nachgeladen wird. Ergebnis: dieselben Inhalte per Tastatur, Screenreader, ohne JavaScript und mit zehn Farbpaletten.',
          },
        ],
      },
      {
        heading: 'In Entwicklung',
        kind: 'list',
        items: [
          {
            title: 'Basketball-Managerspiel',
            meta: 'TypeScript, Cloudflare Workers, Durable Objects, WebSocket',
            text: 'Ein Browserspiel: ein Managerspiel für Basketball im Stil bekannter Fußballmanager, noch in Entwicklung. Geplant sind ein Ligasystem mit Auf- und Abstieg, Jugendförderung und die Verwaltung der Infrastruktur. Bisher gibt es eine Spielsimulation, die jedes Spiel aus einem Startwert nachvollziehbar berechnet, mit Ballbesitzphasen, Fouls und FIBA-Zeitregeln sowie Taktik und Wechseln während des Spiels. Jedes Spiel läuft live in einem eigenen Durable Object auf Cloudflare Workers und wird per WebSocket an den Browser übertragen. Liga, Jugend und Gebäude wie Stadion oder Trainingszentrum sind bisher im Datenmodell (SQLite-Schema) angelegt.',
            href: 'https://github.com/KristofKreimeyer/basketball',
          },
        ],
      },
      {
        heading: 'Frühere Version',
        kind: 'list',
        items: [
          {
            title: 'Console',
            meta: 'React, TypeScript, Vite, Tailwind CSS',
            text: 'Idee: Das Portfolio ist kein Menü, sondern ein Terminal, das man mit Befehlen bedient. Umsetzung: Befehle wie help, ls, cat, theme, skills und projects führen durch Projekte, Texte und Fähigkeiten, die als JSON-Dateien vorliegen. Dazu kommen ein virtuelles Dateisystem, das im Browser gespeichert wird, über 200 Farbthemen, ein Bildschirmschoner und ein Sprachwechsel zwischen Deutsch und Englisch. Ergebnis: ein Portfolio, das sich wie ein Terminal anfühlt und barrierefrei gestaltet ist. Der Quellcode liegt öffentlich auf GitHub.',
            href: 'https://github.com/KristofKreimeyer/console',
          },
        ],
      },
      {
        heading: 'Messwerte',
        kind: 'timeline',
        rows: [
          { when: 'Barrierefreiheit', text: 'Keine automatisch erkannten Verstöße (axe-core) auf allen Seiten in Deutsch und Englisch.' },
          { when: 'Kontrast', text: '260 Prüfungen über zehn Farbpaletten, darunter zwei mit hohem Kontrast, alle bestanden.' },
          { when: 'Ladezeit mobil', text: 'Größter sichtbarer Inhalt (LCP) nach etwa 1,1 Sekunden, Lighthouse-Performance 100.' },
          { when: 'Bewegung', text: 'Animationen lassen sich pausieren und folgen der Systemeinstellung für reduzierte Bewegung.' },
        ],
      },
    ],
  },
  en: {
    path: '~/projects',
    greeting: 'Selected work',
    title: 'Projects',
    subtitle: 'Case study in accessible frontend development',
    sections: [
      {
        heading: 'Case study',
        kind: 'list',
        items: [
          {
            title: 'This portfolio',
            meta: 'Astro, React, TypeScript, three.js',
            text: 'Problem: a navigation built around a 3D scene looks impressive but quickly excludes people who use no mouse, no WebGL or no JavaScript. Architecture: the pages are pre-rendered statically, the real links sit in the DOM above the objects, and the 3D scene is a purely visual layer loaded after the first paint. Outcome: the same content with keyboard, screen reader, without JavaScript and with ten colour palettes.',
          },
        ],
      },
      {
        heading: 'In development',
        kind: 'list',
        items: [
          {
            title: 'Basketball manager game',
            meta: 'TypeScript, Cloudflare Workers, Durable Objects, WebSocket',
            text: 'A browser game: a basketball management game in the style of well-known football managers, still in development. Planned are a league system with promotion and relegation, youth development and management of the infrastructure. So far there is a match simulation that reproducibly calculates every game from a seed, with possession phases, fouls and FIBA timing rules, plus tactics and substitutions during the game. Each match runs live in its own Durable Object on Cloudflare Workers and is streamed to the browser over WebSocket. League, youth and buildings such as the stadium or training centre exist so far in the data model (SQLite schema).',
            href: 'https://github.com/KristofKreimeyer/basketball',
          },
        ],
      },
      {
        heading: 'Previous version',
        kind: 'list',
        items: [
          {
            title: 'Console',
            meta: 'React, TypeScript, Vite, Tailwind CSS',
            text: 'Idea: the portfolio is not a menu but a terminal operated with commands. Implementation: commands such as help, ls, cat, theme, skills and projects lead through projects, writing and skills, which are stored as JSON files. It adds a virtual file system saved in the browser, more than 200 colour themes, a screensaver and a language switch between German and English. Outcome: a portfolio that feels like a terminal and is designed to be accessible. The source code is public on GitHub.',
            href: 'https://github.com/KristofKreimeyer/console',
          },
        ],
      },
      {
        heading: 'Metrics',
        kind: 'timeline',
        rows: [
          { when: 'Accessibility', text: 'No automatically detected violations (axe-core) on all pages in German and English.' },
          { when: 'Contrast', text: '260 checks across ten colour palettes, including two high-contrast ones, all passed.' },
          { when: 'Mobile load time', text: 'Largest Contentful Paint (LCP) after about 1.1 seconds, Lighthouse performance 100.' },
          { when: 'Motion', text: 'Animations can be paused and follow the system setting for reduced motion.' },
        ],
      },
    ],
  },
};
