// Ladeverhalten der Startseite auf einem simulierten Pixel 7 (CPU 4× gedrosselt, 1,6 Mbit/s, 150 ms Latenz).
// Gibt Median von LCP und FCP sowie den größten CLS aus. Grenzwerte: LCP_BUDGET_MS (Standard 1500), CLS_BUDGET (Standard 0,01).
// Aufruf: npm run build && npm run test:perf   (startet selbst `astro preview`; RUNS=<n> ändert die Zahl der Durchläufe)
import { chromium, devices } from 'playwright';
import { serve } from './serve.mjs';

const PORT = 4398;
const BASE = `http://localhost:${PORT}`;
const RUNS = Number(process.env.RUNS ?? 7);
const LCP_BUDGET = Number(process.env.LCP_BUDGET_MS ?? 1500);
const CLS_BUDGET = Number(process.env.CLS_BUDGET ?? 0.01);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

const stop = await serve(PORT);
process.on('exit', stop);

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const lcp = [],
  fcp = [],
  cls = [];
for (let i = 0; i < RUNS; i++) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await page.addInitScript(() => {
    window.__m = { lcp: 0, cls: 0 };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__m.lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.waitForTimeout(4500);
  const m = await page.evaluate(() => ({ ...window.__m, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0 }));
  lcp.push(m.lcp);
  fcp.push(m.fcp);
  cls.push(m.cls);
  await ctx.close();
}
await browser.close();
stop();

const result = { lcp: median(lcp), fcp: median(fcp), cls: Math.max(...cls) };
console.log(
  `LCP Median ${Math.round(result.lcp)} ms (Budget ${LCP_BUDGET}) | FCP Median ${Math.round(result.fcp)} ms | CLS max ${result.cls.toFixed(4)} (Budget ${CLS_BUDGET}) | ${RUNS} Durchläufe`,
);
const ok = result.lcp <= LCP_BUDGET && result.cls <= CLS_BUDGET;
if (!ok) console.log('FAIL: Budget überschritten');
process.exit(ok ? 0 : 1);
