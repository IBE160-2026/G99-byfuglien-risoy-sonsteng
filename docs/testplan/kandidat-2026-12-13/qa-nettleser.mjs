// Scripted browser check of the running app (not a unit test, not a human check).
// Usage: node qa-nettleser.mjs <appDir> <outDir>  (PLAYWRIGHT_CORE = path to playwright-core)
import { spawn, execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const app = path.resolve(process.argv[2] ?? '.'), ut = path.resolve(process.argv[3] ?? 'qa-ut');
mkdirSync(ut, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');
const PORT = 3141, URL = `http://127.0.0.1:${PORT}/`, DATA = path.join(tmpdir(), 'qa-plan.json');
const res = { commit: execSync('git rev-parse --short HEAD', { cwd: app }).toString().trim(), sjekker: {} };
let server;
async function start(plan) {
  server?.kill(); await new Promise((r) => setTimeout(r, 500));
  rmSync(DATA, { force: true });
  if (plan) copyFileSync(path.join(app, 'docs/testplan/planfiler', plan), DATA);
  server = spawn(process.execPath, ['--import', 'tsx', 'server/main.ts', '--demo'], { cwd: app, env: { ...process.env, PORT: String(PORT), DATA_FILE: DATA }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`${URL}api/status`)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 200)); }
  throw new Error('server startet ikke');
}
const browser = await chromium.launch({ channel: 'msedge', headless: true });
res.nettleser = `msedge ${browser.version()} (headless)`;
async function side(bredde = 1920, hoyde = 1080) {
  const p = await (await browser.newContext({ viewport: { width: bredde, height: hoyde }, locale: 'nb-NO' })).newPage();
  p.setDefaultTimeout(8000);
  p.dialoger = []; p.on('dialog', (d) => { p.dialoger.push(d.message()); d.dismiss(); });
  await p.goto(URL); await p.getByRole('application').waitFor();
  return p;
}
const bilde = (p, n) => p.screenshot({ path: path.join(ut, `${n}.png`) });
const mars = async (p) => { await p.getByRole('application').getByRole('button').nth(2).click(); await p.locator('.manedsrutenett__dag').first().waitFor(); };
async function sjekk(id, fn) { try { res.sjekker[id] = await fn(); } catch (e) { res.sjekker[id] = { feil: e.message.split('\n')[0] }; } console.log(id, JSON.stringify(res.sjekker[id])); }
async function velgFil(p, fil) {
  await p.getByRole('button', { name: 'Last opp dokument' }).first().click();
  await p.locator('input[type=file]').setInputFiles(path.join(app, 'testdata', fil));
  await p.getByRole('button', { name: /^Analyser dokumentet/ }).click();
}
const DOK = 'TEST-01_EXREG_FROSTLYS_FIKTIV.docx';

await sjekk('FR-13 alle 20 i mars kan åpnes', async () => {
  await start('FIKTIV-20-aktiviteter-sju-kategorier.json');
  const p = await side(); await bilde(p, 'fr13-aar');
  await p.getByRole('button', { name: /^(Forrige|Neste) kalenderår/ }).first().waitFor();
  await mars(p); await bilde(p, 'fr13-mars');
  const tittelI = async () => { const d = p.getByRole('dialog').last(); await d.waitFor(); const t = await d.innerText(); await d.getByRole('button', { name: 'Lukk' }).last().click(); return (t.match(/FIKTIV[^\n]*/) ?? [t.slice(0, 80)])[0]; };
  const sett = new Set();
  const blokker = p.locator('button.aktivitetsblokk');
  for (let i = 0; i < await blokker.count(); i++) { await blokker.nth(i).click(); sett.add(await tittelI()); }
  const flere = p.locator('.manedsrutenett__flere');
  for (let i = 0; i < await flere.count(); i++) {
    await flere.nth(i).click();
    const n = await p.locator('.dagsoversikt__rad').count();
    for (let j = 0; j < n; j++) { await p.locator('.dagsoversikt__rad').nth(j).click(); sett.add(await tittelI()); }
  }
  return { ulikeAktiviteterAapnet: sett.size, blokker: await blokker.count(), flereKnapper: await flere.count() };
});
await sjekk('FR-13 tresifrede tall', async () => {
  await start('FIKTIV-tresifrede-tall.json'); const p = await side(); await bilde(p, 'fr13-tresifret');
  return { kuttetMerke: await p.evaluate(() => [...document.querySelectorAll('.arshjul__merker, .arshjul__merker *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).length) };
});
for (const [b, h] of [[1920, 1080], [1366, 768]]) {
  await sjekk(`Ny aktivitet: datovelger og kategori ${b}x${h}`, async () => {
    await start(); const p = await side(b, h);
    await p.getByRole('button', { name: 'Ny aktivitet' }).click();
    const d = p.getByRole('dialog');
    await d.getByRole('button', { name: /^Lagre/ }).click();
    await d.getByRole('button', { name: 'Åpne datovelger for sluttdato' }).click();
    await p.locator('.datovelger').waitFor(); await p.locator('.datovelger').scrollIntoViewIfNeeded();
    await bilde(p, `datovelger-${b}`);
    const velger = await p.evaluate(() => {
      const v = document.querySelector('.datovelger'), r = v.getBoundingClientRect();
      // Walk up and report every ancestor that clips the picker horizontally.
      const klippere = [];
      for (let a = v.parentElement; a; a = a.parentElement) {
        const s = getComputedStyle(a), x = a.getBoundingClientRect();
        if (s.overflowX !== 'visible' && (r.right > x.right + 1 || r.left < x.left - 1)) klippere.push({ klasse: a.className, utenfor: Math.round(Math.max(r.right - x.right, x.left - r.left)) });
      }
      const knapper = [...v.querySelectorAll('.datovelger__hode button')].map((k) => {
        const q = k.getBoundingClientRect(), t = document.elementFromPoint(q.right - 3, q.top + q.height / 2);
        return { navn: k.getAttribute('aria-label'), bredde: Math.round(q.width), synligHoyreKant: k.contains(t) };
      });
      const meldinger = [...document.querySelectorAll('.felt-gruppe__melding')].map((m) => ({ tekst: m.textContent, klippet: m.scrollWidth > m.clientWidth + 1 }));
      return { velgerBredde: Math.round(r.width), velgerInnholdBredde: v.scrollWidth, klippere, knapper, meldinger };
    });
    await d.getByRole('button', { name: 'Åpne datovelger for sluttdato' }).click();
    const sel = d.locator('select'); const valg = await sel.locator('option').allInnerTexts();
    const lengst = valg.reduce((a, c) => (c.length > a.length ? c : a));
    await sel.selectOption({ label: lengst }); await sel.scrollIntoViewIfNeeded(); await bilde(p, `kategori-${b}`);
    const kategori = await sel.evaluate((s) => {
      const st = getComputedStyle(s), c = document.createElement('canvas').getContext('2d'); c.font = st.font;
      return { valgt: s.selectedOptions[0].text, tekstbredde: Math.round(c.measureText(s.selectedOptions[0].text).width), plass: Math.round(s.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) - 20) };
    });
    return { velger, kategori };
  });
}
await sjekk('NFR-5 fremdrift under analyse (5 s forsinkelse)', async () => {
  await start(); const p = await side();
  await p.route('**/api/analy*', async (r) => { await new Promise((x) => setTimeout(x, 5000)); await r.continue(); });
  await velgFil(p, DOK); await p.waitForTimeout(3000); await bilde(p, 'nfr5');
  return { progressbar: await p.getByRole('progressbar').count(), status: (await p.getByRole('status').allInnerTexts()).join(' ').trim() };
});
for (const [navn, svar] of [['ingen kontakt', null], ['uleselig svar', { status: 200, contentType: 'text/html', body: '<p>x</p>' }], ['intern feil', { status: 500, contentType: 'application/json', body: '{"code":"INTERNAL_ERROR","message":"Noe gikk galt."}' }]]) {
  await sjekk(`FR-20 ${navn}`, async () => {
    await start(); const p = await side();
    await p.route('**/api/analy*', (r) => (svar ? r.fulfill(svar) : r.abort()));
    await velgFil(p, DOK); const m = p.locator('.analyse__melding'); await m.waitFor();
    return { melding: await m.innerText(), nevnerDemo: /demo/i.test(await m.innerText()) };
  });
}
for (const [navn, fil] of [['FR-15 skannet PDF', 'TEKNISK-01_Skannet_oppslag_FIKTIV.pdf'], ['FR-19 uten aktiviteter', 'TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx']]) {
  await sjekk(navn, async () => { await start(); const p = await side(); await velgFil(p, fil); const m = p.locator('.analyse__melding'); await m.waitFor(); return { melding: await m.innerText() }; });
}
await sjekk('NFR-9 TEKNISK-03 vises som tekst', async () => {
  await start(); const p = await side(); await velgFil(p, 'TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx');
  await p.getByRole('button', { name: /Godkjenn/ }).waitFor(); await bilde(p, 'nfr9');
  let alt = "";
  const rader = p.locator("button", { hasText: /^\s*[1-3]\.\s/ });
  for (let i = 0; i < 3; i++) { await rader.nth(i).click(); alt += await p.locator("body").innerText(); alt += (await p.locator("input, textarea").evaluateAll((e) => e.map((x) => x.value))).join(" "); }
  return { antallForslag: await rader.count(), tagSynligSomTekst: alt.includes("<b>"), skriptSomTekst: alt.includes("<script"), injiserteElementer: await p.evaluate(() => document.querySelectorAll("#root script, #root img, #root iframe, #root b").length), dialoger: p.dialoger.length };
});
server?.kill(); await browser.close();
writeFileSync(path.join(ut, 'resultat.json'), JSON.stringify(res, null, 2));
