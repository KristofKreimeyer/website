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
  try {
    if ((await fetch(BASE)).ok) break;
  } catch {
    /* Server startet noch */
  }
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
    const result = await page.evaluate(() =>
      globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }),
    );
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

// --- Bedienung: Hover, Tastatur, Overlay mit Verlauf, Palettenregal, Zoom auf Mobil ---
const checks = [];
const expect = (name, ok, info = '') => {
  checks.push(ok);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + info}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForSelector('html[data-scene="ready"]');
  await wait(1000);

  // Hover über jedem Objekt: Link aktiv, Detailtext an der Wand
  for (const id of ['about', 'projects', 'writing', 'lab', 'contact']) {
    const box = await page.locator(`a[data-nav="${id}"]`).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await wait(150);
    const active = await page.locator('a[data-active]').evaluateAll((els) => els.map((e) => e.dataset.nav));
    const detail = await page.locator('.wall-detail .wall-title').first().textContent();
    expect(`hover ${id}`, active.length === 1 && active[0] === id && !!detail, JSON.stringify({ active, detail }));
  }
  await page.mouse.move(5, 450);
  await wait(150);
  expect('hover weg', (await page.locator('a[data-active]').count()) === 0);

  // Hover über Spule: Hinweistext nennt die Palette
  const spool = page.locator('.shelf .spool').nth(3);
  const sb = await spool.boundingBox();
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await wait(150);
  const hint = await page.locator('.hint .wall-detail').textContent();
  expect('hover Spule zeigt Palette', /Farbpalette: /.test(hint ?? ''), hint);
  await page.mouse.move(5, 450);

  // Tab-Reihenfolge: erst Objekte, dann Regal, dann Teilen
  await page.evaluate(() => document.body.focus());
  await page.keyboard.press('Tab');
  const order = [];
  for (let i = 0; i < 20; i++) {
    const d = await page.evaluate(() => {
      const e = document.activeElement;
      return (
        e.dataset.nav ?? (e.matches('.shelf input') ? 'spool:' + e.value : e.matches('.share-btn') ? 'share' : e.tagName.toLowerCase() + '.' + e.className)
      );
    });
    order.push(d);
    await page.keyboard.press('Tab');
  }
  console.log('    Tab-Reihenfolge:', order.join(' > '));
  const iNav = order.indexOf('contact'),
    iShelf = order.findIndex((o) => o.startsWith('spool:')),
    iShare = order.indexOf('share');
  expect(
    'Tab: Objekte vor Regal vor Teilen',
    order.slice(order.indexOf('about'), order.indexOf('about') + 5).join() === 'about,projects,writing,lab,contact' && iNav < iShelf && iShelf < iShare,
    order.join(),
  );

  // Tastatur-Fokus auf Objekt zeigt Detail, Enter öffnet Overlay mit Adresse, Esc geht zurück
  await page.focus('a[data-nav="projects"]');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await wait(150);
  expect('Fokus aktiviert Objekt', (await page.locator('a[data-active]').getAttribute('data-nav')) === 'projects');
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog.overlay[open]');
  expect('Enter öffnet Overlay + URL', new URL(page.url()).pathname === '/projects/');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog.overlay[open]'));
  expect('Esc schließt, URL zurück', new URL(page.url()).pathname === '/');
  await page.click('a[data-nav="about"]');
  await page.waitForSelector('dialog.overlay[open]');
  await page.goBack();
  await page.waitForFunction(() => !document.querySelector('dialog.overlay[open]'));
  expect('Zurück schließt Overlay', new URL(page.url()).pathname === '/');
  await page.goForward();
  await page.waitForSelector('dialog.overlay[open]');
  expect('Vor öffnet Overlay', new URL(page.url()).pathname === '/about/' || (await page.locator('dialog.overlay[open]').count()) === 1);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog.overlay[open]'));

  // Palette per Tastatur wählen
  const before = await page.locator('.shelf input:checked').getAttribute('value');
  await page.focus('.shelf input:checked');
  await page.keyboard.press('ArrowRight');
  await wait(150);
  const pal = await page.evaluate(() => document.documentElement.dataset.palette);
  const checked = await page.locator('.shelf input:checked').getAttribute('value');
  expect('Pfeiltaste wählt Palette', pal === checked && pal !== before, `${before}>${pal}/${checked}`);
  await ctx.close();
}

{
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForSelector('html[data-scene="ready"]');
  await wait(1000);
  await page.locator('.shelf-zoom').tap();
  await wait(300);
  expect('Mobil: Tipp aufs Regal zoomt', (await page.locator('.shelf-layer[data-zoomed]').count()) === 1 && (await page.locator('.shelf-bar').count()) === 1);
  await page.locator('.shelf-bar button').tap();
  await wait(300);
  expect('Mobil: Fertig beendet Zoom', (await page.locator('.shelf-layer[data-zoomed]').count()) === 0);
  await ctx.close();
}
failures += checks.filter((c) => !c).length;

await browser.close();
stop();
process.exit(failures ? 1 : 0);
