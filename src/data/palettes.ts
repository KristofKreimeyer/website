/**
 * Farbpaletten. Einzige Quelle: Base.astro erzeugt daraus das CSS,
 * der Schalter in der Kopfzeile listet sie auf, `scripts/check-contrast.ts` misst sie.
 */
export interface Palette {
  readonly id: string;
  readonly name: { readonly de: string; readonly en: string };
  readonly scheme: 'dark' | 'light';
  /** Hinweis für Menschen mit Farbfehlsichtigkeit. */
  readonly note?: { readonly de: string; readonly en: string };
  readonly ui: {
    /** Seitengrund, hellste Stelle des Verlaufs, Rand des Verlaufs, Flächen (Menü, Karten) */
    bg: string; glow: string; edge: string; surface: string;
    text: string; strong: string; muted: string; link: string; border: string; focus: string;
    /** Glaswand und Wandtexte */
    glass: string; active: string; floorGrid: string;
    /** Overlay (Terminal-Fenster) */
    backdrop: string; pvBg: string; pvLine: string; pvAccent: string; pvText: string; pvMuted: string; pvStrong: string; pvFocus: string; pvShadow1: string; pvShadow2: string;
    /** Licht der Szene: Himmel, Mondlicht, Faktor für die Helligkeit */
    sky: string; moon: string; light: number;
  };
  readonly scene: Readonly<Record<SceneKey, string>>;
  /** CSS-Filter auf der Szene (Monochrom, Sepia). */
  readonly filter?: string;
  /** Helligkeitsfaktor für den Poster-Boden (Dielen, Erdblock), damit er der beleuchteten 3D-Szene entspricht. Neu messen bei Licht-/Palettenänderung: `node scripts/measure-poster-floor.mjs`. */
  readonly posterFloor?: number;
}

export type SceneKey =
  | 'screen' | 'screenLine' | 'cabinet' | 'metal' | 'white' | 'ink' | 'inkLight' | 'keys' | 'checker' | 'rug' | 'rugLight' | 'rugAccent';

const sceneBlue = { screen: '#4f8fd8', screenLine: '#e4f6ff', cabinet: '#5d6ca8', metal: '#aab4c8', white: '#eef1ff', ink: '#1b1f33', inkLight: '#4a4f6e', keys: '#c8d0e6', checker: '#2a2e48', rug: '#3a3060', rugLight: '#5a5082', rugAccent: '#96503a' };
const sceneTeal = { screen: '#5fc4ae', screenLine: '#eafff7', cabinet: '#4c7a6c', metal: '#b6c2b8', white: '#f3eee3', ink: '#1d2420', inkLight: '#4e5b53', keys: '#d8dccb', checker: '#26332d', rug: '#2c4a40', rugLight: '#5b8c78', rugAccent: '#b2603f' };
const sceneWarm = { screen: '#4aa6b8', screenLine: '#fffbe8', cabinet: '#8a6a4a', metal: '#c9bfae', white: '#faf3e6', ink: '#2a211a', inkLight: '#5e5042', keys: '#e4dac6', checker: '#3a2e24', rug: '#7a3b2a', rugLight: '#c27a4a', rugAccent: '#2f6f68' };
const sceneViolet = { screen: '#8d7bff', screenLine: '#f4efff', cabinet: '#6a58a8', metal: '#c2bad8', white: '#f5f0ff', ink: '#1c1630', inkLight: '#51466f', keys: '#d6cdee', checker: '#2b2244', rug: '#4a2a6a', rugLight: '#7a54a8', rugAccent: '#c0507a' };
const sceneEmber = { screen: '#e8894a', screenLine: '#fff4e0', cabinet: '#8a4a3a', metal: '#c8b8b0', white: '#fff0e4', ink: '#241410', inkLight: '#5e403a', keys: '#e6d2c6', checker: '#3a1e18', rug: '#6a2a22', rugLight: '#a84a32', rugAccent: '#d89a3a' };
/** Farben nach Okabe/Ito: auch bei Rot-Grün-Schwäche und Blau-Gelb-Schwäche unterscheidbar. */
const sceneOcean = { screen: '#56b4e9', screenLine: '#eaf7ff', cabinet: '#3d6f94', metal: '#b4c6d4', white: '#f0f8ff', ink: '#10202c', inkLight: '#3f5a6e', keys: '#cfe0ec', checker: '#1c3447', rug: '#1f4a6a', rugLight: '#3f7fa8', rugAccent: '#e69f00' };

export const DEFAULT_PALETTE = 'wald';

export const PALETTES: readonly Palette[] = [
  {
    id: 'wald', name: { de: 'Waldnacht', en: 'Forest night' }, scheme: 'dark',
    posterFloor: 0.46,
    ui: { bg: '#14261f', glow: '#24473a', edge: '#0e1c17', surface: '#0f1d18', text: '#f6efe3', strong: '#ffffff', muted: '#cdd8cc', link: '#ffb59a', border: '#7fae9c', focus: '#ffe0a3', glass: '#9fe3cb', active: '#ff8f6b', floorGrid: '#4f8f7a', backdrop: '#07110d', pvBg: '#0f1d18', pvLine: '#3f7563', pvAccent: '#ffb59a', pvText: '#f6efe3', pvMuted: '#cdd8cc', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#040a07', pvShadow2: '#07100c', sky: '#7fb59f', moon: '#b5d8c8', light: 1 },
    scene: sceneTeal,
  },
  {
    id: 'nacht', name: { de: 'Nacht (Blau/Gelb)', en: 'Night (blue/yellow)' }, scheme: 'dark',
    posterFloor: 0.36,
    ui: { bg: '#1c2554', glow: '#2b3878', edge: '#141a3f', surface: '#141b40', text: '#eef1ff', strong: '#ffffff', muted: '#c9d0f2', link: '#aeeef8', border: '#8d9ad6', focus: '#ffd27a', glass: '#8fe3f2', active: '#ffc857', floorGrid: '#6f86e0', backdrop: '#070a22', pvBg: '#0f1535', pvLine: '#2d3a7c', pvAccent: '#ffc857', pvText: '#e8ecff', pvMuted: '#b7c0ea', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#060921', pvShadow2: '#0a0f2d', sky: '#7d90d6', moon: '#aebfff', light: 1 },
    scene: sceneBlue,
  },
  {
    id: 'sand', name: { de: 'Sandstein (hell, warm)', en: 'Sandstone (light, warm)' }, scheme: 'light',
    posterFloor: 0.93,
    ui: { bg: '#f3e7d3', glow: '#fff7e8', edge: '#e6d4b4', surface: '#fff8ec', text: '#2b2118', strong: '#150f0a', muted: '#5a4a3a', link: '#8a3410', border: '#7a6044', focus: '#0b4f8a', glass: '#17594f', active: '#c2410c', floorGrid: '#b79d76', backdrop: '#d9c6a3', pvBg: '#fff8ec', pvLine: '#c9b08a', pvAccent: '#8a3410', pvText: '#2b2118', pvMuted: '#5a4a3a', pvStrong: '#150f0a', pvFocus: '#0b4f8a', pvShadow1: '#c9b08a', pvShadow2: '#e0cfae', sky: '#fff0d0', moon: '#fff3dc', light: 1.7 },
    scene: sceneWarm,
  },
  {
    id: 'kontrast-dunkel', name: { de: 'Hochkontrast dunkel', en: 'High contrast dark' }, scheme: 'dark',
    posterFloor: 0.79,
    note: { de: 'Maximale Kontraste, Unterschiede nur über Helligkeit.', en: 'Maximum contrast; differences by lightness only.' },
    ui: { bg: '#000000', glow: '#101010', edge: '#000000', surface: '#000000', text: '#ffffff', strong: '#ffffff', muted: '#f0f0f0', link: '#8fe9ff', border: '#ffffff', focus: '#ffff00', glass: '#ffffff', active: '#ffff00', floorGrid: '#8a8a8a', backdrop: '#000000', pvBg: '#000000', pvLine: '#ffffff', pvAccent: '#ffff00', pvText: '#ffffff', pvMuted: '#f0f0f0', pvStrong: '#ffffff', pvFocus: '#ffff00', pvShadow1: '#3a3a3a', pvShadow2: '#202020', sky: '#ffffff', moon: '#ffffff', light: 1.1 },
    scene: sceneBlue,
  },
  {
    id: 'kontrast-hell', name: { de: 'Hochkontrast hell', en: 'High contrast light' }, scheme: 'light',
    posterFloor: 1.02,
    note: { de: 'Maximale Kontraste, Unterschiede nur über Helligkeit.', en: 'Maximum contrast; differences by lightness only.' },
    ui: { bg: '#ffffff', glow: '#ffffff', edge: '#f0f0f0', surface: '#ffffff', text: '#000000', strong: '#000000', muted: '#1a1a1a', link: '#0a2f9e', border: '#000000', focus: '#0033cc', glass: '#002b80', active: '#b30000', floorGrid: '#9a9a9a', backdrop: '#ffffff', pvBg: '#ffffff', pvLine: '#000000', pvAccent: '#0a2f9e', pvText: '#000000', pvMuted: '#1a1a1a', pvStrong: '#000000', pvFocus: '#0033cc', pvShadow1: '#707070', pvShadow2: '#b0b0b0', sky: '#ffffff', moon: '#ffffff', light: 1.8 },
    scene: sceneWarm,
  },
  {
    id: 'violett', name: { de: 'Violetter Abend', en: 'Violet dusk' }, scheme: 'dark',
    posterFloor: 0.38,
    ui: { bg: '#1d1530', glow: '#3a2a5c', edge: '#120c20', surface: '#150f26', text: '#f3ecff', strong: '#ffffff', muted: '#d4c7ee', link: '#f5b8ff', border: '#a893d8', focus: '#ffe28a', glass: '#cdb5ff', active: '#ff9ad5', floorGrid: '#7a63b8', backdrop: '#0a0615', pvBg: '#150f26', pvLine: '#5a4a8a', pvAccent: '#f5b8ff', pvText: '#f3ecff', pvMuted: '#d4c7ee', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#0b0716', pvShadow2: '#100b1e', sky: '#a58bf0', moon: '#cdb8ff', light: 1 },
    scene: sceneViolet,
  },
  {
    id: 'glut', name: { de: 'Glut (Rot/Orange)', en: 'Ember (red/orange)' }, scheme: 'dark',
    posterFloor: 0.48,
    ui: { bg: '#2b140f', glow: '#522518', edge: '#1a0b08', surface: '#1c0d09', text: '#fff1e8', strong: '#ffffff', muted: '#f0cdbd', link: '#ffc27a', border: '#d89a80', focus: '#fff3a0', glass: '#ffb48a', active: '#ffd36e', floorGrid: '#9a5a40', backdrop: '#100604', pvBg: '#1c0d09', pvLine: '#7a3a24', pvAccent: '#ffc27a', pvText: '#fff1e8', pvMuted: '#f0cdbd', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#0e0503', pvShadow2: '#150906', sky: '#e8996a', moon: '#ffc9a0', light: 1 },
    scene: sceneEmber,
  },
  {
    id: 'ozean', name: { de: 'Ozean (farbenblind-freundlich)', en: 'Ocean (colour-blind friendly)' }, scheme: 'dark',
    posterFloor: 0.48,
    note: { de: 'Blau und Orange nach Okabe/Ito, ohne Rot-Grün-Unterscheidung.', en: 'Blue and orange after Okabe/Ito, no red/green distinction.' },
    ui: { bg: '#0a2a40', glow: '#14506f', edge: '#061a28', surface: '#08202f', text: '#eaf8ff', strong: '#ffffff', muted: '#bcdcec', link: '#ffc65a', border: '#7fb6d6', focus: '#ffffff', glass: '#8fd7f5', active: '#e69f00', floorGrid: '#3f86ad', backdrop: '#041320', pvBg: '#08202f', pvLine: '#2f6f94', pvAccent: '#ffc65a', pvText: '#eaf8ff', pvMuted: '#bcdcec', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#04121c', pvShadow2: '#061a28', sky: '#56b4e9', moon: '#b8e2fa', light: 1 },
    scene: sceneOcean,
  },
  {
    id: 'mono', name: { de: 'Monochrom', en: 'Monochrome' }, scheme: 'dark',
    posterFloor: 0.58,
    note: { de: 'Nur Graustufen: keine Information steckt in der Farbe.', en: 'Greyscale only: no information is carried by colour.' },
    ui: { bg: '#1a1a1a', glow: '#3a3a3a', edge: '#101010', surface: '#121212', text: '#f2f2f2', strong: '#ffffff', muted: '#cfcfcf', link: '#ffffff', border: '#a8a8a8', focus: '#ffffff', glass: '#d8d8d8', active: '#ffffff', floorGrid: '#707070', backdrop: '#080808', pvBg: '#121212', pvLine: '#6a6a6a', pvAccent: '#e6e6e6', pvText: '#f2f2f2', pvMuted: '#cfcfcf', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#050505', pvShadow2: '#0a0a0a', sky: '#bdbdbd', moon: '#e0e0e0', light: 1.1 },
    scene: sceneWarm, filter: 'grayscale(1)',
  },
  {
    id: 'sepia', name: { de: 'Sepia', en: 'Sepia' }, scheme: 'dark',
    posterFloor: 0.52,
    ui: { bg: '#2a2118', glow: '#4a3a28', edge: '#1a140e', surface: '#1f1812', text: '#f4e8d0', strong: '#ffffff', muted: '#dccdb0', link: '#e8b86d', border: '#b59c78', focus: '#fff2c0', glass: '#e2cd9c', active: '#ffd98a', floorGrid: '#8a7050', backdrop: '#0f0b07', pvBg: '#1f1812', pvLine: '#6a553a', pvAccent: '#e8b86d', pvText: '#f4e8d0', pvMuted: '#dccdb0', pvStrong: '#ffffff', pvFocus: '#ffffff', pvShadow1: '#0b0805', pvShadow2: '#120d09', sky: '#d9b88a', moon: '#f0dcb8', light: 1 },
    scene: sceneWarm, filter: 'sepia(0.55) saturate(0.9)',
  },
];

/** CSS-Variablen einer Palette. */
export function paletteVars(p: Palette): Record<string, string> {
  const u = p.ui;
  const v: Record<string, string> = {
    'color-scheme': p.scheme,
    '--color-bg': u.bg, '--color-surface': u.surface, '--color-text': u.text, '--color-text-strong': u.strong, '--color-text-muted': u.muted,
    '--color-link': u.link, '--color-border-strong': u.border, '--color-focus': u.focus,
    '--scene-glass': u.glass, '--scene-active': u.active, '--scene-edge': u.text, '--scene-floor-grid': u.floorGrid,
    '--scene-sky': u.sky, '--scene-moon': u.moon, '--scene-light': String(u.light),
    '--home-glow': u.glow, '--home-edge': u.edge, '--backdrop': u.backdrop, '--overlay-text': u.pvText,
    '--pv-bg': u.pvBg, '--pv-line': u.pvLine, '--pv-accent': u.pvAccent, '--pv-text': u.pvText, '--pv-muted': u.pvMuted,
    '--pv-strong': u.pvStrong, '--pv-focus': u.pvFocus, '--pv-shadow-1': u.pvShadow1, '--pv-shadow-2': u.pvShadow2,
    '--stage-filter': p.filter ?? 'none',
    '--poster-floor': String(p.posterFloor ?? 1),
    '--wall-shadow': p.scheme === 'dark' ? `0 0 0.5em color-mix(in srgb, ${u.glass} 55%, transparent)` : 'none',
  };
  for (const [k, c] of Object.entries(p.scene)) v[`--scene-${k}`] = c;
  return v;
}

/** Gesamtes Palette-CSS für Base.astro. */
export function paletteCss(): string {
  return PALETTES.map((p) => {
    const body = Object.entries(paletteVars(p)).map(([k, c]) => `${k}:${c}`).join(';');
    return `:root[data-palette='${p.id}']{${body}}`;
  }).join('\n');
}
