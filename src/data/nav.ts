export type Locale = 'de' | 'en';
export type NavId = 'about' | 'projects' | 'writing' | 'lab' | 'contact';

export interface NavItem {
  readonly id: NavId;
  readonly label: Readonly<Record<Locale, string>>;
}

export const NAV_ITEMS = [
  { id: 'about', label: { de: 'Über mich', en: 'About' } },
  { id: 'projects', label: { de: 'Projekte', en: 'Projects' } },
  { id: 'writing', label: { de: 'Texte', en: 'Writing' } },
  { id: 'lab', label: { de: 'Labor', en: 'Lab' } },
  { id: 'contact', label: { de: 'Kontakt', en: 'Contact' } },
] as const satisfies readonly NavItem[];

export const homeFor = (locale: Locale): string => (locale === 'de' ? '/' : '/en/');

export const hrefFor = (id: NavId, locale: Locale): string => (locale === 'de' ? `/${id}/` : `/en/${id}/`);
