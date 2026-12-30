import { SITE } from './site';
import { homeFor, hrefFor, NAV_ITEMS, type Locale, type NavId } from './nav';

const SUMMARY_LINE =
  'Portfolio von Kristof Kreimeyer: Frontend-Entwicklung mit React und TypeScript, mit Schwerpunkt auf Barrierefreiheit nach WCAG 2.2, schnellen Webseiten und sauberer Architektur. Alle Seiten gibt es auf Deutsch und Englisch.';

const INTRO =
  'Kristof Kreimeyer entwickelt Weboberflächen mit React und TypeScript. Ausgangspunkt ist semantisches HTML, Tastaturbedienung, Fokusführung, Kontrast und reduzierte Bewegung werden von Anfang an mitgeplant. Diese Website ist zugleich die Fallstudie: Die Navigation ist ein isometrisches Voxel-Zimmer in three.js und bleibt mit Tastatur, Screenreader und ohne JavaScript nutzbar.';

/** Eine Zeile je Seite für llms.txt (Startseite und Bereiche), je Sprache. */
const LINES: Readonly<Record<NavId | 'home', Readonly<Record<Locale, string>>>> = {
  home: {
    de: 'Einstieg über die 3D-Navigation, alle Bereiche verlinkt',
    en: 'entry via the 3D navigation, all sections linked',
  },
  about: {
    de: 'Arbeitsweise und Schwerpunkte (Barrierefreiheit, React und TypeScript, Architektur, Performance)',
    en: 'working approach and focus areas (accessibility, React and TypeScript, architecture, performance)',
  },
  projects: {
    de: 'Fallstudie zu diesem Portfolio mit Messwerten, dazu das Basketball-Managerspiel in Entwicklung (TypeScript, Cloudflare Workers) und die frühere Terminal-Version „Console“ (React, TypeScript, Vite, Tailwind CSS)',
    en: 'case study of this portfolio with metrics, plus the basketball manager game in development (TypeScript, Cloudflare Workers) and the previous terminal version “Console” (React, TypeScript, Vite, Tailwind CSS)',
  },
  writing: {
    de: 'Notizen zu semantischem HTML, Fokus, Kontrast und TypeScript',
    en: 'notes on semantic HTML, focus, contrast and TypeScript',
  },
  lab: {
    de: 'Experimente mit three.js, Farbpaletten und CSS',
    en: 'experiments with three.js, colour palettes and CSS',
  },
  contact: {
    de: 'Themen für Anfragen und Austausch',
    en: 'topics for enquiries and conversation',
  },
};

const HOME_LABEL: Readonly<Record<Locale, string>> = { de: 'Startseite', en: 'Home' };

/** Erzeugt llms.txt aus den Navigationsdaten und `SITE`; `origin` ist die Adresse der Website ohne Schrägstrich am Ende. */
export function buildLlmsTxt(origin: string): string {
  const url = (href: string) => `${origin}${href}`;
  const section = (locale: Locale) =>
    [
      `- [${HOME_LABEL[locale]}](${url(homeFor(locale))}): ${LINES.home[locale]}`,
      ...NAV_ITEMS.map(({ id, label }) => `- [${label[locale]}](${url(hrefFor(id, locale))}): ${LINES[id][locale]}`),
    ].join('\n');
  return [
    `# ${SITE.name}`,
    '',
    `> ${SUMMARY_LINE}`,
    '',
    INTRO,
    '',
    '## Deutsch',
    '',
    section('de'),
    '',
    '## English',
    '',
    section('en'),
    '',
    '## Kontakt und Profile',
    '',
    `- E-Mail: ${SITE.email}`,
    `- [LinkedIn](${SITE.linkedin})`,
    `- [GitHub](${SITE.github})`,
    `- [Basketball-Managerspiel / basketball manager game](${SITE.repos.basketball}): Browserspiel in Entwicklung, Quellcode auf GitHub`,
    `- [Console, frühere Version dieser Website / previous version of this website](${SITE.repos.console}): Terminal-Portfolio, Quellcode auf GitHub`,
    '',
    '## Optional',
    '',
    `- [Sitemap](${url('/sitemap-index.xml')})`,
    '',
  ].join('\n');
}
