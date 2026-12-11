import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Modal } from '../../client/src/felles/Modal';
import { Manedsvisning } from '../../client/src/maned/Manedsvisning';
import type { Aktivitet } from '../../shared/api';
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

const pa = (tittel: string, startdato: string, sluttdato: string = startdato): Aktivitet => ({
  ...aktivitet(startdato, sluttdato),
  tittel,
});

/** Five activities on 18.03 and three on 12.03. */
const PLAN: Aktivitet[] = [
  pa('Alfa', '2026-03-18'),
  pa('Bravo', '2026-03-18'),
  pa('Charlie', '2026-03-18'),
  pa('Delta', '2026-03-18'),
  pa('Echo', '2026-03-18', '2026-03-19'),
  pa('Foxtrot', '2026-03-12'),
  pa('Golf', '2026-03-12'),
  pa('Hotel', '2026-03-12'),
];

interface Oppsett {
  maned?: number;
  aktiviteter?: Aktivitet[];
  modal?: 'vanlig' | 'sperret';
  onApneAktivitet?: (id: string, utloser: HTMLElement) => void;
}

/** The month view with a month title as in the top bar, and a modal the test can open over it. */
function Side({ maned = 3, aktiviteter = PLAN, modal, onApneAktivitet = () => {} }: Oppsett) {
  const [lukket, setLukket] = useState(false);
  return (
    <>
      <h1 tabIndex={-1} data-fokusmaal="maned">
        Måned
      </h1>
      <button type="button">Utenfor</button>
      <Manedsvisning ar={2026} maned={maned} aktiviteter={aktiviteter} onApneAktivitet={onApneAktivitet} />
      {modal && !lukket && (
        <Modal tittel="Modal" onLukk={() => setLukket(true)} escSperret={modal === 'sperret'}>
          <button type="button">I modalen</button>
        </Modal>
      )}
    </>
  );
}

function vis(oppsett: Oppsett = {}) {
  const resultat = render(<Side {...oppsett} />);
  return { ...resultat, endre: (nytt: Oppsett) => resultat.rerender(<Side {...oppsett} {...nytt} />) };
}

const flere18 = () => screen.getByRole('button', { name: /flere aktivitet(er)? onsdag 18\. mars 2026$/ });
const flere12 = () => screen.getByRole('button', { name: /flere aktivitet(er)? torsdag 12\. mars 2026$/ });
const utenfor = () => screen.getByRole('button', { name: 'Utenfor' });
const liste = () => document.querySelector<HTMLElement>('.dagsoversikt');
const overskrift = () => document.querySelector<HTMLElement>('[data-fokusmaal="dagsoversikt"]')!;
const manedsoverskrift = () => document.querySelector<HTMLElement>('[data-fokusmaal="maned"]')!;
const rader = () => within(within(liste()!).getByRole('list')).getAllByRole('button');
const titler = () => rader().map((rad) => rad.firstElementChild!.textContent);
const lukk = () => within(liste()!).getByRole('button', { name: 'Lukk' });

/** Esc where the focus is; false if something called preventDefault(). */
function esc(egenskaper: KeyboardEventInit = {}): boolean {
  return fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape', ...egenskaper });
}

describe('dagsoversikten i månedsvisningen', () => {
  it('er ikke der før «+N flere» velges', () => {
    vis();
    expect(liste()).toBeNull();
  });

  it('åpnes under rutenettet med alle aktivitetene den dagen og fokus på overskriften, ikke som modal', () => {
    vis();
    fireEvent.click(flere18());
    expect(overskrift().textContent).toBe('Onsdag 18. mars 2026 – 5 aktiviteter');
    expect(titler()).toEqual(['Alfa', 'Bravo', 'Charlie', 'Delta', 'Echo']);
    expect(document.activeElement).toBe(overskrift());
    expect(screen.getByRole('table').compareDocumentPosition(liste()!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('[inert]')).toBeNull();
  });

  it('sorterer radene selv når planen kommer i en annen rekkefølge', () => {
    vis({ aktiviteter: [...PLAN].reverse() });
    fireEvent.click(flere18());
    expect(titler()).toEqual(['Alfa', 'Bravo', 'Charlie', 'Delta', 'Echo']);
    fireEvent.click(flere12());
    expect(titler()).toEqual(['Foxtrot', 'Golf', 'Hotel']);
  });

  it('har rekkefølgen start, slutt, tittel også på en dag der en blokk starter sent', () => {
    // «Mike» has no room on 16. and 17.03 and gets its block on 18.03.
    vis({
      aktiviteter: [
        pa('Alfa', '2026-03-18'),
        pa('Bravo', '2026-03-18'),
        pa('Mike', '2026-03-16', '2026-03-18'),
        pa('Zulu', '2026-03-16', '2026-03-17'),
        pa('Yankee', '2026-03-16', '2026-03-17'),
      ],
    });
    expect(screen.getByRole('button', { name: /^Mike \[.\],.*startet tidligere$/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '+1 flere aktivitet onsdag 18. mars 2026' }));
    expect(titler()).toEqual(['Mike', 'Alfa', 'Bravo']);
    fireEvent.click(screen.getByRole('button', { name: '+1 flere aktivitet mandag 16. mars 2026' }));
    expect(titler()).toEqual(['Yankee', 'Zulu', 'Mike']);
  });

  it('sier på «+N flere» om listen for dagen er åpen', () => {
    vis();
    const utvidet = () => [flere12(), flere18()].map((k) => k.getAttribute('aria-expanded'));
    expect(utvidet()).toEqual(['false', 'false']);
    fireEvent.click(flere18());
    expect(utvidet()).toEqual(['false', 'true']);
    fireEvent.click(flere12());
    expect(utvidet()).toEqual(['true', 'false']);
    fireEvent.click(lukk());
    expect(utvidet()).toEqual(['false', 'false']);
  });

  it('har samme rekkefølge som blokkene i rutenettet', () => {
    vis();
    fireEvent.click(flere18());
    const dagcellen = screen.getByRole('table').querySelector('time[datetime="2026-03-18"]')!.closest('td')!;
    const blokker = [...dagcellen.querySelectorAll('.aktivitetsblokk')].map((b) => b.textContent!.replace(/ \[.*/, ''));
    expect(blokker).toEqual(titler().slice(0, 2));
  });

  it('erstattes av en annen dag, og «Lukk» går da til knappen for den dagen', () => {
    vis();
    fireEvent.click(flere18());
    fireEvent.click(flere12());
    expect(document.querySelectorAll('.dagsoversikt')).toHaveLength(1);
    expect(overskrift().textContent).toBe('Torsdag 12. mars 2026 – 3 aktiviteter');
    expect(titler()).toEqual(['Foxtrot', 'Golf', 'Hotel']);
    expect(document.activeElement).toBe(overskrift());
    fireEvent.click(lukk());
    expect(liste()).toBeNull();
    expect(document.activeElement).toBe(flere12());
  });

  it('forblir åpen når samme knapp velges igjen, med fokus på overskriften', () => {
    vis();
    fireEvent.click(flere18());
    const apen = liste();
    act(() => flere18().focus());
    fireEvent.click(flere18());
    expect(liste()).toBe(apen);
    expect(document.activeElement).toBe(overskrift());
  });

  it('lukkes med «Lukk», med fokus på «+N flere» og rutenettet uendret', () => {
    vis();
    const rutenettet = screen.getByRole('table').outerHTML;
    fireEvent.click(flere18());
    // Open, only «+N flere» says something else.
    expect(screen.getByRole('table').outerHTML.replace('aria-expanded="true"', 'aria-expanded="false"')).toBe(rutenettet);
    fireEvent.click(lukk());
    expect(liste()).toBeNull();
    expect(document.activeElement).toBe(flere18());
    expect(screen.getByRole('table').outerHTML).toBe(rutenettet);
  });

  it.each([
    ['på overskriften', () => overskrift()],
    ['på en rad', () => rader()[0]!],
    ['utenfor listen', () => utenfor()],
    ['i rutenettet', () => flere12()],
  ])('lukkes med Esc med fokus %s, og fokus går til «+N flere» som åpnet den', (_navn, mal) => {
    vis();
    fireEvent.click(flere18());
    act(() => mal().focus());
    expect(esc()).toBe(false);
    expect(liste()).toBeNull();
    expect(document.activeElement).toBe(flere18());
  });

  it.each([
    ['en holdt tast', { repeat: true }],
    ['tekstkomposisjon', { isComposing: true }],
  ])('lukkes ikke av Esc fra %s', (_navn, egenskaper) => {
    vis();
    fireEvent.click(flere18());
    expect(esc(egenskaper)).toBe(true);
    expect(liste()).not.toBeNull();
  });

  it('lukkes ikke av en Esc en annen kontroll har brukt, eller av andre taster', () => {
    vis();
    fireEvent.click(flere18());
    utenfor().addEventListener('keydown', (e) => e.preventDefault());
    act(() => utenfor().focus());
    esc();
    fireEvent.keyDown(overskrift(), { key: 'Enter' });
    expect(liste()).not.toBeNull();
  });

  it('lukkes ikke av Esc mens den er sperret med inert', () => {
    const { container } = vis();
    fireEvent.click(flere18());
    container.setAttribute('inert', '');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(liste()).not.toBeNull();
  });

  it('lar Esc i en åpen modal bare virke på modalen, også når tasten holdes', () => {
    const { endre } = vis();
    fireEvent.click(flere18());
    endre({ modal: 'vanlig' });
    expect(screen.getByRole('dialog')).toBeTruthy();
    esc();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(liste()).not.toBeNull();
    esc({ repeat: true });
    expect(liste()).not.toBeNull();
    esc();
    expect(liste()).toBeNull();
  });

  it('består når modalen ikke lukker på Esc, også ved holdt tast', () => {
    const { endre } = vis();
    fireEvent.click(flere18());
    endre({ modal: 'sperret' });
    esc();
    esc({ repeat: true });
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(liste()).not.toBeNull();
  });

  it('lytter ikke på Esc når den er lukket', () => {
    vis();
    fireEvent.click(flere18());
    fireEvent.click(lukk());
    act(() => manedsoverskrift().focus());
    expect(esc()).toBe(true);
    expect(document.activeElement).toBe(manedsoverskrift());
  });

  it.each([
    ['«Lukk»', () => fireEvent.click(lukk())],
    ['Esc', () => esc()],
  ])('%s gir fokus til månedsoverskriften når «+N flere» ikke finnes lenger', (_navn, lukkListen) => {
    const { endre } = vis();
    fireEvent.click(flere18());
    endre({ aktiviteter: PLAN.slice(3) });
    expect(overskrift().textContent).toBe('Onsdag 18. mars 2026 – 2 aktiviteter');
    lukkListen();
    expect(liste()).toBeNull();
    expect(document.activeElement).toBe(manedsoverskrift());
  });

  it('oppdaterer innhold og antall når planen endres, uten å flytte fokus', () => {
    const { endre } = vis();
    fireEvent.click(flere18());
    act(() => utenfor().focus());
    endre({ aktiviteter: [...PLAN, pa('India', '2026-03-18')] });
    expect(overskrift().textContent).toBe('Onsdag 18. mars 2026 – 6 aktiviteter');
    expect(titler()).toContain('India');
    endre({ aktiviteter: [PLAN[0]!] });
    expect(overskrift().textContent).toBe('Onsdag 18. mars 2026 – 1 aktivitet');
    expect(titler()).toEqual(['Alfa']);
    expect(document.activeElement).toBe(utenfor());
  });

  it('lukkes når dagen ikke har aktiviteter lenger, med fokus til månedsoverskriften, og åpner seg ikke igjen', () => {
    const { endre } = vis();
    fireEvent.click(flere18());
    endre({ aktiviteter: PLAN.slice(5) });
    expect(liste()).toBeNull();
    expect(document.activeElement).toBe(manedsoverskrift());
    endre({ aktiviteter: PLAN });
    expect(liste()).toBeNull();
  });

  it('flytter ikke fokus fra en annen kontroll når den lukkes fordi dagen er tom', () => {
    const { endre } = vis();
    fireEvent.click(flere18());
    act(() => utenfor().focus());
    endre({ aktiviteter: [] });
    expect(liste()).toBeNull();
    expect(document.activeElement).toBe(utenfor());
  });

  it('lukkes når måneden byttes, og er fortsatt lukket når man går tilbake', () => {
    const { endre } = vis();
    fireEvent.click(flere18());
    endre({ maned: 4 });
    expect(liste()).toBeNull();
    endre({ maned: 3 });
    expect(liste()).toBeNull();
  });

  it('kaller onApneAktivitet med id og raden, og blir liggende åpen', () => {
    const onApneAktivitet = vi.fn();
    vis({ onApneAktivitet });
    fireEvent.click(flere18());
    const rad = rader()[2]!;
    fireEvent.click(rad);
    expect(onApneAktivitet.mock.calls).toEqual([[PLAN[2]!.id, rad]]);
    expect(liste()).not.toBeNull();
  });

  it('holder ikke fokus inne: Tab hindres ikke, og fokus kan gå ut av listen', () => {
    vis();
    fireEvent.click(flere18());
    act(() => lukk().focus());
    expect(fireEvent.keyDown(lukk(), { key: 'Tab' })).toBe(true);
    act(() => utenfor().focus());
    expect(document.activeElement).toBe(utenfor());
    expect(liste()).not.toBeNull();
  });

  it('en holdt Enter fra «Lukk» åpner ikke listen igjen', () => {
    vis();
    fireEvent.click(flere18());
    fireEvent.click(lukk());
    // A prevented keydown gives no click from the held key.
    expect(fireEvent.keyDown(flere18(), { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(flere18(), { key: 'Enter' })).toBe(true);
  });

  it('kaller ikke fetch når den åpnes, byttes og lukkes', () => {
    vis();
    fireEvent.click(flere18());
    fireEvent.click(flere12());
    fireEvent.click(lukk());
    fireEvent.click(flere18());
    esc();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
