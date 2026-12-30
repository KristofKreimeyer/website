# website

Portfolio mit isometrischer 3D-Navigation (Astro, React, react-three-fiber).

```bash
npm install
npm run dev
npm run build   # Typprüfung und Build
```

Die Navigation im DOM ist die echte Navigation: fünf echte Links (`nav[aria-label]`, server-gerendert) liegen unsichtbar, aber fokussierbar über den Objekten der Szene. Die 3D-Szene selbst ist rein visuell.
Die Texte (`src/data/pages.ts`, `src/data/summary.ts`) sind echt; die Seite bleibt bis zum Livegang auf `noindex` (siehe `src/layouts/Base.astro`).

## Poster-Boden und Reload

Beim Laden zeigt die Seite zuerst einen flachen SVG-Poster, danach blendet der 3D-Canvas in 0,3 s darüber ein (ohne Bewegungswunsch hart). Damit der Boden dabei nicht aufblitzt, bekommt der Poster-Boden je Palette einen Helligkeitsfaktor (`posterFloor` in `src/data/palettes.ts`, CSS-Variable `--poster-floor`). **Bei Änderungen an Licht, Dielenfarben oder Paletten neu messen:** Seite bauen und mit `npm run preview -- --port 4399` starten, dann `npm i --no-save playwright && node scripts/measure-poster-floor.mjs` (gibt je Palette den Faktor aus) und die Werte eintragen.

## Prüfkette

| Befehl | Prüft |
| --- | --- |
| `npm run check:palettes` | Kontrast aller Paletten |
| `npm run lint` | ESLint (TypeScript ohne `any`, Hooks-Regeln, jsx-a11y) |
| `npm test` | Unit-Tests (Vitest): Projektion, Voxel, Zufall, Seiteninhalte, `llms.txt` |
| `npm run build` | `astro check` und Build |
| `npm run test:smoke` | Playwright + axe (WCAG 2.x A/AA) auf Start- und Projektseite, DE/EN, Desktop/Mobil; `SHOTS=<ordner>` speichert Screenshots |
| `npm run test:perf` | LCP, FCP und CLS der Startseite (Pixel 7, gedrosselt), mit Grenzwerten |
| `npm run verify` | alles außer `test:perf` der Reihe nach; dieselben Schritte laufen in `.github/workflows/ci.yml` |

Prettier ist konfiguriert (`npm run format:check`) und auf den Bestand angewendet.
