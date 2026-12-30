import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PARTS, hitbox, navBoxes, rng, type Box } from '../data/diorama';
import { buildLlmsTxt } from '../data/llms';
import { NAV_ITEMS, hrefFor, homeFor, type Locale } from '../data/nav';
import { PAGES } from '../data/pages';
import { DEFAULT_PALETTE, PALETTES } from '../data/palettes';
import { boxesHit, objectHit, projectPoint } from '../data/projection';
import { SITE } from '../data/site';
import { VOXEL, screenPixelOn, voxelize } from '../data/voxelize';

const LOCALES: readonly Locale[] = ['de', 'en'];
const cube = (at: [number, number, number], s: number): Box => ({ at, size: [s, s, s] });

describe('rng', () => {
  it('liefert bei gleichem Startwert dieselbe Folge, Werte in [0, 1)', () => {
    const [a, b] = [rng(7), rng(7)];
    const seq = Array.from({ length: 50 }, () => a());
    expect(seq).toEqual(Array.from({ length: 50 }, () => b()));
    expect(seq.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(new Set(seq).size).toBeGreaterThan(45);
  });
  it('unterscheidet Startwerte', () => {
    expect(rng(1)()).not.toBe(rng(2)());
  });
});

describe('projectPoint', () => {
  it('bildet Punkte auf derselben senkrechten Achse auf dieselbe x-Koordinate ab', () => {
    const [x1] = projectPoint([1, 0, 1]);
    const [x2, y2] = projectPoint([1, 2, 1]);
    const [, y1] = projectPoint([1, 0, 1]);
    expect(x2).toBeCloseTo(x1);
    expect(y2).toBeLessThan(y1); // höher = weiter oben (kleineres y)
  });
});

describe('Klickflächen', () => {
  it('jedes Navigationsobjekt hat eine Fläche mit Größe und Umriss', () => {
    for (const { id } of NAV_ITEMS) {
      const hit = objectHit(id, 0.1);
      expect(hit.w).toBeGreaterThan(0);
      expect(hit.h).toBeGreaterThan(0);
      expect(hit.points.length).toBeGreaterThan(0);
      expect(hit.clip).toContain('polygon');
    }
  });
  it('Polsterung vergrößert die Fläche', () => {
    const small = boxesHit([cube([0, 1, 0], 0.5)], 0);
    const large = boxesHit([cube([0, 1, 0], 0.5)], 0.2);
    expect(large.w).toBeGreaterThan(small.w);
    expect(large.h).toBeGreaterThan(small.h);
  });
  it('hitbox umschließt alle Quader samt Rand', () => {
    const h = hitbox([cube([0, 0, 0], 1), cube([4, 0, 0], 1)], 0.1);
    expect(h.size[0]).toBeCloseTo(5.2);
    expect(h.at[0]).toBeCloseTo(2);
  });
});

describe('Szene', () => {
  it('jedes Navigationsobjekt kommt genau einmal vor und hat Quader', () => {
    for (const { id } of NAV_ITEMS) {
      expect(PARTS.filter((p) => p.kind === 'nav' && p.id === id)).toHaveLength(1);
      expect(navBoxes(id).length).toBeGreaterThan(0);
    }
  });
  it('alle Quader haben positive Maße', () => {
    for (const p of PARTS) for (const b of p.boxes) expect(b.size.every((s) => s > 0)).toBe(true);
  });
});

describe('voxelize', () => {
  it('lässt das Innere eines Quaders leer (nur Oberfläche)', () => {
    const n = 6; // 6 × 6 × 6 Voxel
    const vox = voxelize([cube([0, 0, 0], n * VOXEL)], 'wood');
    expect(vox).toHaveLength(n ** 3 - (n - 2) ** 3);
  });
  it('ist bei gleichem Startwert deterministisch', () => {
    const boxes = [cube([0, 1, 0], 0.4)];
    expect(voxelize(boxes, 'wood', 3)).toEqual(voxelize(boxes, 'wood', 3));
  });
  it('Lauftext verschiebt die Zeilen', () => {
    const rows = (step: number) => Array.from({ length: 12 }, (_, j) => screenPixelOn(5, j, step));
    expect(rows(0)).not.toEqual(rows(1));
  });
});

describe('Seiten', () => {
  it('jede Seite existiert in beiden Sprachen mit Inhalt', () => {
    for (const { id } of NAV_ITEMS)
      for (const l of LOCALES) {
        const page = PAGES[id][l];
        expect(page.title).not.toBe('');
        expect(page.sections.length).toBeGreaterThan(0);
      }
  });
  it('interne Links (nav:…) zeigen auf vorhandene Seiten, externe sind https', () => {
    const ids = new Set(NAV_ITEMS.map((n) => n.id as string));
    const text = JSON.stringify(PAGES);
    for (const m of text.matchAll(/\]\(([^)]+)\)/g)) {
      const href = m[1]!;
      if (href.startsWith('nav:')) expect(ids.has(href.slice(4))).toBe(true);
      else expect(href).toMatch(/^(https:\/\/|mailto:)/);
    }
    for (const m of text.matchAll(/"href":"([^"]+)"/g)) expect(m[1]).toMatch(/^(https:\/\/|nav:)/);
  });
});

describe('Paletten', () => {
  it('Standardpalette existiert, Kennungen sind eindeutig', () => {
    const ids = PALETTES.map((p) => p.id);
    expect(ids).toContain(DEFAULT_PALETTE);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('llms.txt', () => {
  const txt = buildLlmsTxt('https://example.test');
  it('verlinkt Startseite und alle Bereiche in beiden Sprachen', () => {
    for (const l of LOCALES) {
      expect(txt).toContain(`](https://example.test${homeFor(l)})`);
      for (const { id } of NAV_ITEMS) expect(txt).toContain(`](https://example.test${hrefFor(id, l)})`);
    }
  });
  it('enthält Kontakt und Repos aus SITE und endet mit Zeilenumbruch', () => {
    for (const v of [SITE.email, SITE.linkedin, SITE.github, SITE.repos.basketball, SITE.repos.console]) expect(txt).toContain(v);
    expect(txt.endsWith('\n')).toBe(true);
  });
});

describe('Poster', () => {
  it('hat für jeden Ton der Szene eine CSS-Regel mit Palettenfarbe', () => {
    const css = readFileSync(new URL('../styles/poster.css', import.meta.url), 'utf8');
    const tones = new Set(PARTS.flatMap((p) => p.boxes.map((b) => b.tone ?? p.tone)));
    for (const tone of tones) expect(css, tone).toContain(`.poster g[data-tone='${tone}'] {\n  --tone: var(--scene-${tone});`);
  });
});
