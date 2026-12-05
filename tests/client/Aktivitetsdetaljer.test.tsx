import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Aktivitetsdetaljer } from '../../client/src/aktivitet/Aktivitetsdetaljer';
import type { Aktivitet } from '../../shared/api';
import { KATEGORIER } from '../../shared/kategorier';
import { aktivitet } from './planeksempler';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const ovelse: Aktivitet = {
  ...aktivitet('2026-03-02', '2026-03-13'),
  tittel: 'Vinterøvelse',
  ansvarsomrade: 'Fiktiv tropp 1',
  kategori: 'Ø',
  merknader: 'Fiktiv merknad.',
};

function vis(endring: Partial<Aktivitet> = {}) {
  const onLukk = vi.fn();
  const onRediger = vi.fn();
  const onSlett = vi.fn();
  const resultat = render(
    <Aktivitetsdetaljer aktivitet={{ ...ovelse, ...endring }} onRediger={onRediger} onSlett={onSlett} onLukk={onLukk} />,
  );
  return { ...resultat, onRediger, onSlett, onLukk };
}

const navnene = () => [...document.querySelectorAll('dl dt')].map((el) => el.textContent);
const verdi = (navn: string) =>
  [...document.querySelectorAll('dl dt')].find((el) => el.textContent === navn)!.nextElementSibling as HTMLElement;

describe('aktivitetsdetaljene', () => {
  it('viser feltene i AD-4 i en definisjonsliste, og ikke noe annet', () => {
    const { container } = vis();
    expect(navnene()).toEqual(['Tittel', 'Startdato', 'Sluttdato', 'Kategori', 'Ansvarsområde', 'Merknader']);
    expect([...container.querySelectorAll('dl dd')].map((el) => el.textContent)).toEqual([
      'Vinterøvelse',
      '02.03.2026',
      '13.03.2026',
      'Ø – Øvelser og oppdrag',
      'Fiktiv tropp 1',
      'Fiktiv merknad.',
    ]);
    // No identifier, field status, source excerpt or origin: only the list and the buttons.
    expect(container.textContent).not.toContain(ovelse.id);
    expect(container.textContent).toBe(`${container.querySelector('dl')!.textContent}RedigerSlettLukk`);
  });

  it.each(KATEGORIER.map((k) => [k.kode, k.navn]))('viser kategori %s som kode og fullt navn', (kode, navn) => {
    vis({ kategori: kode });
    expect(verdi('Kategori').textContent).toBe(`${kode} – ${navn}`);
  });

  it('bevarer avsnitt og linjeskift i merknaden', () => {
    const merknader = 'Første avsnitt.\n\nAndre avsnitt.\nNy linje.';
    vis({ merknader });
    expect(verdi('Merknader').textContent).toBe(merknader);
    expect(verdi('Merknader').classList.contains('aktivitetsdetaljer__merknader')).toBe(true);
  });

  it('viser HTML og skript bokstavelig, uten å lage elementer', () => {
    const merknader = '<script>alert(1)</script> <b>fet</b>';
    const { container } = vis({ merknader, tittel: '<img src=x onerror=alert(1)>', ansvarsomrade: '<i>lag</i>' });
    expect(verdi('Merknader').textContent).toBe(merknader);
    expect(verdi('Tittel').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(verdi('Ansvarsområde').textContent).toBe('<i>lag</i>');
    expect(container.querySelector('script, b, img, i')).toBeNull();
  });

  it('sier tydelig at det ikke er merknader', () => {
    vis({ merknader: '' });
    expect(verdi('Merknader').textContent).toBe('Ingen merknader');
  });

  it.each([
    ['bare mellomrom', '   '],
    ['bare linjeskift', '\n\n'],
    ['mellomrom, tabulator og linjeskift', ' \t\r\n '],
  ])('sier at det ikke er merknader når merknaden har %s', (_navn, merknader) => {
    vis({ merknader });
    expect(verdi('Merknader').textContent).toBe('Ingen merknader');
  });

  it('viser en merknad med innhold uten å fjerne mellomrom og linjeskift rundt', () => {
    const merknader = '  Innrykk.\n';
    vis({ merknader });
    expect(verdi('Merknader').textContent).toBe(merknader);
  });

  it('viser 5 000 tegn og en lang tittel uten mellomrom i sin helhet', () => {
    const merknader = 'a'.repeat(5000);
    const tittel = 'Øvelse'.repeat(60);
    vis({ merknader, tittel });
    expect(verdi('Merknader').textContent).toBe(merknader);
    expect(verdi('Tittel').textContent).toBe(tittel);
  });

  it.each([
    ['Kategori', { kategori: 'X' }, 'X'],
    ['Kategori', { kategori: '' }, ''],
    ['Startdato', { startdato: '2026-02-30' }, '2026-02-30'],
    ['Sluttdato', { sluttdato: 'snart' }, 'snart'],
    ['Sluttdato', { sluttdato: '' }, ''],
  ])('viser en ukjent verdi i planfilen slik den er lagret (%s: %j)', (navn, endring, vist) => {
    vis(endring);
    expect(verdi(navn).textContent).toBe(vist);
  });

  it('har «Rediger», «Slett» og «Lukk» i den rekkefølgen, alle som sekundærknapper, og henter ingenting', () => {
    const { onRediger, onSlett, onLukk } = vis();
    const [rediger, slett, lukk, ...flere] = screen.getAllByRole('button');
    expect(flere).toHaveLength(0);
    expect([rediger!.textContent, slett!.textContent, lukk!.textContent]).toEqual(['Rediger', 'Slett', 'Lukk']);
    for (const knapp of [rediger!, slett!, lukk!]) {
      expect(knapp.getAttribute('type')).toBe('button');
      expect(knapp.className).toContain('button button--secondary');
    }
    fireEvent.click(rediger!);
    expect(onRediger).toHaveBeenCalledTimes(1);
    fireEvent.click(slett!);
    expect(onSlett).toHaveBeenCalledTimes(1);
    expect(onLukk).not.toHaveBeenCalled();
    fireEvent.click(lukk!);
    expect(onLukk).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('bryter lange ord, bevarer linjeskift og bruker bare CSS-variabler og aldri fokusfargen', () => {
    const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/aktivitet/Aktivitetsdetaljer.css'), 'utf8');
    expect(css).toMatch(/\.aktivitetsdetaljer\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(css).toMatch(/\.aktivitetsdetaljer__merknader\s*\{[^}]*white-space:\s*pre-wrap/);
    // A grid column that may not be narrower than its longest word would give sideways scrolling.
    expect(css).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    // «Lukk» stands to the right; «Rediger» and «Slett» come to the left (wireframe F3).
    expect(css).toMatch(/\.aktivitetsdetaljer__handlinger\s*\{[^}]*justify-content:\s*flex-end/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).not.toContain('--color-focus');
  });
});
