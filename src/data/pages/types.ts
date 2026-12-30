import type { Locale, NavId } from '../nav';

/**
 * Inhalte der Seiten, gemeinsam genutzt von Overlay und Einzelseite.
 * Inline-Links: `[Text](https://…)` oder `[Text](nav:projects)` für interne Seiten.
 */
export type Section =
  | {
      readonly heading: string;
      readonly kind: 'text';
      readonly paragraphs: readonly string[];
      readonly link?: { readonly label: string; readonly href: string };
    }
  | { readonly heading: string; readonly kind: 'timeline'; readonly rows: readonly { readonly when: string; readonly text: string }[] }
  | {
      readonly heading: string;
      readonly kind: 'list';
      readonly items: readonly { readonly title: string; readonly meta: string; readonly text: string; readonly href?: string }[];
    };

export interface PageContent {
  readonly path: string;
  readonly greeting: string;
  readonly title: string;
  readonly subtitle: string;
  readonly photo?: boolean;
  readonly sections: readonly Section[];
}

export type Pages = Readonly<Record<NavId, Readonly<Record<Locale, PageContent>>>>;
