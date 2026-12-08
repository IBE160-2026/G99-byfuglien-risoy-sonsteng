/**
 * Deleting an activity, F3 → F5 in the same modal (Story 2.6), with the rows of
 * the I/O matrix. The harness stands in for App: it owns the plan, the open
 * activity and the memory of unknown outcomes. App.test.tsx covers the message
 * strip, the views behind and where focus goes there.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AktivitetModal } from '../../client/src/aktivitet/AktivitetModal';
import type { UkjentSletting } from '../../client/src/aktivitet/Slettebekreftelse';
import { useApenAktivitet } from '../../client/src/aktivitet/useApenAktivitet';
import type { Aktivitet } from '../../shared/api';
import { KLIENT_FRIST_MS } from '../../shared/grenser';
import { aktivitet, avbrytUbesvarteKall, jsonSvar, kallMed, stubFetch, tekstSvar, utenSvar, utsatt, type FetchMock } from './fakeApi';

const TEKST = {
  mislyktes: 'Slettingen mislyktes. Aktiviteten er ikke slettet. Prøv igjen.',
  usikker: 'Fikk ikke svar fra appen. Slettingen kan være gjennomført. Kontroller planen før du prøver igjen.',
  mislyktesEtterUkjent:
    'Det siste sletteforsøket mislyktes. Et tidligere forsøk kan likevel være gjennomført. Kontroller planen før du prøver igjen.',
  ikkeFunnet: 'Aktiviteten står fortsatt i planen nå. Kontroller planen før du prøver igjen: et kall uten svar kan bli utført senere.',
  uavklart: 'Det kan ikke avgjøres om slettingen ble gjennomført. Kontroller aktiviteten i planen før du eventuelt sletter den.',
  sletter: 'Sletter … Du kan ikke avbryte eller sende på nytt før appen har svart.',
  sperret: 'Sletting er utilgjengelig til planen er hentet på nytt.',
  henter: 'Henter planen …',
  hentingFeilet: 'Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».',
  borte: 'Aktiviteten finnes ikke lenger i planen.',
};

const mote: Aktivitet = aktivitet(1, { tittel: 'Koordineringsmøte', startdato: '2026-03-18', sluttdato: '2026-03-18', kategori: 'M' });
const annen: Aktivitet = aktivitet(2, { tittel: 'Månedsmøte', kategori: 'M' });

let fetchMock: FetchMock;

beforeEach(() => {
  fetchMock = stubFetch();
});

afterEach(async () => {
  cleanup();
  vi.useRealTimers();
  await avbrytUbesvarteKall();
  vi.unstubAllGlobals();
});

const onPlanEndret = vi.fn<(liste: Aktivitet[]) => void>();
const onSlettet = vi.fn<(melding: { id: string; tekst: string }) => void>();
const onSlettetEtterLukking = vi.fn<(melding: { id: string; tekst: string }) => void>();
/** The owner's memory of unknown outcomes. */
let minne = new Map<string, UkjentSletting>();

function Prove({ start }: { start: Aktivitet[] }) {
  const [aktiviteter, setAktiviteter] = useState(start);
  const modal = useApenAktivitet(aktiviteter);
  const oppdater = (liste: Aktivitet[]) => {
    setAktiviteter(liste);
    onPlanEndret(liste);
  };
  return (
    <>
      <h1 tabIndex={-1} data-fokusmaal="maned">
        Måned
      </h1>
      <button type="button" onClick={(e) => modal.apneAktivitet(mote.id, e.currentTarget)}>
        Åpne
      </button>
      <button type="button" onClick={(e) => modal.apneAktivitet(annen.id, e.currentTarget)}>
        Åpne den andre
      </button>
      {modal.apen && (
        <AktivitetModal
          {...modal.apen}
          onVisning={modal.byttVisning}
          onLukk={modal.lukk}
          onSlettet={(melding) => {
            onSlettet(melding);
            modal.lukkEtterSletting();
          }}
          onSlettetEtterLukking={onSlettetEtterLukking}
          ukjenteSlettinger={minne}
          idag="2026-03-02"
          aktiviteter={aktiviteter}
          onPlanEndret={oppdater}
          startHenting={() => oppdater}
        />
      )}
    </>
  );
}

const dialog = () => screen.getByRole('dialog');
const finnDialog = () => screen.queryByRole('dialog');
const dialognavn = () => dialog().querySelector('h2')!.textContent;
const knapp = (name: string) => screen.getByRole('button', { name });
const handlinger = () => [...dialog().querySelectorAll('button')].map((b) => b.textContent);
const sporsmalet = () => dialog().querySelector('.slettebekreftelse__sporsmal')!.textContent;
const melding = () => dialog().querySelector<HTMLElement>('.ny-aktivitet__melding');
const avsnittene = () => [...(melding()?.querySelectorAll('p') ?? [])].map((p) => p.textContent);
const primar = () => [...dialog().querySelectorAll('.button--primary')].map((b) => b.textContent);
const utilgjengelig = (name: string) => knapp(name).getAttribute('aria-disabled') === 'true';
const arsak = (name: string) =>
  (knapp(name).getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
const esc = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
const deletes = () => kallMed(fetchMock, 'DELETE');
const gets = () => kallMed(fetchMock, 'GET');
const ok = () => new Response(null, { status: 204 });
const planSvar = (...aktiviteter: Aktivitet[]) => jsonSvar(200, { aktiviteter });
const feilsvar = (status: number, code: string, message = 'Fra serveren.') => jsonSvar(status, { code, message });
const manedsoverskriften = () => document.querySelector<HTMLElement>('[data-fokusmaal="maned"]');

function apne(start: Aktivitet[] = [mote, annen]) {
  onPlanEndret.mockReset();
  onSlettet.mockReset();
  onSlettetEtterLukking.mockReset();
  minne = new Map();
  render(
    <StrictMode>
      <Prove start={start} />
    </StrictMode>,
  );
  fireEvent.click(knapp('Åpne'));
}

function apneBekreftelsen(start?: Aktivitet[]) {
  apne(start);
  fireEvent.click(knapp('Slett'));
}

const slett = (name = 'Slett aktiviteten') => fireEvent.click(knapp(name));

const erSlettet = (tekst = 'Koordineringsmøte er slettet.') =>
  waitFor(() => {
    expect(finnDialog()).toBeNull();
    expect(onSlettet).toHaveBeenCalledExactlyOnceWith({ id: mote.id, tekst });
  });

/** An unknown outcome followed by a fetch that answers with the plan. */
async function ukjentSaPlan(...plan: Aktivitet[]) {
  fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
  fetchMock.mockResolvedValueOnce(planSvar(...plan));
  slett();
  await waitFor(() => expect(gets()).toHaveLength(1));
  await act(async () => {});
}

/** An unknown outcome whose fetch the test answers itself. */
async function ukjentMedUtsattPlan() {
  const henting = utsatt();
  fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
  fetchMock.mockReturnValueOnce(henting.lofte);
  slett();
  await waitFor(() => expect(gets()).toHaveLength(1));
  return henting;
}

describe('F3 → «Slett»', () => {
  it('har knappene «Rediger», «Slett», «Lukk», og en holdt Enter på «Slett» gjør ingenting', () => {
    apne();
    expect(handlinger()).toEqual(['Rediger', 'Slett', 'Lukk']);
    expect(fireEvent.keyDown(knapp('Slett'), { key: 'Enter', repeat: true })).toBe(false);
  });

  it('bytter innholdet i samme modal til F5 med «Avbryt» primær, først og fokusert, uten kall', () => {
    apne();
    const modalen = dialog();
    fireEvent.click(knapp('Slett'));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(dialog()).toBe(modalen);
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Slett');
    expect(sporsmalet()).toBe('Slette aktiviteten? «Koordineringsmøte» (18.03.2026) fjernes fra planen. Slettingen kan ikke angres.');
    expect(handlinger()).toEqual(['Avbryt', 'Slett aktiviteten']);
    expect(primar()).toEqual(['Avbryt']);
    expect(knapp('Slett aktiviteten').classList.contains('button--secondary')).toBe(true);
    expect(document.activeElement).toBe(knapp('Avbryt'));
    expect(arsak('Avbryt')).toBe(sporsmalet());
    expect(arsak('Slett aktiviteten')).toBe(sporsmalet());
    expect(fireEvent.keyDown(knapp('Avbryt'), { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(knapp('Slett aktiviteten'), { key: 'Enter', repeat: true })).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('viser perioden for en flerdagsaktivitet, og tittelen som ren tekst', () => {
    apneBekreftelsen([{ ...mote, tittel: '<b>x</b>', startdato: '2026-03-02', sluttdato: '2026-03-13' }]);
    expect(sporsmalet()).toBe('Slette aktiviteten? «<b>x</b>» (02.03.2026–13.03.2026) fjernes fra planen. Slettingen kan ikke angres.');
    expect(dialog().querySelector('b')).toBeNull();
  });

  it.each([
    ['«Avbryt»', () => fireEvent.click(knapp('Avbryt'))],
    ['Esc', () => esc()],
  ])('%s gir F3 med fokus på «Slett», uten kall og uten melding', (_navn, avbryt) => {
    apneBekreftelsen();
    avbryt();
    expect(dialognavn()).toBe('Aktivitetsdetaljer');
    expect(dialog().textContent).toContain('Koordineringsmøte');
    expect(document.activeElement).toBe(knapp('Slett'));
    expect(melding()).toBeNull();
    expect(onSlettet).not.toHaveBeenCalled();
    expect(onPlanEndret).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('det andre klikket i et dobbeltklikk bekrefter ikke', () => {
    apneBekreftelsen();
    fireEvent.click(knapp('Slett aktiviteten'), { detail: 2 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('meldingen om lagrede endringer er borte etter «Slett» og «Avbryt»', async () => {
    apne();
    fireEvent.click(knapp('Rediger'));
    fetchMock.mockResolvedValueOnce(jsonSvar(200, mote));
    fireEvent.click(knapp('Lagre'));
    await waitFor(() => expect(dialog().textContent).toContain('Endringene er lagret.'));
    fireEvent.click(knapp('Slett'));
    expect(dialog().textContent).not.toContain('Endringene er lagret.');
    fireEvent.click(knapp('Avbryt'));
    expect(dialog().textContent).not.toContain('Endringene er lagret.');
    expect(document.activeElement).toBe(knapp('Slett'));
  });
});

describe('F5: sletting', () => {
  it('sender ett DELETE uten kropp, fjerner aktiviteten, lukker modalen og melder fra, uten GET', async () => {
    apneBekreftelsen();
    fetchMock.mockResolvedValueOnce(ok());
    slett();
    await erSlettet();
    expect(deletes()).toHaveLength(1);
    expect(deletes()[0]![0]).toBe(`/api/activities/${mote.id}`);
    expect(deletes()[0]![1]?.body).toBeUndefined();
    expect(onPlanEndret).toHaveBeenCalledExactlyOnceWith([annen]);
    expect(gets()).toHaveLength(0);
    expect(document.activeElement).toBe(manedsoverskriften());
  });

  it('under kallet sendes ikke et nytt, og «Avbryt» og Esc er sperret med synlig årsak', async () => {
    apneBekreftelsen();
    const svar = utsatt();
    fetchMock.mockReturnValueOnce(svar.lofte);
    knapp('Slett aktiviteten').focus();
    slett();
    slett();
    expect(dialog().textContent).toContain(TEKST.sletter);
    for (const navn of ['Avbryt', 'Slett aktiviteten']) {
      expect(utilgjengelig(navn)).toBe(true);
      expect(arsak(navn)).toBe(TEKST.sletter);
      expect(knapp(navn).hasAttribute('disabled')).toBe(false);
    }
    fireEvent.click(knapp('Avbryt'));
    esc();
    slett();
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Slett');
    expect(deletes()).toHaveLength(1);
    await act(async () => svar.svar(ok()));
    await erSlettet();
  });

  it.each([
    ['STORE_WRITE_FAILED', [TEKST.mislyktes]],
    ['STORE_CORRUPT', [TEKST.mislyktes, 'Fra serveren.']],
  ])('%s: F5 beholdes med feilmelding i fokus og «Prøv igjen» primær', async (code, tekster) => {
    apneBekreftelsen();
    fetchMock.mockResolvedValueOnce(feilsvar(500, code));
    slett();
    await waitFor(() => expect(avsnittene()).toEqual(tekster));
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Slett');
    expect(sporsmalet()).toContain('«Koordineringsmøte»');
    expect(melding()!.closest('[role="status"]')).not.toBeNull();
    expect(document.activeElement).toBe(melding());
    expect(handlinger()).toEqual(['Avbryt', 'Prøv igjen']);
    expect(primar()).toEqual(['Prøv igjen']);
    expect(utilgjengelig('Prøv igjen')).toBe(false);
    expect(arsak('Prøv igjen')).toBe(sporsmalet());
    expect(onSlettet).not.toHaveBeenCalled();
    expect(onPlanEndret).not.toHaveBeenCalled();
    expect(deletes()).toHaveLength(1);
    expect(gets()).toHaveLength(0);

    fetchMock.mockResolvedValueOnce(ok());
    slett('Prøv igjen');
    await erSlettet();
    expect(deletes()).toHaveLength(2);
  });

  it('«Avbryt» etter en feil gir F3, og et nytt «Slett» starter med bekreftelsen', async () => {
    apneBekreftelsen();
    fetchMock.mockResolvedValueOnce(feilsvar(500, 'STORE_WRITE_FAILED'));
    slett();
    await waitFor(() => expect(melding()).not.toBeNull());
    fireEvent.click(knapp('Avbryt'));
    expect(document.activeElement).toBe(knapp('Slett'));
    fireEvent.click(knapp('Slett'));
    expect(melding()).toBeNull();
    expect(handlinger()).toEqual(['Avbryt', 'Slett aktiviteten']);
  });

  it('NOT_FOUND: fjernes fra planen med retur som slettet og egen melding', async () => {
    apneBekreftelsen();
    fetchMock.mockResolvedValueOnce(feilsvar(404, 'NOT_FOUND'));
    slett();
    await erSlettet(TEKST.borte);
    expect(onPlanEndret).toHaveBeenCalledExactlyOnceWith([annen]);
    expect(document.activeElement).toBe(manedsoverskriften());
  });
});

describe('F5: ukjent utfall', () => {
  it.each<[string, () => Promise<Response>]>([
    ['brudd', () => Promise.reject(new TypeError('brudd'))],
    ['INTERNAL_ERROR', () => Promise.resolve(feilsvar(500, 'INTERNAL_ERROR'))],
    ['uleselig svar', () => Promise.resolve(tekstSvar(502, '<html>'))],
    ['uventet status', () => Promise.resolve(jsonSvar(200, {}))],
  ])('%s: sperre med årsak, ett GET, ingen suksess- eller feilmelding og ingen gjentakelse', async (_navn, svar) => {
    apneBekreftelsen();
    const henting = utsatt();
    fetchMock.mockImplementationOnce(svar);
    fetchMock.mockReturnValueOnce(henting.lofte);
    slett();
    await waitFor(() => expect(gets()).toHaveLength(1));
    expect(avsnittene()).toEqual([TEKST.usikker]);
    expect(document.activeElement).toBe(melding());
    expect(handlinger()).toEqual(['Avbryt', 'Slett aktiviteten', 'Hent planen på nytt']);
    expect(utilgjengelig('Slett aktiviteten')).toBe(true);
    expect(arsak('Slett aktiviteten')).toBe(TEKST.sperret);
    expect(arsak('Hent planen på nytt')).toBe(TEKST.henter);
    expect(utilgjengelig('Avbryt')).toBe(false);
    slett();
    fireEvent.click(knapp('Hent planen på nytt'));
    expect(deletes()).toHaveLength(1);
    expect(gets()).toHaveLength(1);
    expect(onSlettet).not.toHaveBeenCalled();
    expect(onPlanEndret).not.toHaveBeenCalled();
  });

  it('uten svar innen fristen er også ukjent utfall', async () => {
    apneBekreftelsen();
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(utenSvar);
    fetchMock.mockImplementationOnce(utenSvar);
    slett();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(KLIENT_FRIST_MS);
    });
    expect(avsnittene()).toEqual([TEKST.usikker]);
    expect(deletes()).toHaveLength(1);
  });

  it('hentingen feiler: sperren består til «Hent planen på nytt» lykkes', async () => {
    apneBekreftelsen();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(feilsvar(500, 'STORE_CORRUPT'));
    slett();
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.usikker, TEKST.hentingFeilet, 'Fra serveren.']));
    expect(utilgjengelig('Slett aktiviteten')).toBe(true);
    expect(utilgjengelig('Hent planen på nytt')).toBe(false);
    slett();
    expect(deletes()).toHaveLength(1);

    fetchMock.mockResolvedValueOnce(planSvar(annen));
    knapp('Hent planen på nytt').focus();
    fireEvent.click(knapp('Hent planen på nytt'));
    await erSlettet();
    expect(deletes()).toHaveLength(1);
  });

  it('lagret: id-en er borte i den nye planen, og returen er som ved sletting', async () => {
    apneBekreftelsen();
    const ny = aktivitet(3, { tittel: 'Ny fra en annen fane' });
    await ukjentSaPlan(annen, ny);
    await erSlettet();
    // The fetched plan is the plan; it is not overwritten by the one from before the call.
    expect(onPlanEndret).toHaveBeenCalledExactlyOnceWith([annen, ny]);
    expect(document.activeElement).toBe(manedsoverskriften());
  });

  it('ikke funnet: uendret aktivitet og plan gir «Prøv igjen»', async () => {
    apneBekreftelsen();
    await ukjentSaPlan(mote, annen);
    expect(avsnittene()).toEqual([TEKST.ikkeFunnet]);
    expect(document.activeElement).toBe(melding());
    expect(handlinger()).toEqual(['Avbryt', 'Prøv igjen']);
    expect(primar()).toEqual(['Prøv igjen']);
    expect(deletes()).toHaveLength(1);
    fetchMock.mockResolvedValueOnce(ok());
    slett('Prøv igjen');
    await erSlettet();
  });

  it('uavklart: oppdatert tittel og periode, «Avbryt» primær og «Slett likevel» må velges', async () => {
    apneBekreftelsen();
    const endret = { ...mote, tittel: 'Flyttet møte', startdato: '2026-03-19', sluttdato: '2026-03-20' };
    await ukjentSaPlan(endret, annen);
    expect(avsnittene()).toEqual([TEKST.uavklart]);
    expect(sporsmalet()).toBe(
      'Slette aktiviteten? «Flyttet møte» (19.03.2026–20.03.2026) fjernes fra planen. Slettingen kan ikke angres.',
    );
    expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']);
    expect(primar()).toEqual(['Avbryt']);
    expect(arsak('Slett likevel')).toBe(sporsmalet());
    expect(document.activeElement).toBe(melding());
    // Enter on the message, a held Enter and the second click of a double click confirm nothing.
    fireEvent.keyDown(melding()!, { key: 'Enter' });
    expect(fireEvent.keyDown(knapp('Slett likevel'), { key: 'Enter', repeat: true })).toBe(false);
    fireEvent.click(knapp('Slett likevel'), { detail: 2 });
    expect(deletes()).toHaveLength(1);

    // A confirmed failure keeps the demand for confirmation.
    fetchMock.mockResolvedValueOnce(feilsvar(500, 'STORE_WRITE_FAILED'));
    slett('Slett likevel');
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.mislyktesEtterUkjent]));
    expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']);
    expect(primar()).toEqual(['Avbryt']);

    fetchMock.mockResolvedValueOnce(ok());
    slett('Slett likevel');
    await erSlettet('Flyttet møte er slettet.');
  });

  it('uavklart med fokus på den sperrede knappen flytter fokus bort før den får nytt navn', async () => {
    apneBekreftelsen();
    const henting = await ukjentMedUtsattPlan();
    knapp('Slett aktiviteten').focus();
    await act(async () => henting.svar(planSvar(mote)));
    await waitFor(() => expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']));
    expect(document.activeElement).toBe(melding());
  });

  it.each([
    ['STORE_WRITE_FAILED', [TEKST.mislyktesEtterUkjent]],
    ['STORE_CORRUPT', [TEKST.mislyktesEtterUkjent, 'Fra serveren.']],
  ])('en senere %s hevder ikke at aktiviteten ikke er slettet, også i et nytt F5', async (code, tekster) => {
    apneBekreftelsen();
    await ukjentSaPlan(mote, annen);
    fetchMock.mockResolvedValueOnce(feilsvar(500, code));
    slett('Prøv igjen');
    await waitFor(() => expect(avsnittene()).toEqual(tekster));
    expect(dialog().textContent).not.toContain('Aktiviteten er ikke slettet');

    // F5 is closed, and then the whole modal; the memory is the owner's.
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Lukk'));
    fireEvent.click(knapp('Åpne'));
    fetchMock.mockResolvedValueOnce(planSvar(mote, annen));
    fireEvent.click(knapp('Slett'));
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.ikkeFunnet]));
    fetchMock.mockResolvedValueOnce(feilsvar(500, code));
    slett('Prøv igjen');
    await waitFor(() => expect(avsnittene()).toEqual(tekster));
    expect(dialog().textContent).not.toContain('Aktiviteten er ikke slettet');
  });

  it('husker ukjent utfall bare for den aktiviteten', async () => {
    render(
      <AktivitetModal
        aktivitet={mote}
        visning="slett"
        onVisning={() => {}}
        onLukk={() => {}}
        onSlettet={() => {}}
        onSlettetEtterLukking={() => {}}
        ukjenteSlettinger={new Map([[annen.id, { forrige: [mote, annen], sendt: annen, uavklart: true }]])}
        idag="2026-03-02"
        aktiviteter={[mote, annen]}
        onPlanEndret={() => {}}
        startHenting={() => () => {}}
      />,
    );
    fetchMock.mockResolvedValueOnce(feilsvar(500, 'STORE_WRITE_FAILED'));
    slett();
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.mislyktes]));
  });

  it('«Avbryt» mens planen hentes gir F3; et sent svar uten aktiviteten gir slettemeldingen', async () => {
    apneBekreftelsen();
    const henting = await ukjentMedUtsattPlan();
    esc();
    expect(dialognavn()).toBe('Aktivitetsdetaljer');
    expect(document.activeElement).toBe(knapp('Slett'));
    await act(async () => henting.svar(planSvar(annen)));
    await waitFor(() => expect(finnDialog()).toBeNull());
    expect(onSlettetEtterLukking).toHaveBeenCalledExactlyOnceWith({ id: mote.id, tekst: 'Koordineringsmøte er slettet.' });
    expect(onSlettet).not.toHaveBeenCalled();
    expect(minne.size).toBe(0);
  });

  it('et sent svar uten aktiviteten lukker ikke modalen til en annen aktivitet', async () => {
    apneBekreftelsen();
    const henting = await ukjentMedUtsattPlan();
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Lukk'));
    fireEvent.click(knapp('Åpne den andre'));
    await act(async () => henting.svar(planSvar(annen)));
    expect(onSlettetEtterLukking).toHaveBeenCalledTimes(1);
    expect(onSlettet).not.toHaveBeenCalled();
    expect(dialog().textContent).toContain('Månedsmøte');
  });

  it('F5 lukkes ikke når id-en forsvinner fra planen', async () => {
    apneBekreftelsen();
    const forste = await ukjentMedUtsattPlan();
    // The fetch of the first F5 is still under way when F5 is opened again.
    const andre = utsatt();
    fetchMock.mockReturnValueOnce(andre.lofte);
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Slett'));
    await act(async () => forste.svar(planSvar(annen)));
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Slett');
    expect(sporsmalet()).toContain('«Koordineringsmøte»');
    await act(async () => andre.svar(planSvar(annen)));
    await erSlettet();
    expect(deletes()).toHaveLength(1);
  });

  it('et nytt F5 starter sperret, henter planen og sammenligner; minnet slettes med aktiviteten', async () => {
    apneBekreftelsen();
    await ukjentMedUtsattPlan();
    fireEvent.click(knapp('Avbryt'));

    const henting = utsatt();
    fetchMock.mockReturnValueOnce(henting.lofte);
    fireEvent.click(knapp('Slett'));
    expect(gets()).toHaveLength(2);
    expect(avsnittene()).toEqual([TEKST.usikker]);
    expect(handlinger()).toEqual(['Avbryt', 'Slett aktiviteten', 'Hent planen på nytt']);
    expect(utilgjengelig('Slett aktiviteten')).toBe(true);
    expect(arsak('Slett aktiviteten')).toBe(TEKST.sperret);
    expect(document.activeElement).toBe(knapp('Avbryt'));
    slett();
    expect(deletes()).toHaveLength(1);

    await act(async () => henting.svar(planSvar(mote, annen)));
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.ikkeFunnet]));
    expect(handlinger()).toEqual(['Avbryt', 'Prøv igjen']);
    expect(document.activeElement).toBe(melding());
    fetchMock.mockResolvedValueOnce(ok());
    slett('Prøv igjen');
    await erSlettet();
    expect(minne.size).toBe(0);
  });

  it.each([
    ['F5 var åpen da svaret kom', false],
    ['F5 var lukket da svaret kom', true],
  ])('et nytt F5 etter «uavklart» krever fortsatt «Slett likevel» (%s)', async (_navn, lukket) => {
    apneBekreftelsen();
    const henting = await ukjentMedUtsattPlan();
    if (lukket) fireEvent.click(knapp('Avbryt'));
    const endret = { ...mote, tittel: 'Flyttet møte' };
    await act(async () => henting.svar(planSvar(endret, annen)));
    if (!lukket) fireEvent.click(knapp('Avbryt'));

    const neste = utsatt();
    fetchMock.mockReturnValueOnce(neste.lofte);
    fireEvent.click(knapp('Slett'));
    expect(handlinger()).toEqual(['Avbryt', 'Slett likevel', 'Hent planen på nytt']);
    expect(utilgjengelig('Slett likevel')).toBe(true);
    // Even a plan equal to the one before the call does not remove the demand.
    await act(async () => neste.svar(planSvar(mote, annen)));
    await waitFor(() => expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']));
    expect(primar()).toEqual(['Avbryt']);
    expect(deletes()).toHaveLength(1);
  });

  it('«Slett likevel» med ukjent utfall som ender «ikke funnet», krever fortsatt bekreftelse', async () => {
    apneBekreftelsen();
    const endret = { ...mote, tittel: 'Flyttet møte' };
    await ukjentSaPlan(endret, annen);
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(planSvar(endret, annen));
    slett('Slett likevel');
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.ikkeFunnet]));
    expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']);
    expect(primar()).toEqual(['Avbryt']);
    expect(deletes()).toHaveLength(2);
  });

  // Two fetches for the same activity overlap: one from a closed F5, one from the new F5 (review PR #29, M1).
  describe('overlappende planhentinger for samme aktivitet', () => {
    const endret = { ...mote, tittel: 'Flyttet møte' };

    async function toHentinger() {
      apneBekreftelsen();
      const eldst = await ukjentMedUtsattPlan();
      fireEvent.click(knapp('Avbryt'));
      const nyest = utsatt();
      fetchMock.mockReturnValueOnce(nyest.lofte);
      fireEvent.click(knapp('Slett'));
      expect(gets()).toHaveLength(2);
      return { eldst, nyest };
    }

    const kreverBekreftelse = () => {
      expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']);
      expect(primar()).toEqual(['Avbryt']);
      expect(deletes()).toHaveLength(1);
    };

    it('eldre «uavklart» før nyere «ikke funnet»: bekreftelsen kreves', async () => {
      const { eldst, nyest } = await toHentinger();
      await act(async () => eldst.svar(planSvar(endret, annen)));
      await act(async () => nyest.svar(planSvar(mote, annen)));
      await waitFor(() => expect(avsnittene()).toEqual([TEKST.ikkeFunnet]));
      kreverBekreftelse();
    });

    it('nyere «uavklart» før eldre «ikke funnet»: det eldre svaret senker ikke kravet', async () => {
      const { eldst, nyest } = await toHentinger();
      await act(async () => nyest.svar(planSvar(endret, annen)));
      await act(async () => eldst.svar(planSvar(mote, annen)));
      await waitFor(() => expect(avsnittene()).toEqual([TEKST.uavklart]));
      kreverBekreftelse();
    });

    it('eldre «uavklart» etter at nyere «ikke funnet» er vist: første trykk sender ikke, men ber om bekreftelse', async () => {
      const { eldst, nyest } = await toHentinger();
      await act(async () => nyest.svar(planSvar(mote, annen)));
      await waitFor(() => expect(handlinger()).toEqual(['Avbryt', 'Prøv igjen']));
      await act(async () => eldst.svar(planSvar(endret, annen)));
      // The late answer changes nothing on screen; the demand is met by the first press.
      expect(handlinger()).toEqual(['Avbryt', 'Prøv igjen']);
      slett('Prøv igjen');
      expect(deletes()).toHaveLength(1);
      await waitFor(() => expect(avsnittene()).toEqual([TEKST.uavklart]));
      kreverBekreftelse();
      expect(document.activeElement).toBe(melding());
      fetchMock.mockResolvedValueOnce(ok());
      slett('Slett likevel');
      await waitFor(() => expect(finnDialog()).toBeNull());
      expect(deletes()).toHaveLength(2);
    });

    it.each([
      ['en bekreftet feil', (kall: ReturnType<typeof utsatt>) => kall.svar(feilsvar(500, 'STORE_WRITE_FAILED'))],
      ['et ukjent utfall', (kall: ReturnType<typeof utsatt>) => kall.brudd(new TypeError('brudd'))],
    ])('eldre «uavklart» mens et nytt DELETE pågår: kravet består etter %s', async (_navn, avslutt) => {
      const { eldst, nyest } = await toHentinger();
      await act(async () => nyest.svar(planSvar(mote, annen)));
      await waitFor(() => expect(handlinger()).toEqual(['Avbryt', 'Prøv igjen']));
      const sletting = utsatt();
      fetchMock.mockReturnValueOnce(sletting.lofte);
      fetchMock.mockResolvedValueOnce(planSvar(mote, annen));
      slett('Prøv igjen');
      await act(async () => eldst.svar(planSvar(endret, annen)));
      await act(async () => avslutt(sletting));
      await waitFor(() => expect(handlinger()).toEqual(['Avbryt', 'Slett likevel']));
      expect(primar()).toEqual(['Avbryt']);
      expect(minne.get(mote.id)?.uavklart).toBe(true);
      expect(deletes()).toHaveLength(2);
    });
  });

  it('et gammelt GET-svar mens et nytt DELETE pågår, går ikke tapt når slettingen lykkes', async () => {
    apneBekreftelsen();
    const gammel = await ukjentMedUtsattPlan();
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Lukk'));
    fireEvent.click(knapp('Åpne den andre'));
    fireEvent.click(knapp('Slett'));
    const sletting = utsatt();
    fetchMock.mockReturnValueOnce(sletting.lofte);
    slett();
    const ekstra = aktivitet(3, { tittel: 'Ny fra en annen fane' });
    await act(async () => gammel.svar(planSvar(mote, annen, ekstra)));
    await act(async () => sletting.svar(ok()));
    await waitFor(() => expect(finnDialog()).toBeNull());
    expect(onPlanEndret).toHaveBeenLastCalledWith([mote, ekstra]);
  });

  it.each<[string, Aktivitet[], string, string[], string]>([
    ['ikke funnet', [mote, annen], TEKST.ikkeFunnet, ['Avbryt', 'Prøv igjen'], 'Prøv igjen'],
    ['uavklart', [mote], TEKST.uavklart, ['Avbryt', 'Slett likevel'], 'Avbryt'],
  ])('«Hent planen på nytt» etter en mislykket henting kan ende «%s», med fokus på meldingen', async (_navn, plan, tekst, knapper, primaer) => {
    apneBekreftelsen();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    slett();
    await waitFor(() => expect(avsnittene()).toEqual([TEKST.usikker, TEKST.hentingFeilet]));
    fetchMock.mockResolvedValueOnce(planSvar(...plan));
    knapp('Hent planen på nytt').focus();
    fireEvent.click(knapp('Hent planen på nytt'));
    await waitFor(() => expect(avsnittene()).toEqual([tekst]));
    expect(handlinger()).toEqual(knapper);
    expect(primar()).toEqual([primaer]);
    expect(document.activeElement).toBe(melding());
    expect(deletes()).toHaveLength(1);
  });
});
