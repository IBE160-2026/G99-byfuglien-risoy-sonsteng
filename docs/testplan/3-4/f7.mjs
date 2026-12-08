// Story 3.4: F7 i headless Edge via CDP (ingen nye avhengigheter), som 3-3b-r4/topbar.mjs. CSS-px, DPR 1.
// Forutsetter `npm run demo` på 127.0.0.1:3000, Edge på standardstien og port 9334 ledig. Engangsverktøy, ikke en del av `npm test`.
// Bruk: node docs/testplan/3-4/f7.mjs <utmappe>
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const UT = path.resolve(process.argv[2]);
const ROT = path.resolve(import.meta.dirname, '../../..');
const PORT = 9334;
const URL = 'http://127.0.0.1:3000/';
mkdirSync(UT, { recursive: true });
const tmp = mkdtempSync(path.join(tmpdir(), 'f7-'));
const TEST01 = path.join(ROT, 'testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx');
const TEKNISK03 = path.join(ROT, 'testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx');
// Demo-dokumenter gjenkjennes på innhold, ikke filnavn (AD-11), så en kopi med langt navn uten mellomrom gir samme svar.
const LANGT = path.join(tmp, `${'Ordre_vinteroevelse_FROSTLYS_'.repeat(6)}FIKTIV.docx`);
copyFileSync(TEST01, LANGT);

const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(path.join(tmpdir(), 'edge-'))}`, 'about:blank'], { stdio: 'ignore' });
const vent = (ms) => new Promise((r) => setTimeout(r, ms));
let mal;
for (let i = 0; i < 50 && !mal; i++) {
  await vent(200);
  try { mal = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(mal.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const svar = new Map();
let vedPause = null;
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id) svar.get(m.id)?.(m);
  else if (m.method === 'Fetch.requestPaused') vedPause?.(m.params);
});
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; svar.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const js = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.result?.value;
const bilde = async (navn) => writeFileSync(path.join(UT, navn), Buffer.from((await cdp('Page.captureScreenshot', { captureBeyondViewport: true })).result.data, 'base64'));
async function vent_pa(expr, ms = 8000) {
  for (let t = 0; t < ms; t += 100) { if (await js(expr)) return true; await vent(100); }
  return false;
}
const TASTER = {
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
};
async function trykk(navn) {
  const { text, ...t } = TASTER[navn];
  await cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...t, ...(text && { text }) });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...t });
  await vent(150);
}
const PLAN = `fetch('/api/activities').then((r) => r.text())`;
const FOKUS = `(() => { const a = document.activeElement; return a ? (a.tagName + ' ' + (a.getAttribute('aria-current') ? '[aria-current] ' : '') + a.textContent.trim().slice(0, 60)) : null; })()`;
const AKTIV_H2 = `document.querySelector('.aktivt-forslag h2')?.textContent`;

async function tilF7(fil, bredde, hoyde) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: bredde, height: hoyde, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL });
  await vent_pa(`!!document.querySelector('.app-header button')`);
  await vent(600);
  await js(`[...document.querySelectorAll('.app-header button')].find((e) => e.textContent.includes('Last opp dokument')).click()`);
  await vent(300);
  const { root } = (await cdp('DOM.getDocument', { depth: -1, pierce: true })).result;
  const { nodeId } = (await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: 'input[type=file]' })).result;
  await cdp('DOM.setFileInputFiles', { nodeId, files: [fil] });
  await vent(200);
  await js(`[...document.querySelectorAll('[role=dialog] button')].find((e) => e.textContent.includes('Analyser dokumentet')).click()`);
  return vent_pa(`document.querySelector('h1')?.textContent.startsWith('Gjennomgang – ')`);
}

const LAYOUT = `(() => {
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.top), Math.round(b.bottom)]; };
  const soner = [...document.querySelectorAll('.gjennomgang__sone')].map((s) => ({ h2: s.querySelector('h2')?.textContent, r: r(s), overflow: s.scrollWidth > s.clientWidth + 1 }));
  const utenfor = [...document.querySelectorAll('.gjennomgang *')].filter((el) => { const b = el.getBoundingClientRect(); return b.width > 0 && (b.right > innerWidth + 1 || b.left < -1); }).length;
  return { vindu: innerWidth + 'x' + innerHeight, h1: document.querySelector('h1').textContent.length + ' tegn', h1Fokus: document.activeElement === document.querySelector('h1'), horisontalRull: document.documentElement.scrollWidth > innerWidth, elementerUtenforVindu: utenfor, soner, teller: document.querySelector('.gjennomgangsteller')?.textContent };
})()`;

const res = {};
await cdp('DOM.enable');
await cdp('Page.navigate', { url: URL });
await vent(1200);
const planFor = await js(PLAN);

// 1. Layout ved 1366 og 1920 med TEST-01, TEKNISK-03 og langt filnavn.
for (const [b, h] of [[1366, 768], [1920, 1080]]) {
  for (const [navn, fil] of [['TEST-01', TEST01], ['TEKNISK-03', TEKNISK03], ['langt-filnavn', LANGT]]) {
    const ok = await tilF7(fil, b, h);
    res[`${b} ${navn}`] = ok ? await js(LAYOUT) : 'F7 ble ikke vist';
    if (ok) await bilde(`F7-${b}-${navn}.png`);
  }
  // Skjult oversikt (to soner).
  await tilF7(TEST01, b, h);
  await js(`[...document.querySelectorAll('.forslagsoversikt button')].find((e) => e.textContent.trim() === 'Skjul').click()`);
  await vent(300);
  res[`${b} TEST-01 skjult`] = await js(LAYOUT);
  await bilde(`F7-${b}-TEST-01-skjult.png`);
}

// 2. Lange titler, verdier og kildeutdrag uten mellomrom (svaret byttes ut i nettleseren; serveren berøres ikke).
const langt = (s, n) => s.repeat(Math.ceil(n / s.length)).slice(0, n);
const felt = (verdi, status = 'ok') => ({ verdi, status });
const kunstig = {
  demoMode: true,
  forslag: [1, 2].map((id) => ({
    id,
    tittel: felt(langt('Vintersamlingstroppsoevelse', 180)),
    ansvarsomrade: felt(langt('Troppsassistentnestkommanderende', 120)),
    startdato: felt('2027-03-01'),
    sluttdato: felt('2027-02-01', 'ugyldig'),
    kategori: felt('X', 'usikker'),
    merknader: felt(`${langt('Lang_merknad_uten_mellomrom_', 600)}\n\nAndre avsnitt.`),
    kildeutdrag: [{ tekst: langt('Kildeutdrag_uten_mellomrom_', 900), status: 'verifisert' }, { tekst: 'Kort utdrag.', status: 'ikke verifisert' }],
  })),
};
await cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/analyze*' }] });
vedPause = (p) => cdp('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'application/json; charset=utf-8' }], body: Buffer.from(JSON.stringify(kunstig)).toString('base64') });
for (const [b, h] of [[1366, 768], [1920, 1080]]) {
  const ok = await tilF7(LANGT, b, h);
  res[`${b} lange tekster`] = ok ? await js(LAYOUT) : 'F7 ble ikke vist';
  if (ok) await bilde(`F7-${b}-lange-tekster.png`);
}
await cdp('Fetch.disable');
vedPause = null;

// 3. «Aktiv»: farge og ramme uten fokus, sammenlignet med fokusfargen.
await tilF7(TEST01, 1366, 768);
res['Aktiv uten fokus'] = await js(`(() => {
  document.activeElement?.blur();
  const k = document.querySelector('.forslagsoversikt__forslag--aktiv'); const s = getComputedStyle(k);
  const fokus = getComputedStyle(document.documentElement).getPropertyValue('--color-focus').trim();
  const verdier = [s.borderTopColor, s.backgroundColor, s.color, s.outlineColor, getComputedStyle(k.querySelector('.forslagsoversikt__behandling')).color];
  return { tekst: k.querySelector('.forslagsoversikt__behandling').textContent, ramme: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, bakgrunn: s.backgroundColor, tekstfarge: s.color, outline: s.outlineStyle, fokusfarge: fokus, brukerFokusfarge: verdier.some((v) => v.replace(/\\s/g, '') === 'rgb(199,80,0)') };
})()`);

// 4. Tastatur i ekte nettleser: piltaster, Enter og Space, ett tabulatorstopp, fokus ved skjul og vis.
const t = {};
t.start = { fokus: await js(FOKUS), aktiv: await js(AKTIV_H2) };
await js(`document.querySelector('.forslagsoversikt__forslag').focus()`);
await trykk('ArrowUp');
t.pilOppPaForste = await js(FOKUS);
await trykk('ArrowDown');
t.pilNed = { fokus: await js(FOKUS), aktiv: await js(AKTIV_H2), tabindex: await js(`[...document.querySelectorAll('.forslagsoversikt__forslag')].map((k) => k.tabIndex).join(',')`) };
await trykk('Enter');
t.enter = { fokus: await js(FOKUS), aktiv: await js(AKTIV_H2) };
await trykk('ArrowDown');
await trykk('Space');
t.space = { fokus: await js(FOKUS), aktiv: await js(AKTIV_H2) };
await trykk('Tab');
t.tabFraListen = await js(FOKUS);
await js(`document.querySelector('.forslagsoversikt__forslag[tabindex="0"]').focus()`);
await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...TASTER.Tab, modifiers: 8 });
await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...TASTER.Tab, modifiers: 8 });
await vent(150);
t.shiftTabFraListen = await js(FOKUS);
// Siste element: pil ned gjør ingenting.
await js(`[...document.querySelectorAll('.forslagsoversikt__forslag')].at(-1).focus()`);
await trykk('ArrowDown');
t.pilNedPaSiste = await js(FOKUS);
await js(`[...document.querySelectorAll('.forslagsoversikt button')].find((e) => e.textContent.trim() === 'Skjul').focus()`);
await trykk('Enter');
t.etterSkjul = { fokus: await js(FOKUS), ariaExpanded: await js(`document.activeElement.getAttribute('aria-expanded')`), oversiktFinnes: await js(`!!document.querySelector('.forslagsoversikt')`), aktiv: await js(AKTIV_H2) };
await trykk('Space');
t.etterVisAlle = { fokus: await js(FOKUS), oversiktFinnes: await js(`!!document.querySelector('.forslagsoversikt')`), aktiv: await js(AKTIV_H2) };
res.tastatur = t;

// 5. Gråtoner (Achromatopsia) med et forslag som har blokkerende og usikre felt.
await cdp('Emulation.setEmulatedVisionDeficiency', { type: 'achromatopsia' });
for (const [b, h] of [[1366, 768], [1920, 1080]]) {
  await cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/analyze*' }] });
  vedPause = (p) => cdp('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'application/json; charset=utf-8' }], body: Buffer.from(JSON.stringify({ demoMode: true, forslag: [
    { id: 1, tittel: felt('Skytedag'), ansvarsomrade: felt('', 'manglende'), startdato: felt('2027-03-24'), sluttdato: felt('2027-03-20', 'ugyldig'), kategori: felt('U', 'usikker'), merknader: felt(''), kildeutdrag: [{ tekst: 'Skytedag for troppen tirsdag 24. mars.', status: 'verifisert' }, { tekst: 'Skyting avsluttes 20. mars.', status: 'ikke verifisert' }] },
    { id: 2, tittel: felt('Kurs'), ansvarsomrade: felt('1. tropp'), startdato: felt('2027-04-01'), sluttdato: felt('2027-04-01'), kategori: felt('U'), merknader: felt(''), kildeutdrag: [] },
  ] })).toString('base64') });
  await tilF7(TEST01, b, h);
  await cdp('Fetch.disable');
  vedPause = null;
  await js(`document.activeElement?.blur()`);
  await bilde(`F7-${b}-graatoner.png`);
}
await cdp('Emulation.setEmulatedVisionDeficiency', { type: 'none' });

// 6. Planen er uendret etter alle analysene og handlingene.
res.planUendret = (await js(PLAN)) === planFor;

writeFileSync(path.join(UT, 'resultat.json'), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
ws.close();
edge.kill();
process.exit(0);
