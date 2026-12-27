import type { Locale, NavId } from './nav';

/** Platzhalter. Vor dem Livegang durch echte Inhalte ersetzen. */
export const MOCK: Readonly<Record<NavId, Readonly<Record<Locale, string>>>> = {
  about: {
    de: 'Hier steht später, wer ich bin und wie ich über Architektur und Barrierefreiheit denke.',
    en: 'This will describe who I am and how I think about architecture and accessibility.',
  },
  projects: {
    de: 'Beispiel-Fallstudie: Problem, Architektur, Stack, Ergebnis.',
    en: 'Sample case study: problem, architecture, stack, outcome.',
  },
  writing: { de: 'Beispielartikel und Beispielvortrag.', en: 'Sample article and sample talk.' },
  lab: { de: 'Beispielexperiment und Beispielsnippet.', en: 'Sample experiment and sample snippet.' },
  contact: { de: 'Beispiel: hallo@example.com', en: 'Example: hello@example.com' },
};
