// @ts-expect-error – .mjs uten typer (måleskript)
import { aarFerdig, manedFerdig, detaljerFerdig, forventetAar, forventetManed } from '../../scripts/nfr6/sluttbetingelser.mjs';
import { afterEach, describe, expect, it } from 'vitest';

afterEach(() => document.body.replaceChildren());

const akt = [
  { tittel: 'FIKTIV A', kategori: 'Ø', ansvarsomrade: 'Lag 1', startdato: '2026-03-30', sluttdato: '2026-04-02' },
  { tittel: 'FIKTIV B', kategori: 'U', ansvarsomrade: 'Lag 2', startdato: '2026-03-10', sluttdato: '2026-03-10' },
];

function hjul(f: { tittel: string; antall: number; fordeling: Record<string, number> }[], endre?: (i: number, t: string) => string) {
  document.body.innerHTML = `<div role="application">${f
    .map((m, i) => {
      const fo = Object.entries(m.fordeling).map(([k, n]) => `${k} ${n}`).join(', ');
      const t = `${m.tittel}, ${m.antall} ${m.antall === 1 ? 'aktivitet' : 'aktiviteter'}${fo ? ': ' + fo : ''}`;
      return `<button aria-label="${endre ? endre(i, t) : t}"></button>`;
    })
    .join('')}</div>`;
}

describe('NFR-6 sluttbetingelser', () => {
  it('regner forventet årshjul fra planen (aktivitet over månedsskifte telles i begge)', () => {
    const f = forventetAar(akt, 2026);
    expect(f[2]).toEqual({ tittel: 'Mars 2026', antall: 2, fordeling: { Ø: 1, U: 1 } });
    expect(f[3]).toEqual({ tittel: 'April 2026', antall: 1, fordeling: { Ø: 1 } });
  });
  it('årsvisning: godtar komplett hjul, avviser feil år, antall, kategori og manglende knapper', () => {
    const f = forventetAar(akt, 2026);
    hjul(f);
    expect(aarFerdig(f)).toBe(true);
    hjul(f, (i, t) => (i === 2 ? `Valgt: ${t}` : t));
    expect(aarFerdig(f)).toBe(true); // valgt måned har prefikset «Valgt: »
    hjul(f, (i, t) => (i === 0 ? t.replace('2026', '2025') : t));
    expect(aarFerdig(f)).toBe(false);
    hjul(f, (i, t) => (i === 2 ? t.replace('2 aktiviteter', '1 aktivitet') : t));
    expect(aarFerdig(f)).toBe(false);
    hjul(f, (i, t) => (i === 2 ? t.replace('U 1', 'S 1') : t));
    expect(aarFerdig(f)).toBe(false);
    hjul(f.slice(0, 11));
    expect(aarFerdig(f)).toBe(false);
  });
  it('månedsrutenett: kontrollerer overskrift, rader, celler og at hver aktivitet er synlig eller i «+N flere» på en dag den dekker', () => {
    const f = forventetManed(akt, 2026, 3);
    expect(f.rader).toBe(6); // mars 2026: mandag 23. og 30. gir seks uker (9–15 …)
    const rad = (r: number) => `<tr>${Array.from({ length: 7 }, (_, d) => `<td><time datetime="2026-03-${String(r * 7 + d + 1).padStart(2, '0')}"></time>${r === 4 && d === 0 ? '<button class="manedsrutenett__flere"></button>' : ''}</td>`).join('')}</tr>`;
    const tabell = (rader: number, blokk: string) => {
      document.body.innerHTML = `<h1>Mars 2026</h1><table aria-label="Mars 2026"><tbody>${Array.from({ length: rader }, (_, r) => rad(r)).join('')}</tbody></table>${blokk}`;
    };
    // blokk må ligge i tabellen: legg den i første celle
    const medBlokker = (navn: string[]) => {
      tabell(f.rader, '');
      const td = document.querySelector('td')!;
      for (const n of navn) td.insertAdjacentHTML('beforeend', `<div class="aktivitetsblokk" aria-label="${n}, Øvelse, 30. mars"></div>`);
    };
    medBlokker(['FIKTIV A [Ø]', 'FIKTIV B [U]']);
    expect(manedFerdig(f)).toBe(true);
    medBlokker(['FIKTIV A [Ø]']);
    expect(manedFerdig(f)).toBe(false); // B mangler og ingen «+N flere» på 10. mars
    tabell(f.rader - 1, '');
    expect(manedFerdig(f)).toBe(false);
    document.querySelector('h1')!.textContent = 'April 2026';
    expect(manedFerdig(f)).toBe(false);
  });
  it('detaljmodal: krever seks felt i rekkefølge, ingen tomme verdier og riktig tittel og ansvarsområde', () => {
    const dl = (v: string[]) => {
      const n = ['Tittel', 'Startdato', 'Sluttdato', 'Kategori', 'Ansvarsområde', 'Merknader'];
      document.body.innerHTML = `<div role="dialog"><dl>${n.map((x, i) => `<div><dt>${x}</dt><dd>${v[i] ?? ''}</dd></div>`).join('')}</dl></div>`;
    };
    const f = { tittel: 'FIKTIV A', ansvarsomrade: 'Lag 1' };
    dl(['FIKTIV A', '30. mars 2026', '2. april 2026', 'Øvelse', 'Lag 1', 'Ingen merknader']);
    expect(detaljerFerdig(f)).toBe(true);
    dl(['FIKTIV A', '30. mars 2026', '2. april 2026', 'Øvelse', 'Lag 1', '']);
    expect(detaljerFerdig(f)).toBe(false);
    dl(['FIKTIV X', '30. mars 2026', '2. april 2026', 'Øvelse', 'Lag 1', 'x']);
    expect(detaljerFerdig(f)).toBe(false);
    document.body.replaceChildren();
    expect(detaljerFerdig(f)).toBe(false);
  });
});
