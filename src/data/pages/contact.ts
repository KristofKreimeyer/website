import type { Locale } from '../nav';
import type { PageContent } from './types';

export const CONTACT: Readonly<Record<Locale, PageContent>> = {
  de: {
    path: '~/contact',
    greeting: 'Schreib mir!',
    title: 'Kontakt',
    subtitle: 'So erreichst du mich',
    sections: [
      {
        heading: 'Worum es gehen kann',
        kind: 'text',
        paragraphs: [
          'Ich freue mich über Fragen, Austausch und Anfragen zu Frontend-Entwicklung mit React und TypeScript sowie zu barrierefreien Weboberflächen nach WCAG 2.2.',
        ],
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
        paragraphs: [
          'I am happy to hear about questions, conversation and enquiries on frontend development with React and TypeScript and on accessible web interfaces under WCAG 2.2.',
        ],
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
};
