import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { avklarOppretting, avklarRedigering, avklarSletting, utforSkriving } from '../../client/src/lagring/lagringsutfall';
import { z } from 'zod';
import { Aktivitet } from '../../shared/api';
import { KLIENT_FRIST_MS } from '../../shared/grenser';
import { aktivitet, innsendt, jsonSvar, stubFetch, tekstSvar, utenSvar, type FetchMock } from './fakeApi';

let fetchMock: FetchMock;

beforeEach(() => {
  fetchMock = stubFetch();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function opprett() {
  return utforSkriving({
    url: '/api/activities',
    metode: 'POST',
    kropp: innsendt,
    forventetStatus: 201,
    svarskjema: Aktivitet,
  });
}

describe('klassifisering av svar på et skrivekall', () => {
  it('sender kroppen som JSON med riktig metode', async () => {
    fetchMock.mockResolvedValueOnce(jsonSvar(201, aktivitet(1)));
    await opprett();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/activities');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual(innsendt);
  });

  it('201 med en gyldig aktivitet er lagret', async () => {
    fetchMock.mockResolvedValueOnce(jsonSvar(201, aktivitet(1)));
    await expect(opprett()).resolves.toEqual({ utfall: 'lagret', svar: aktivitet(1) });
  });

  it.each([
    [400, 'VALIDATION_FAILED'],
    [413, 'VALIDATION_FAILED'],
    [404, 'NOT_FOUND'],
    [500, 'STORE_CORRUPT'],
    [500, 'STORE_WRITE_FAILED'],
  ])('%i %s er en bekreftet lagringsfeil', async (status, code) => {
    fetchMock.mockResolvedValueOnce(jsonSvar(status, { code, message: 'Serverens melding.' }));
    await expect(opprett()).resolves.toEqual({
      utfall: 'bekreftet-feil',
      status,
      code,
      message: 'Serverens melding.',
      felt: {},
    });
  });

  it('tar med feltdetaljene ved VALIDATION_FAILED', async () => {
    const felt = { tittel: { status: 'manglende', arsak: 'Manglende tittel – fyll inn.' } };
    fetchMock.mockResolvedValueOnce(jsonSvar(400, { code: 'VALIDATION_FAILED', message: 'Må rettes.', details: { felt } }));
    await expect(opprett()).resolves.toMatchObject({ utfall: 'bekreftet-feil', felt });
  });

  it('tar med serverens details uendret (fullføringen lister forslag i dem), og utelater dem når de mangler', async () => {
    const details = { aktiviteter: [{ indeks: 1, felt: {} }] };
    fetchMock.mockResolvedValueOnce(jsonSvar(400, { code: 'VALIDATION_FAILED', message: 'Ugyldig.', details }));
    await expect(opprett()).resolves.toMatchObject({ utfall: 'bekreftet-feil', code: 'VALIDATION_FAILED', details });
    fetchMock.mockResolvedValueOnce(jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'x' }));
    const uten = await opprett();
    expect(uten).toMatchObject({ utfall: 'bekreftet-feil', code: 'STORE_WRITE_FAILED' });
    expect('details' in uten).toBe(false);
  });

  it('413 er en bekreftet lagringsfeil også uten lesbar kropp', async () => {
    fetchMock.mockResolvedValueOnce(tekstSvar(413, '<html>for stor</html>'));
    await expect(opprett()).resolves.toEqual({ utfall: 'bekreftet-feil', status: 413, felt: {} });
  });

  it.each([
    ['INTERNAL_ERROR', () => jsonSvar(500, { code: 'INTERNAL_ERROR', message: 'Noe gikk galt.' })],
    ['ukjent feilkode', () => jsonSvar(500, { code: 'ANNET', message: 'Noe annet.' })],
    ['500 uten kropp', () => tekstSvar(500, '')],
    ['uventet status med gyldig aktivitet', () => jsonSvar(200, aktivitet(1))],
    ['uventet status med bekreftende feilkode', () => jsonSvar(200, { code: 'STORE_WRITE_FAILED', message: 'x' })],
    ['201 med uleselig kropp', () => tekstSvar(201, 'ikke json')],
    ['201 med tom kropp', () => tekstSvar(201, '')],
    ['201 med feil form', () => jsonSvar(201, { id: 'x' })],
  ])('%s er ukjent utfall', async (_navn, svar) => {
    fetchMock.mockResolvedValueOnce(svar());
    await expect(opprett()).resolves.toEqual({ utfall: 'ukjent' });
  });

  it('nettverksbrudd er ukjent utfall', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(opprett()).resolves.toEqual({ utfall: 'ukjent' });
  });

  it('brudd mens kroppen leses er ukjent utfall', async () => {
    const strom = new ReadableStream({ start: (c) => c.error(new TypeError('brudd')) });
    fetchMock.mockResolvedValueOnce(new Response(strom, { status: 201 }));
    await expect(opprett()).resolves.toEqual({ utfall: 'ukjent' });
  });

  it('avbryter ventingen etter 30 s og gir ukjent utfall', async () => {
    expect(KLIENT_FRIST_MS).toBe(30_000);
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(utenSvar);
    const ferdig = vi.fn();
    void opprett().then(ferdig);
    await vi.advanceTimersByTimeAsync(KLIENT_FRIST_MS - 1);
    expect(ferdig).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls[0]![1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(ferdig).toHaveBeenCalledWith({ utfall: 'ukjent' });
    expect(fetchMock.mock.calls[0]![1]?.signal?.aborted).toBe(true);
  });

  it('fristen gjelder også når kroppen aldri blir ferdig', async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValueOnce(new Response(new ReadableStream({}), { status: 201 }));
    const ferdig = vi.fn();
    void opprett().then(ferdig);
    await vi.advanceTimersByTimeAsync(KLIENT_FRIST_MS);
    expect(ferdig).toHaveBeenCalledWith({ utfall: 'ukjent' });
  });

  it('rydder bort fristen når svaret er kommet', async () => {
    vi.useFakeTimers();
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await opprett();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('avklaring etter ukjent utfall ved oppretting', () => {
  const gammel = aktivitet(1, { tittel: 'Månedsmøte', kategori: 'M' });
  const ny = aktivitet(2);

  it('nøyaktig én ny id med de innsendte feltene er lagret', () => {
    expect(avklarOppretting([gammel], [gammel, ny], innsendt)).toEqual({ utfall: 'lagret', aktivitet: ny });
  });

  it('er lagret også når en annen fane samtidig har endret noe annet', () => {
    const annen = aktivitet(3, { tittel: 'Annet' });
    expect(avklarOppretting([gammel], [annen, ny], innsendt)).toEqual({ utfall: 'lagret', aktivitet: ny });
  });

  it('sammenligner feltene etter rensTekst (NFC og linjeskift)', () => {
    const sendt = { ...innsendt, tittel: 'Kafé', merknader: 'a\r\n\r\nb' };
    const lagret = aktivitet(2, { tittel: 'Kafé', merknader: 'a\n\nb' });
    expect(avklarOppretting([], [lagret], sendt)).toEqual({ utfall: 'lagret', aktivitet: lagret });
  });

  it('en gammel aktivitet med de samme feltene teller ikke som ny', () => {
    expect(avklarOppretting([aktivitet(1)], [aktivitet(1)], innsendt)).toEqual({ utfall: 'ikke-funnet' });
  });

  it('ingen ny aktivitet og ellers uendret plan er ikke funnet, uavhengig av rekkefølge', () => {
    const annen = aktivitet(3, { tittel: 'Annet' });
    expect(avklarOppretting([gammel, annen], [annen, gammel], innsendt)).toEqual({ utfall: 'ikke-funnet' });
    expect(avklarOppretting([], [], innsendt)).toEqual({ utfall: 'ikke-funnet' });
  });

  it.each([
    ['tittel', 'Annen tittel'],
    ['ansvarsomrade', '3. lag'],
    ['startdato', '2026-03-23'],
    ['sluttdato', '2026-03-26'],
    ['kategori', 'U'],
    ['merknader', 'Noe annet'],
  ])('en ny aktivitet der %s avviker er uavklart', (felt, verdi) => {
    expect(avklarOppretting([], [aktivitet(2, { [felt]: verdi })], innsendt)).toEqual({ utfall: 'uavklart' });
  });

  it.each([
    ['to nye like aktiviteter', [gammel, ny, aktivitet(3)]],
    ['en annen ny aktivitet', [gammel, aktivitet(3, { tittel: 'Annet' })]],
    ['en aktivitet er borte', []],
    ['en aktivitet er endret', [{ ...gammel, tittel: 'Endret' }]],
    ['en aktivitet er byttet ut', [aktivitet(3, { tittel: 'Annet' })]],
  ])('%s er uavklart', (_navn, etter) => {
    expect(avklarOppretting([gammel], etter, innsendt)).toEqual({ utfall: 'uavklart' });
  });

  it('ukjent plan før kallet er uavklart', () => {
    expect(avklarOppretting(null, [ny], innsendt)).toEqual({ utfall: 'uavklart' });
    expect(avklarOppretting(null, [], innsendt)).toEqual({ utfall: 'uavklart' });
  });
});

describe('avklarRedigering (Story 2.5)', () => {
  const annen = aktivitet(3, { tittel: 'Annet' });
  const gammel = aktivitet(1, { tittel: 'Førstehjelpskurs', merknader: 'Gammel' });
  const sendt = { ...innsendt, tittel: 'Førstehjelpskurs', startdato: '2026-03-31', sluttdato: '2026-04-01', merknader: 'Ny' };
  const ny: Aktivitet = { id: gammel.id, ...sendt };
  const forrige = [gammel, annen];
  const avklar = (etter: Aktivitet[], f: Aktivitet[] | null = forrige) => avklarRedigering(f, etter, gammel.id, sendt);

  it('aktiviteten har de innsendte verdiene: lagret', () => {
    expect(avklar([ny, annen])).toEqual({ utfall: 'lagret', aktivitet: ny });
  });

  it('lagret også om planen ellers er endret, eller var ukjent før kallet', () => {
    expect(avklar([ny])).toEqual({ utfall: 'lagret', aktivitet: ny });
    expect(avklar([ny, annen], null)).toEqual({ utfall: 'lagret', aktivitet: ny });
  });

  it('sammenligner feltene etter rensTekst (NFC og linjeskift)', () => {
    const lagret: Aktivitet = { ...ny, tittel: 'Kaf\u00e9', merknader: 'a\n\nb' };
    const kropp = { ...sendt, tittel: 'Kafe\u0301', merknader: 'a\r\n\r\nb' };
    expect(avklarRedigering(forrige, [lagret, annen], gammel.id, kropp)).toEqual({ utfall: 'lagret', aktivitet: lagret });
  });

  it('gamle verdier og planen ellers uendret: ikke funnet, uavhengig av rekkefølge', () => {
    expect(avklar([annen, gammel])).toEqual({ utfall: 'ikke-funnet' });
  });

  it.each<[string, Aktivitet[]]>([
    ['aktiviteten er borte', [annen]],
    ['aktiviteten er endret til noe annet', [{ ...gammel, tittel: 'Tredje' }, annen]],
    ['en annen aktivitet har de innsendte verdiene', [gammel, annen, { ...ny, id: aktivitet(4).id }]],
    ['en annen aktivitet er endret', [gammel, { ...annen, tittel: 'Endret' }]],
    ['en annen aktivitet er borte', [gammel]],
    ['en annen aktivitet er byttet ut', [gammel, aktivitet(5, { tittel: 'Annet' })]],
  ])('%s: uavklart', (_navn, etter) => {
    expect(avklar(etter)).toEqual({ utfall: 'uavklart' });
  });

  it('ukjent plan før kallet og ikke de innsendte verdiene: uavklart', () => {
    expect(avklar([gammel, annen], null)).toEqual({ utfall: 'uavklart' });
  });

  it('aktiviteten fantes ikke i planen før kallet: uavklart', () => {
    expect(avklar([annen], [annen])).toEqual({ utfall: 'uavklart' });
  });
});

describe('sletting (Story 2.6)', () => {
  const slett = () => utforSkriving({ url: '/api/activities/x', metode: 'DELETE', forventetStatus: 204, svarskjema: z.undefined() });

  it('204 uten kropp er utført, og kallet har verken kropp eller innholdstype', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect(await slett()).toEqual({ utfall: 'lagret', svar: undefined });
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBeUndefined();
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toBeUndefined();
  });

  it.each([
    ['200', () => jsonSvar(200, {})],
    ['500 INTERNAL_ERROR', () => jsonSvar(500, { code: 'INTERNAL_ERROR', message: 'x' })],
    ['uleselig feilsvar', () => tekstSvar(500, '<html>')],
  ])('%s er ukjent utfall', async (_navn, svar) => {
    fetchMock.mockResolvedValueOnce(svar());
    expect(await slett()).toEqual({ utfall: 'ukjent' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  const alfa = aktivitet(1, { tittel: 'Alfa' });
  const bravo = aktivitet(2, { tittel: 'Bravo' });
  const forrige = [alfa, bravo];

  it.each<[string, Aktivitet[] | null, Aktivitet[]]>([
    ['id-en er borte', forrige, [bravo]],
    ['id-en er borte og planen ellers endret', forrige, []],
    ['id-en er borte og planen var ukjent før kallet', null, [bravo]],
  ])('%s: lagret', (_navn, f, etter) => {
    expect(avklarSletting(f, etter, alfa.id)).toEqual({ utfall: 'lagret' });
  });

  it('aktiviteten og resten av planen er uendret: ikke funnet, uavhengig av rekkefølge og linjeskift', () => {
    expect(avklarSletting(forrige, [bravo, alfa], alfa.id)).toEqual({ utfall: 'ikke-funnet' });
    const medMerknad = { ...alfa, merknader: 'a\nb' };
    expect(avklarSletting([{ ...alfa, merknader: 'a\r\nb' }], [medMerknad], alfa.id)).toEqual({ utfall: 'ikke-funnet' });
  });

  it.each<[string, Aktivitet[] | null, Aktivitet[]]>([
    ['aktiviteten er endret', forrige, [{ ...alfa, tittel: 'Endret' }, bravo]],
    ['en annen aktivitet er endret', forrige, [alfa, { ...bravo, tittel: 'Endret' }]],
    ['en annen aktivitet er borte', forrige, [alfa]],
    ['en annen aktivitet er ny', forrige, [alfa, bravo, aktivitet(3)]],
    ['planen før kallet var ukjent', null, forrige],
    ['aktiviteten fantes ikke i planen før kallet', [bravo], [alfa]],
  ])('%s: uavklart', (_navn, f, etter) => {
    expect(avklarSletting(f, etter, alfa.id)).toEqual({ utfall: 'uavklart' });
  });
});
