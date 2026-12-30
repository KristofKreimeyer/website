import type { Locale, NavId } from './nav';

export const SITE_NAME = 'Kristof Kreimeyer';

export interface JsonLdInput {
  locale: Locale;
  title: string;
  description?: string | undefined;
  current?: NavId | undefined;
  notFound: boolean;
  /** Macht aus einem Pfad eine absolute URL (undefined, solange `site` fehlt). */
  abs: (href: string) => string | undefined;
  path: (locale: Locale) => string;
}

/** Strukturierte Daten nur mit belegten Angaben (Name, Schwerpunkte, Sprachen, Kontakt, Profile). */
export function buildJsonLd({ locale, title, description, current, notFound, abs, path }: JsonLdInput): string | undefined {
  const de = locale === 'de';
  const siteUrl = abs('/');
  return siteUrl && !notFound
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Person',
            '@id': `${siteUrl}#person`,
            name: SITE_NAME,
            url: siteUrl,
            jobTitle: 'Frontend Developer',
            knowsAbout: ['Web accessibility', 'WCAG 2.2', 'React', 'TypeScript', 'Frontend development', 'Web performance'],
            knowsLanguage: ['de', 'en'],
            email: 'mailto:kontakt@kristof-kreimeyer.de',
            sameAs: ['https://www.linkedin.com/in/kristof-kreimeyer', 'https://github.com/KristofKreimeyer'],
          },
          {
            '@type': 'WebSite',
            '@id': `${siteUrl}#website`,
            url: siteUrl,
            name: SITE_NAME,
            inLanguage: ['de', 'en'],
            publisher: { '@id': `${siteUrl}#person` },
          },
          ...(current === 'projects'
            ? [
                {
                  '@type': 'SoftwareSourceCode',
                  '@id': 'https://github.com/KristofKreimeyer/console',
                  name: 'Console',
                  description: de
                    ? 'Frühere Version dieser Website: ein Portfolio als Terminal.'
                    : 'Previous version of this website: a portfolio built as a terminal.',
                  codeRepository: 'https://github.com/KristofKreimeyer/console',
                  programmingLanguage: ['TypeScript', 'CSS'],
                  author: { '@id': `${siteUrl}#person` },
                },
                {
                  '@type': 'SoftwareSourceCode',
                  '@id': 'https://github.com/KristofKreimeyer/basketball',
                  name: de ? 'Basketball-Managerspiel' : 'Basketball manager game',
                  description: de
                    ? 'Browserspiel in Entwicklung: Basketball-Manager mit Spielsimulation, live übertragen per WebSocket über Cloudflare Workers und Durable Objects.'
                    : 'Browser game in development: a basketball manager with a match simulation, streamed live over WebSocket via Cloudflare Workers and Durable Objects.',
                  codeRepository: 'https://github.com/KristofKreimeyer/basketball',
                  programmingLanguage: ['TypeScript', 'HTML'],
                  runtimePlatform: 'Cloudflare Workers',
                  author: { '@id': `${siteUrl}#person` },
                },
              ]
            : []),
          {
            '@type': current === 'contact' ? 'ContactPage' : current ? 'WebPage' : 'ProfilePage',
            '@id': `${abs(path(locale))}#webpage`,
            url: abs(path(locale)),
            name: title,
            ...(description ? { description } : {}),
            inLanguage: locale,
            isPartOf: { '@id': `${siteUrl}#website` },
            about: { '@id': `${siteUrl}#person` },
            ...(current ? {} : { mainEntity: { '@id': `${siteUrl}#person` } }),
          },
        ],
      }).replace(/</g, '\\u003c')
    : undefined;
}
