// NFR-6: sluttbetingelser for N1–N5, samsvar med testplan §3.2 «Målingen er ferdig når».
// Forventet innhold regnes ut fra planfilen (ikke fra appen); betingelsene kjøres i nettleseren og er selvstendige funksjoner
// (de serialiseres av Playwright), og testes i tests/client/nfr6-sluttbetingelser.test.ts.
const MANEDER = ['Januar', 'Februar', 'Mars', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Desember'];
const pad = (n) => String(n).padStart(2, '0');
const siste = (ar, m) => new Date(Date.UTC(ar, m, 0)).getUTCDate();
const berorer = (a, ar, m) => a.startdato <= `${ar}-${pad(m)}-${siste(ar, m)}` && a.sluttdato >= `${ar}-${pad(m)}-01`;

/** Forventet årshjul: tittel, antall og kategorifordeling for hver av de 12 månedene. */
export function forventetAar(aktiviteter, ar) {
  return MANEDER.map((navn, i) => {
    const fordeling = {};
    let antall = 0;
    for (const a of aktiviteter) if (berorer(a, ar, i + 1)) { antall++; fordeling[a.kategori] = (fordeling[a.kategori] ?? 0) + 1; }
    return { tittel: `${navn} ${ar}`, antall, fordeling };
  });
}

/** Forventet månedsvisning: overskrift, antall ukerader og aktivitetene som berører måneden. */
export function forventetManed(aktiviteter, ar, m) {
  const mandag = (d) => { const x = new Date(Date.UTC(ar, m - 1, d)); return d - ((x.getUTCDay() + 6) % 7); };
  const rader = Math.floor((mandag(siste(ar, m)) - mandag(1)) / 7) + 1;
  return {
    tittel: `${MANEDER[m - 1]} ${ar}`,
    rader,
    aktiviteter: aktiviteter.filter((a) => berorer(a, ar, m)).map((a) => ({ navn: `${a.tittel} [${a.kategori}]`, fra: a.startdato, til: a.sluttdato })),
  };
}

/** N1 og N3: alle 12 månedsknapper viser riktig år, antall og kategorifordeling. */
export function aarFerdig(f) {
  const knapper = [...document.querySelectorAll('[role="application"] button, [role="application"] [role="button"]')]
    .map((k) => (k.getAttribute('aria-label') ?? '').replace(/^Valgt: /, '')) // den valgte måneden har prefikset «Valgt: »
    .filter((t) => /^\S+ \d{4}, \d+ aktivitet/.test(t));
  if (knapper.length !== 12) return false;
  return f.every((m, i) => {
    const t = knapper[i];
    const antall = Number((/, (\d+) aktivitet/.exec(t) ?? [])[1]);
    const rest = t.includes(': ') ? t.split(': ').slice(1).join(': ') : '';
    const fordeling = {};
    for (const del of rest ? rest.split(', ') : []) { const [k, n] = del.split(' '); fordeling[k] = Number(n); }
    const a = Object.entries(fordeling).sort().join('|');
    const b = Object.entries(m.fordeling).sort().join('|');
    return t.startsWith(`${m.tittel},`) && antall === m.antall && a === b;
  });
}

/** N2 og N4: overskrift, hele rutenettet og alle månedens aktiviteter (som blokk, eller i en «+N flere» på en dag de dekker). */
export function manedFerdig(f) {
  if (document.querySelector('h1')?.textContent !== f.tittel) return false;
  const tabell = document.querySelector('table[aria-label]');
  if (!tabell || tabell.getAttribute('aria-label') !== f.tittel) return false;
  if (tabell.querySelectorAll('tbody tr').length !== f.rader || tabell.querySelectorAll('tbody td time').length !== f.rader * 7) return false;
  const blokker = new Set([...tabell.querySelectorAll('.aktivitetsblokk')].map((b) => (b.getAttribute('aria-label') ?? '').split(', ')[0]));
  const flereDatoer = [...tabell.querySelectorAll('.manedsrutenett__flere')].map((k) => k.closest('td')?.querySelector('time')?.getAttribute('datetime') ?? '');
  return f.aktiviteter.every((a) => blokker.has(a.navn) || flereDatoer.some((d) => d >= a.fra && d <= a.til));
}

/** N5: modalen har alle seks feltene, tittel og ansvarsområde som i planen, og ingen tomme verdier. */
export function detaljerFerdig(f) {
  const d = document.querySelector('[role="dialog"]');
  if (!d) return false;
  const navn = [...d.querySelectorAll('dt')].map((x) => x.textContent?.trim());
  const verdi = [...d.querySelectorAll('dd')].map((x) => x.textContent?.trim() ?? '');
  const ventet = ['Tittel', 'Startdato', 'Sluttdato', 'Kategori', 'Ansvarsområde', 'Merknader'];
  return navn.length === 6 && ventet.every((n, i) => navn[i] === n) && verdi.length === 6 && verdi.every((v) => v !== '') && verdi[0] === f.tittel && verdi[4] === f.ansvarsomrade;
}
