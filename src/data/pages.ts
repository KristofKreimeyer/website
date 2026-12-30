import type { Locale, NavId } from './nav';

/**
 * Inhalte der Seiten, gemeinsam genutzt von Overlay und Einzelseite.
 * Inline-Links: `[Text](https://…)` oder `[Text](nav:projects)` für interne Seiten.
 */
export type Section =
  | { readonly heading: string; readonly kind: 'text'; readonly paragraphs: readonly string[]; readonly link?: { readonly label: string; readonly href: string } }
  | { readonly heading: string; readonly kind: 'timeline'; readonly rows: readonly { readonly when: string; readonly text: string }[] }
  | { readonly heading: string; readonly kind: 'list'; readonly items: readonly { readonly title: string; readonly meta: string; readonly text: string; readonly href?: string }[] };

export interface PageContent {
  readonly path: string;
  readonly greeting: string;
  readonly title: string;
  readonly subtitle: string;
  readonly photo?: boolean;
  readonly sections: readonly Section[];
}

type Pages = Readonly<Record<NavId, Readonly<Record<Locale, PageContent>>>>;

export const PAGES: Pages = {
  about: {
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
            { when: 'Barrierefreiheit', text: 'WCAG 2.2 AA, Tastaturbedienung, Fokusführung, verständliche Namen für Screenreader, Kontrast und reduzierte Bewegung.' },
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
  },
  projects: {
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
  },
  writing: {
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
            { title: 'Semantisches HTML zuerst', meta: 'HTML, Screenreader', text: 'Ein echtes button- oder a-Element bringt Tastaturbedienung, Fokus und Rolle schon mit. Ein div mit Klick-Handler muss all das nachbauen und schafft es selten vollständig. Erst das passende Element wählen, ARIA nur ergänzen, wenn HTML nicht reicht.' },
            { title: 'Fokus bewusst führen', meta: 'React, Tastatur', text: 'Öffnet sich ein Dialog, gehört der Fokus hinein, beim Schließen zurück zum Auslöser. Das native dialog-Element übernimmt Fokusfalle und Escape. Darauf aufzubauen ist in React meist robuster als eine eigene Fokusfalle.' },
            { title: 'Kontrast und Bewegung prüfen', meta: 'WCAG 2.2', text: 'Text braucht mindestens 4,5:1 Kontrast, Bedienelemente und Fokusrahmen 3:1. Animationen sollten sich über prefers-reduced-motion abschalten lassen. Beides lässt sich automatisiert testen und gehört in den Build.' },
            { title: 'Typen als Dokumentation', meta: 'TypeScript', text: 'Strikte Typen ohne any machen die Schnittstellen von Komponenten selbsterklärend. Falsche Props fallen beim Entwickeln auf, nicht erst bei den Nutzenden.' },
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
            { title: 'Semantic HTML first', meta: 'HTML, screen readers', text: 'A real button or link element already brings keyboard use, focus and role. A div with a click handler has to rebuild all of that and rarely gets it fully right. Choose the fitting element first, and add ARIA only where HTML falls short.' },
            { title: 'Manage focus deliberately', meta: 'React, keyboard', text: 'When a dialog opens, focus belongs inside it, and on closing it returns to the trigger. The native dialog element handles the focus trap and Escape. Building on it is usually more robust in React than writing your own focus trap.' },
            { title: 'Check contrast and motion', meta: 'WCAG 2.2', text: 'Text needs at least 4.5:1 contrast, controls and focus rings 3:1. Animations should be switchable via prefers-reduced-motion. Both can be tested automatically and belong in the build.' },
            { title: 'Types as documentation', meta: 'TypeScript', text: 'Strict types without any make component interfaces self-explanatory. Wrong props show up during development, not for your users.' },
          ],
        },
      ],
    },
  },
  lab: {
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
            { title: 'Voxel-Zimmer', meta: 'three.js, React, Astro', text: 'Dieses Zimmer als Navigation: ein isometrisches Voxel-Modell, das aus Daten erzeugt wird. Ein statisches Poster ersetzt es auf Geräten ohne WebGL oder im Datensparmodus.' },
            { title: 'Farbpaletten mit Kontrastprüfung', meta: 'CSS, TypeScript', text: 'Zehn Paletten, wählbar am Filament-Regal in der Szene. Ein Skript prüft jede Palette gegen die WCAG-Kontrastwerte, zwei Paletten sind auf hohen Kontrast ausgelegt.' },
            { title: 'Layout ohne JavaScript', meta: 'HTML, CSS', text: 'Alle Seiten sind statisch vorgerendert. Inhalte, Navigation und Sprachwechsel funktionieren auch ohne JavaScript.' },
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
            { title: 'Voxel room', meta: 'three.js, React, Astro', text: 'This room as navigation: an isometric voxel model generated from data. A static poster replaces it on devices without WebGL or in data-saver mode.' },
            { title: 'Colour palettes with contrast checks', meta: 'CSS, TypeScript', text: 'Ten palettes, selectable at the filament shelf in the scene. A script checks every palette against the WCAG contrast values, and two palettes are built for high contrast.' },
            { title: 'Layout without JavaScript', meta: 'HTML, CSS', text: 'All pages are pre-rendered statically. Content, navigation and language switch also work without JavaScript.' },
          ],
        },
      ],
    },
  },
  contact: {
    de: {
      path: '~/contact',
      greeting: 'Schreib mir!',
      title: 'Kontakt',
      subtitle: 'So erreichst du mich',
      sections: [
        {
          heading: 'Worum es gehen kann',
          kind: 'text',
          paragraphs: ['Ich freue mich über Fragen, Austausch und Anfragen zu Frontend-Entwicklung mit React und TypeScript sowie zu barrierefreien Weboberflächen nach WCAG 2.2.'],
        },
        {
          heading: 'Kanäle',
          kind: 'timeline',
          rows: [
            { when: 'E-Mail', text: '[kontakt@kristof-kreimeyer.de](mailto:kontakt@kristof-kreimeyer.de)' },
            { when: 'LinkedIn', text: '[Kristof Kreimeyer auf LinkedIn](https://www.linkedin.com/in/kristof-kreimeyer)' },
            { when: 'GitHub', text: '[KristofKreimeyer auf GitHub](https://github.com/KristofKreimeyer)' },
          ],
        },
      ],
    },
    en: {
      path: '~/contact',
      greeting: 'Get in touch!',
      title: 'Contact',
      subtitle: 'How to reach me',
      sections: [
        {
          heading: 'What to get in touch about',
          kind: 'text',
          paragraphs: ['I am happy to hear about questions, conversation and enquiries on frontend development with React and TypeScript and on accessible web interfaces under WCAG 2.2.'],
        },
        {
          heading: 'Channels',
          kind: 'timeline',
          rows: [
            { when: 'Email', text: '[kontakt@kristof-kreimeyer.de](mailto:kontakt@kristof-kreimeyer.de)' },
            { when: 'LinkedIn', text: '[Kristof Kreimeyer on LinkedIn](https://www.linkedin.com/in/kristof-kreimeyer)' },
            { when: 'GitHub', text: '[KristofKreimeyer on GitHub](https://github.com/KristofKreimeyer)' },
          ],
        },
      ],
    },
  },
};
