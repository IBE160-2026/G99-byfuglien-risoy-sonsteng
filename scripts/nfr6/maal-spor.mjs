// NFR-6: tar et Performance-spor (CDP Tracing, samme data som ytelsesfanen) for hver navigasjonshandling
// N1–N5 × 3 i én nettleser, og analyserer hvert spor med analyser-spor.ts. FORELØPIG metode (se README.md).
//
// Bruk: node --import tsx scripts/nfr6/maal-spor.mjs <app-mappe> <msedge|chrome> <planfil.json> [<ut-mappe>]
// Krever Playwright (playwright-core) i modulstien eller via PLAYWRIGHT_CORE=<sti til playwright-core>.
// <app-mappe> må være bygget (`npm run build`) og ha node_modules. Planfilen kopieres; originalen endres ikke.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir, cpus, totalmem } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { analyser, lesEvents } from './analyser-spor.ts';
import { aarFerdig, manedFerdig, detaljerFerdig, forventetAar, forventetManed } from './sluttbetingelser.mjs';

const [appDir, kanal = 'msedge', planfil, utArg] = process.argv.slice(2);
if (!appDir || !planfil) {
  console.error('Bruk: node --import tsx scripts/nfr6/maal-spor.mjs <app-mappe> <msedge|chrome> <planfil.json> [<ut-mappe>]');
  process.exit(2);
}
const require = createRequire(process.env.PLAYWRIGHT_CORE ? path.resolve(process.env.PLAYWRIGHT_CORE) + '/' : path.join(process.cwd(), 'x.js'));
const { chromium } = process.env.PLAYWRIGHT_CORE ? require(path.resolve(process.env.PLAYWRIGHT_CORE)) : require('playwright-core');

const UT = path.resolve(utArg ?? `nfr6-spor-${kanal}`);
mkdirSync(UT, { recursive: true });
const PLAN = JSON.parse(readFileSync(planfil, 'utf8').replace(/^\uFEFF/, '')).aktiviteter;
const PORT = 3101;
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.join(tmpdir(), `sambandet-nfr6-spor-${kanal}.json`);
copyFileSync(planfil, DATA);
const server = spawn(process.execPath, ['--import', 'tsx', 'server/main.ts'], { cwd: appDir, env: { ...process.env, PORT: String(PORT), DATA_FILE: DATA }, stdio: 'ignore' });
let browser;
try {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`${URL}api/status`)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  browser = await chromium.launch({ channel: kanal, headless: false, args: ['--window-size=1920,1080', '--window-position=0,0'] });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'nb-NO' });
  const page = await ctx.newPage();
  // Merker hver DOM-endring i sporet (UserTiming); analysatoren bruker det siste som «ferdig-punkt».
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      new MutationObserver(() => performance.mark('nfr6-endring')).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    });
  });
  await page.goto(URL);
  await page.getByRole('application').waitFor();
  await page.waitForTimeout(1000);
  const cdp = await ctx.newCDPSession(page);
  const KATEGORIER = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'blink.user_timing', 'benchmark', 'cc', 'viz', 'input', 'latencyInfo'];

  const resultater = [];
  let teller = 0;
  async function mal(id, beskrivelse, handling, ferdig) {
    const hendelser = [];
    const samle = (e) => hendelser.push(...e.value);
    cdp.on('Tracing.dataCollected', samle);
    await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordContinuously', includedCategories: KATEGORIER } });
    await page.evaluate(() => performance.mark('nfr6-start'));
    await handling();
    await page.waitForFunction(ferdig.funksjon, ferdig.forventet, { timeout: 10_000 }); // feiler hardt: ingen måling uten full målvisning
    await page.waitForTimeout(800); // la siste ramme bli presentert før sporet stoppes
    const ferdigSignal = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
    await cdp.send('Tracing.end');
    await ferdigSignal;
    cdp.off('Tracing.dataCollected', samle);
    const fil = path.join(UT, `${String(++teller).padStart(2, '0')}-${id}.json`);
    writeFileSync(fil, JSON.stringify({ traceEvents: hendelser }));
    const a = analyser(lesEvents(hendelser));
    const rad = { id, beskrivelse, spor: path.basename(fil), ...(a.ok ? { ms: a.ms, eventTimingMs: a.hendelseTimingMs, inndata: a.inndataType } : { feil: a.grunn }) };
    console.log(JSON.stringify(rad));
    resultater.push(rad);
  }

  const aar = () => page.getByRole('navigation', { name: 'Kalenderår' });
  for (const [knapp, til] of [['Neste', 2027], ['Neste', 2028], ['Forrige', 2027]]) {
    await mal('N1', `${knapp} kalenderår → ${til}`, () => aar().getByRole('button', { name: new RegExp(`^${knapp} kalenderår`) }).click(),
      { funksjon: aarFerdig, forventet: forventetAar(PLAN, til) });
  }
  await aar().getByRole('button', { name: /^Forrige kalenderår/ }).click();
  await page.waitForTimeout(500);
  for (const [nr, navn] of [[3, 'Mars'], [6, 'Juni'], [12, 'Desember']]) {
    await mal('N2', `årsvisning 2026 → ${navn.toLowerCase()} 2026`, () => page.getByRole('application').getByRole('button').nth(nr - 1).click(),
      { funksjon: manedFerdig, forventet: forventetManed(PLAN, 2026, nr) });
    await mal('N3', `${navn.toLowerCase()} 2026 → årsvisning`, () => page.getByRole('button', { name: 'Til årsvisning (2026)' }).click(),
      { funksjon: aarFerdig, forventet: forventetAar(PLAN, 2026) });
  }
  await page.getByRole('application').getByRole('button').nth(11).click();
  await page.waitForTimeout(800);
  for (const [retning, til, ar, mnd] of [['Neste', 'Januar 2027', 2027, 1], ['Forrige', 'Desember 2026', 2026, 12], ['Forrige', 'November 2026', 2026, 11]]) {
    await mal('N4', `${retning.toLowerCase()} måned → ${til}`, () => page.getByRole('navigation', { name: 'Måned' }).getByRole('button', { name: new RegExp(`^${retning} måned`) }).click(),
      { funksjon: manedFerdig, forventet: forventetManed(PLAN, ar, mnd) });
  }
  const navnene = [...new Set(await page.locator('.aktivitetsblokk').evaluateAll((b) => b.map((x) => (x.getAttribute('aria-label') ?? '').split(',')[0])))].slice(0, 3);
  for (const navn of navnene) {
    const blokk = page.locator('.aktivitetsblokk', { hasText: navn }).first();
    await mal('N5', `åpne «${navn}»`, () => blokk.click(), { funksjon: detaljerFerdig, forventet: { tittel: navn.replace(/ \[.*\]$/, ''), ansvarsomrade: PLAN.find((a) => `${a.tittel} [${a.kategori}]` === navn)?.ansvarsomrade } });
    await page.getByRole('dialog').getByRole('button', { name: 'Lukk' }).click();
    await page.waitForTimeout(500);
  }

  const maks = {};
  for (const r of resultater) maks[r.id] = Math.max(maks[r.id] ?? 0, r.ms ?? Infinity);
  const ut = {
    status: 'FORELØPIG – automatisk analyse av Performance-spor; ikke formell NFR-6-måling før metoden er godkjent',
    kanal, versjon: browser.version(), tid: new Date().toISOString(), node: process.version,
    maskin: { cpu: cpus()[0]?.model, kjerner: cpus().length, minneGB: Math.round(totalmem() / 2 ** 30) },
    vindu: '1920×1080 (headed)', planfil: path.basename(planfil), app: appDir,
    hoyestePerType: maks, alleUnder1s: resultater.every((r) => typeof r.ms === 'number' && r.ms < 1000), resultater,
  };
  writeFileSync(path.join(UT, `oppsummering-${kanal}.json`), JSON.stringify(ut, null, 2));
  console.log(kanal, ut.versjon, JSON.stringify(maks), 'alle < 1 s:', ut.alleUnder1s);
} finally {
  await browser?.close();
  server.kill();
}
