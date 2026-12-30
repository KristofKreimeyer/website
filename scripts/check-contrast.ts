/** Misst WCAG-Kontraste aller Paletten: `node scripts/check-contrast.ts`. Endet mit Fehlercode 1 bei Verstößen. */
import { PALETTES } from '../src/data/palettes.ts';

const lum = (hex: string): number => {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const x = parseInt(c.slice(i, i + 2), 16) / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string): number => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

let failures = 0;
const header = ['Palette', 'Prüfung', 'Vorder', 'Hinter', 'Verhältnis', 'Soll', ''];
const rows: string[][] = [];
for (const p of PALETTES) {
  const u = p.ui;
  const checks: [string, string, string, number][] = [
    ['Text auf Grund', u.text, u.bg, 4.5],
    ['Text auf hellster Stelle', u.text, u.glow, 4.5],
    ['Überschrift auf Grund', u.strong, u.bg, 4.5],
    ['Überschrift auf hellster Stelle', u.strong, u.glow, 4.5],
    ['Gedämpft auf Grund', u.muted, u.bg, 4.5],
    ['Gedämpft auf hellster Stelle', u.muted, u.glow, 4.5],
    ['Ladeanzeige auf Grund', u.muted, u.bg, 3],
    ['Ladeanzeige auf hellster Stelle', u.muted, u.glow, 3],
    ['Link auf Grund', u.link, u.bg, 4.5],
    ['Link auf hellster Stelle', u.link, u.glow, 4.5],
    ['Link auf Fläche', u.link, u.surface, 4.5],
    ['Wandtext auf Grund', u.glass, u.bg, 4.5],
    ['Wandtext auf hellster Stelle', u.glass, u.glow, 4.5],
    ['Fokus auf Grund', u.focus, u.bg, 3],
    ['Fokus auf hellster Stelle', u.focus, u.glow, 3],
    ['Fokus auf Fläche', u.focus, u.surface, 3],
    ['Bedienrahmen auf Grund', u.border, u.bg, 3],
    ['Bedienrahmen auf Fläche', u.border, u.surface, 3],
    ['Aktiv-Marker auf Fläche', u.active, u.surface, 3],
    ['Overlay Text', u.pvText, u.pvBg, 4.5],
    ['Overlay Überschrift', u.pvStrong, u.pvBg, 4.5],
    ['Overlay gedämpft', u.pvMuted, u.pvBg, 4.5],
    ['Overlay Akzent/Links', u.pvAccent, u.pvBg, 4.5],
    ['Overlay Fokus', u.pvFocus, u.pvBg, 3],
    ['Overlay Rahmen zum Abdunkler', u.pvAccent, u.backdrop, 3],
    ['Overlay Scroll-Pfeil', u.pvBg, u.pvAccent, 3],
  ];
  for (const [name, fg, bg, min] of checks) {
    const r = ratio(fg, bg);
    const ok = r >= min;
    if (!ok) failures++;
    rows.push([p.id, name, fg, bg, r.toFixed(2), `${min}`, ok ? 'ok' : 'FEHLER']);
  }
}
const widths = header.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] ?? '').length)));
const line = (r: string[]) => r.map((c, i) => c.padEnd(widths[i] ?? 0)).join('  ');
console.log(line(header));
for (const r of rows) console.log(line(r));
console.log(`\n${PALETTES.length} Paletten, ${rows.length} Prüfungen, ${failures} Verstöße.`);
process.exit(failures ? 1 : 0);
