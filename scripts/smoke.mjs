// Smoke-Test: axe (WCAG 2.x A/AA) auf Startseite und Projekte, DE/EN, Desktop/Mobil.
// Optional: SHOTS=<ordner> schreibt Screenshots (reduzierte Bewegung, deterministisch).
// Aufruf: npm run build && npm run test:smoke   (startet selbst `astro preview`)
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, devices } from 'playwright';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const PORT = 4399;
const BASE = `http://localhost:${PORT}`;
const PAGES = ['/', '/en/', '/projects/', '/en/projects/'];
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

const server = spawn('npx', ['astro', 'preview', '--port', String(PORT)], { stdio: 'ignore' });
const stop = () => server.kill();
process.on('exit', stop);

for (let i = 0; i < 60; i++) {
  try { if ((await fetch(BASE)).ok) break; } catch { /* Server startet noch */ }
  await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const setups = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['mobile', { ...devices['iPhone 13'] }],
];
let failures = 0;
for (const [name, opts] of setups) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' });
  for (const path of PAGES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.evaluate(axeSource);
    const result = await page.evaluate(() => globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
    const bad = result.violations.length + errors.length;
    failures += bad;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${name} ${path} axe=${result.violations.length} pageerrors=${errors.length}`);
    for (const v of result.violations) console.log('   ', v.id, v.nodes.length, v.help);
    for (const e of errors) console.log('    pageerror:', e);
    if (shots) await page.screenshot({ path: `${shots}/${name}${path.replace(/\//g, '_')}.png` });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
stop();
process.exit(failures ? 1 : 0);
