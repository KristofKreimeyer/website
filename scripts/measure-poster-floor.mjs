/**
 * Misst je Palette, wie viel dunkler der Boden der beleuchteten 3D-Szene gegenüber dem flachen Poster ist,
 * und schlägt den Faktor `posterFloor` für `src/data/palettes.ts` vor (Faktor = Luminanz 3D / Luminanz Poster).
 * Bei Änderungen an Licht (`light`, Lampen, Belichtung), Dielenfarben oder Paletten neu laufen lassen.
 *
 * Voraussetzung: gebaute Seite läuft (`npm run build && npm run preview -- --port 4399`) und Playwright ist
 * installiert (`npm i --no-save playwright`, nicht Teil des Projekts).
 * Aufruf: node scripts/measure-poster-floor.mjs [http://localhost:4399/]
 */
import { chromium } from 'playwright';
import { PALETTES } from '../src/data/palettes.ts';

const URL = process.argv[2] ?? 'http://localhost:4399/';
const VIEW = { width: 1440, height: 900 };
// Dielen-Punkte ohne Teppich/Möbel (Bildschirmpixel bei 1440×900), jeweils Mittel über 9×9 Pixel.
const POINTS = [
  [450, 640],
  [520, 610],
  [800, 760],
  [760, 720],
  [850, 700],
  [600, 740],
];
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const decoder = await (await browser.newContext()).newPage();
await decoder.goto('about:blank');
const read = (b64) =>
  decoder.evaluate(
    async ({ b64, POINTS }) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      return POINTS.map(([x, y]) => {
        const d = ctx.getImageData(x - 4, y - 4, 9, 9).data;
        const s = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) {
          s[0] += d[i];
          s[1] += d[i + 1];
          s[2] += d[i + 2];
        }
        return s.map((v) => v / (d.length / 4));
      });
    },
    { b64, POINTS },
  );

console.log('Palette'.padEnd(18), 'Faktor (Mittel)', ' Streuung');
for (const palette of PALETTES) {
  const context = await browser.newContext({ viewport: VIEW });
  await context.addInitScript((id) => localStorage.setItem('palette', id), palette.id);
  const page = await context.newPage();
  await page.goto(URL);
  await page.waitForSelector('.stage[data-ready]', { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: '.poster g { filter: none !important } .stage canvas { opacity: 1 !important; transition: none !important }' });
  const scene = await read((await page.screenshot()).toString('base64'));
  await page.addStyleTag({ content: '.stage .poster { visibility: visible !important } .stage canvas { visibility: hidden !important }' });
  await page.waitForTimeout(300);
  const poster = await read((await page.screenshot()).toString('base64'));
  const ratios = POINTS.map((_, i) => lum(scene[i]) / lum(poster[i]));
  console.log(palette.id.padEnd(18), mean(ratios).toFixed(2).padStart(6), '        ', `${Math.min(...ratios).toFixed(2)}–${Math.max(...ratios).toFixed(2)}`);
  await context.close();
}
await browser.close();
