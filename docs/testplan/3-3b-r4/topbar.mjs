// R4: measure the top bar in headless Edge via CDP (no new dependencies). CSS pixels, DPR 1.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const UT = process.argv[2];
const PORT = 9333;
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
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) svar.get(m.id)?.(m); });
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; svar.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const js = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.result.value;

const MAAL = `(() => {
  const h = document.querySelector('.app-header');
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.top), Math.round(b.bottom)]; };
  const deler = [...h.querySelectorAll('button, nav, .app-header__product, [class*=demo]')].filter((el) => el.offsetParent !== null);
  const navn = (el) => (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 28);
  const boks = deler.map((el) => ({ navn: navn(el), r: r(el) }));
  const overlapp = [];
  for (let i = 0; i < boks.length; i++) for (let j = i + 1; j < boks.length; j++) {
    const [a, b] = [boks[i].r, boks[j].r];
    const inni = deler[i].contains(deler[j]) || deler[j].contains(deler[i]);
    if (!inni && a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]) overlapp.push(boks[i].navn + ' / ' + boks[j].navn);
  }
  const utenfor = boks.filter((b) => b.r[0] < 0 || b.r[1] > innerWidth).map((b) => b.navn);
  const knapper = [...h.querySelectorAll('button')].map((b) => b.textContent.trim()).filter(Boolean);
  return { vindu: innerWidth + 'x' + innerHeight, headerHoyde: Math.round(h.getBoundingClientRect().height), horisontalRull: document.documentElement.scrollWidth > innerWidth, overlapp, utenfor, knapper, nav: (() => { const n = h.querySelector('.manedsnavigasjon'); return n ? r(n) : null; })() };
})()`;

const res = {};
for (const [b, hgt] of [[1366, 768], [1440, 900], [1536, 864]]) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: b, height: hgt, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: 'http://127.0.0.1:3000/' });
  await vent(1500);
  res[`${b} F1`] = await js(MAAL);
  res[`${b} F1 uten opplasting`] = await js(`(() => { const k = [...document.querySelectorAll('.app-header button')].find((e) => e.textContent.includes('Last opp')); k.style.display = 'none'; const h = Math.round(document.querySelector('.app-header').getBoundingClientRect().height); k.style.display = ''; return h; })()`);
  writeFileSync(path.join(UT, `F1-${b}.png`), Buffer.from((await cdp('Page.captureScreenshot', { clip: { x: 0, y: 0, width: b, height: 140, scale: 1 } })).result.data, 'base64'));
  for (const mnd of ['august', 'september', 'oktober']) {
    await cdp('Page.navigate', { url: 'http://127.0.0.1:3000/' });
    await vent(1200);
    await js(`[...document.querySelectorAll('.arshjul [role=button]')].find((e) => e.getAttribute('aria-label').toLowerCase().includes('${mnd}')).dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
    await vent(500);
    res[`${b} F2 ${mnd}`] = await js(MAAL);
    if (mnd === 'september') writeFileSync(path.join(UT, `F2-${b}-september.png`), Buffer.from((await cdp('Page.captureScreenshot', { clip: { x: 0, y: 0, width: b, height: 140, scale: 1 } })).result.data, 'base64'));
  }
  if (b === 1366) {
    await cdp('Page.navigate', { url: 'http://127.0.0.1:3000/' });
    await vent(1200);
    await js(`[...document.querySelectorAll('.app-header button')].find((e) => e.textContent.includes('Last opp dokument')).click()`);
    await vent(400);
    res['1366 F6'] = await js(`(() => { const d = document.querySelector('[role=dialog]'); const b = d.getBoundingClientRect(); const k = [...d.querySelectorAll('button')].map((x) => { const r = x.getBoundingClientRect(); return { t: x.textContent.trim(), synlig: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; }); return { dialog: [Math.round(b.top), Math.round(b.bottom), Math.round(b.left), Math.round(b.right)], innenforVindu: b.top >= 0 && b.bottom <= innerHeight, knapper: k }; })()`);
    writeFileSync(path.join(UT, 'F6-1366.png'), Buffer.from((await cdp('Page.captureScreenshot')).result.data, 'base64'));
  }
}
console.log(JSON.stringify(res, null, 1));
ws.close();
edge.kill();
process.exit(0);
