import type { Locale, NavId } from './nav';

type ByPage = Readonly<Record<NavId, Readonly<Record<Locale, string>>>>;

/** Kurzfassung je Seite (Überlauf-Text für das Overlay). */
export const SUMMARY: ByPage = {
  about: {
    de: 'Frontend-Entwicklung mit React und TypeScript, mit Schwerpunkt auf Barrierefreiheit nach WCAG 2.2.',
    en: 'Frontend development with React and TypeScript, with a focus on accessibility under WCAG 2.2.',
  },
  projects: {
    de: 'Fallstudie: dieses Portfolio als barrierefreie, schnelle 3D-Navigation. Dazu ein Basketball-Managerspiel in Entwicklung und die frühere Terminal-Version.',
    en: 'Case study: this portfolio as an accessible, fast 3D navigation. Plus a basketball management game in development and the previous terminal version.',
  },
  writing: {
    de: 'Notizen zu semantischem HTML, Fokus, Kontrast und TypeScript.',
    en: 'Notes on semantic HTML, focus, contrast and TypeScript.',
  },
  lab: {
    de: 'Experimente mit three.js, Farbpaletten und CSS.',
    en: 'Experiments with three.js, colour palettes and CSS.',
  },
  contact: {
    de: 'Fragen und Austausch zu Frontend und Barrierefreiheit.',
    en: 'Questions and conversation about frontend and accessibility.',
  },
};

/** Kurzbeschreibung für die Glaswand beim Hover. */
export const BLURB: ByPage = {
  about: { de: 'Wer ich bin und wie ich arbeite.', en: 'Who I am and how I work.' },
  projects: { de: 'Fallstudie, Spiel in Entwicklung, frühere Terminal-Version.', en: 'Case study, game in development, previous terminal version.' },
  writing: { de: 'Notizen zu Barrierefreiheit und Code.', en: 'Notes on accessibility and code.' },
  lab: { de: 'Experimente mit three.js und CSS.', en: 'Experiments with three.js and CSS.' },
  contact: { de: 'So erreichst du mich.', en: 'How to reach me.' },
};

interface Seo {
  readonly title: string;
  readonly description: string;
}

/** Meta-Titel (bis ca. 60 Zeichen) und Meta-Description (140 bis 160 Zeichen) je Seite. `home` ist die Startseite. */
export const SEO: Readonly<Record<NavId | 'home', Readonly<Record<Locale, Seo>>>> = {
  home: {
    de: {
      title: 'Kristof Kreimeyer: Frontend & Barrierefreiheit',
      description:
        'Portfolio von Kristof Kreimeyer: Frontend-Entwicklung mit React und TypeScript, mit Schwerpunkt auf Barrierefreiheit nach WCAG 2.2 und schnellen Webseiten.',
    },
    en: {
      title: 'Kristof Kreimeyer: Frontend & Accessibility',
      description:
        'Portfolio of Kristof Kreimeyer: frontend development with React and TypeScript, focused on accessibility under WCAG 2.2 and on fast, robust websites.',
    },
  },
  about: {
    de: {
      title: 'Über mich | Kristof Kreimeyer, Frontend-Entwicklung',
      description:
        'Wer ich bin und wie ich arbeite: Frontend-Entwicklung mit React und TypeScript, semantisches HTML und Barrierefreiheit nach WCAG 2.2 von Anfang an mitgedacht.',
    },
    en: {
      title: 'About | Kristof Kreimeyer, Frontend Developer',
      description:
        'Who I am and how I work: frontend development with React and TypeScript, semantic HTML and accessibility under WCAG 2.2 considered from the very start.',
    },
  },
  projects: {
    de: {
      title: 'Projekte | Barrierefreies Frontend, Kristof Kreimeyer',
      description:
        'Fallstudie zu diesem Portfolio: 3D-Navigation mit Astro, React und three.js, die per Tastatur, Screenreader und ohne JavaScript nutzbar ist. Mit Messwerten.',
    },
    en: {
      title: 'Projects | Accessible Frontend, Kristof Kreimeyer',
      description:
        'Case study of this portfolio: a 3D navigation built with Astro, React and three.js that works with keyboard, screen reader and without JavaScript. With metrics.',
    },
  },
  writing: {
    de: {
      title: 'Texte | Barrierefreiheit & React, Kristof Kreimeyer',
      description:
        'Notizen aus der Praxis: semantisches HTML, Fokusführung in React, Kontrast und reduzierte Bewegung nach WCAG 2.2 sowie strikte Typen mit TypeScript.',
    },
    en: {
      title: 'Writing | Accessibility & React, Kristof Kreimeyer',
      description:
        'Practical notes: semantic HTML, focus management in React, contrast and reduced motion under WCAG 2.2, and strict typing with TypeScript for robust interfaces.',
    },
  },
  lab: {
    de: {
      title: 'Labor | three.js & CSS-Experimente, Kristof Kreimeyer',
      description:
        'Experimente am Rand: ein Voxel-Zimmer in three.js als Navigation, zehn Farbpaletten mit geprüftem Kontrast und ein Layout, das ohne JavaScript auskommt.',
    },
    en: {
      title: 'Lab | three.js & CSS Experiments, Kristof Kreimeyer',
      description:
        'Experiments on the side: a voxel room in three.js as navigation, ten colour palettes with checked contrast, and a layout that works without JavaScript.',
    },
  },
  contact: {
    de: {
      title: 'Kontakt | Kristof Kreimeyer, Frontend-Entwicklung',
      description:
        'Kontakt zu Kristof Kreimeyer: Fragen und Austausch zu Frontend-Entwicklung mit React und TypeScript sowie zu barrierefreien Weboberflächen nach WCAG 2.2.',
    },
    en: {
      title: 'Contact | Kristof Kreimeyer, Frontend Developer',
      description:
        'Get in touch with Kristof Kreimeyer: questions and conversation about frontend development with React and TypeScript and accessible web interfaces (WCAG 2.2).',
    },
  },
};
