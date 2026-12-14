import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Aktivitet } from '../../../shared/api';
import { GaTilOppsummering } from '../../../client/src/fullforing/GaTilOppsummering';
import { Oppsummering, type FullforingResultat } from '../../../client/src/fullforing/Oppsummering';
import type { Behandling, GjennomgangForslag } from '../../../client/src/fullforing/regler';

const grunn = { tittel: 'FIKTIV øvelse', ansvarsomrade: 'S3', startdato: '2026-03-10', sluttdato: '2026-03-12', kategori: 'Ø', merknader: '' };
let nr = 0;
const f = (behandling: Behandling, verdier: Partial<typeof grunn> = {}): GjennomgangForslag => ({ id: ++nr, behandling, verdier: { ...grunn, ...verdier } });
const uuid = (n: string) => `00000000-0000-4000-8000-${n.padStart(12, '0')}`;
const akt = (id: string, felt: Partial<typeof grunn> = {}): Aktivitet => ({ id: uuid(id), ...grunn, ...felt });
const json = (status: number, kropp: unknown) => new Response(JSON.stringify(kropp), { status, headers: { 'Content-Type': 'application/json' } });
const feil = (status: number, code: string, message: string, details?: unknown) => json(status, { code, message, ...(details !== undefined && { details }) });

type Handler = (url: string, init?: RequestInit) => Promise<Response> | Response;
let kall: { url: string; metode: string; kropp?: string }[];
function falskApi(h: Handler) {
  kall = [];
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
    kall.push({ url, metode: init?.method ?? 'GET', kropp: init?.body as string | undefined });
    return Promise.resolve(h(url, init));
  });
}
const commitKall = () => kall.filter((k) => k.url === '/api/review/commit');

const godkjente = [f('godkjent', { tittel: 'A' }), f('godkjent', { tittel: 'B', startdato: '2026-12-30', sluttdato: '2027-01-02' }), f('avvist'), f('avvist')];
const planFor = [akt('1', { tittel: 'Gammel' })];

function vis(forslag = godkjente, plan: readonly Aktivitet[] | null = planFor) {
  const onFullfort = vi.fn<(r: FullforingResultat) => void>();
  const onTilArshjulet = vi.fn<() => void>();
  const onTilbake = vi.fn<() => void>();
  render(<Oppsummering forslag={forslag} valgtAr={2026} planFor={plan} onTilbake={onTilbake} onFullfort={onFullfort} onTilArshjulet={onTilArshjulet} />);
  return { onFullfort, onTilbake, onTilArshjulet };
}
const beskrivelse = (el: HTMLElement) => document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent ?? '';
const fullforKnapp = () => screen.getByRole('button', { name: 'Fullfør og lagre' });

beforeEach(() => {
  nr = 0;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('«Gå til oppsummering» i F7', () => {
  it('er utilgjengelig med synlig årsak og gjør ingenting når den velges', async () => {
    const onGaTil = vi.fn();
    render(<GaTilOppsummering forslag={[f('ubehandlet'), f('godkjent', { tittel: '' })]} onGaTil={onGaTil} />);
    const knapp = screen.getByRole('button', { name: 'Gå til oppsummering' });
    expect(knapp.getAttribute('aria-disabled')).toBe('true');
    expect(beskrivelse(knapp)).toBe('Kan ikke gå til oppsummering ennå: 1 forslag er ikke behandlet. 1 godkjent forslag har felt som må rettes.');
    fireEvent.click(knapp);
    expect(onGaTil).not.toHaveBeenCalled();
  });

  it('oppdaterer årsaken når valg endres og åpner når ingenting hindrer', async () => {
    const onGaTil = vi.fn();
    const { rerender } = render(<GaTilOppsummering forslag={[f('ubehandlet')]} onGaTil={onGaTil} />);
    rerender(<GaTilOppsummering forslag={[f('avvist'), f('godkjent')]} onGaTil={onGaTil} />);
    const knapp = screen.getByRole('button', { name: 'Gå til oppsummering' });
    expect(knapp.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(knapp);
    expect(onGaTil).toHaveBeenCalledOnce();
  });
});

describe('F8', () => {
  it('viser tall, kalenderår og påminnelsen, med fokus på overskriften', () => {
    falskApi(() => json(200, {}));
    vis();
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Oppsummering' }));
    expect(screen.getByText('2 aktiviteter lagres · 2 forslag forkastes')).toBeTruthy();
    expect(screen.getByText('Gjelder kalenderår: 2026 og 2027')).toBeTruthy();
    expect(screen.getByText('Appen kontrollerer ikke om aktivitetene allerede finnes i planen. Mulige duplikater må du sjekke selv.')).toBeTruthy();
  });

  it('«Tilbake til gjennomgangen» sender ingen kall', async () => {
    falskApi(() => json(200, {}));
    const { onTilbake } = vis();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    expect(onTilbake).toHaveBeenCalledOnce();
    expect(kall).toHaveLength(0);
  });
});

describe('fullføring', () => {
  it('sender ett kall med bare de godkjente og sperrer knappen mens det pågår (dobbeltklikk gir ett kall)', async () => {
    let slipp: (r: Response) => void = () => {};
    falskApi((url) => (url === '/api/review/commit' ? new Promise<Response>((r) => (slipp = r)) as unknown as Response : json(200, { aktiviteter: planFor })));
    vis();
    const knapp = fullforKnapp();
    fireEvent.click(knapp);
    fireEvent.click(knapp);
    expect(commitKall()).toHaveLength(1);
    expect(commitKall()[0]).toMatchObject({ metode: 'POST' });
    expect(JSON.parse(commitKall()[0]!.kropp!)).toEqual({ aktiviteter: [{ ...grunn, tittel: 'A' }, { ...grunn, tittel: 'B', startdato: '2026-12-30', sluttdato: '2027-01-02' }] });
    expect(knapp.getAttribute('aria-disabled')).toBe('true');
    slipp(json(500, { code: 'STORE_WRITE_FAILED', message: 'x' }));
  });

  it('ved lagret: henter planen, og gir melding, kalenderår og plan til eieren', async () => {
    const nyPlan = [...planFor, akt('2', { tittel: 'A' }), akt('3', { tittel: 'B', startdato: '2026-12-30', sluttdato: '2027-01-02' })];
    falskApi((url) => (url === '/api/review/commit' ? json(200, { aktiviteter: nyPlan.slice(1) }) : json(200, { aktiviteter: nyPlan })));
    const { onFullfort } = vis();
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort).toHaveBeenCalledWith({ melding: '2 aktiviteter er lagret. De gjelder 2026 og 2027.', nyttValgtAr: 2026, plan: nyPlan, trengerHenting: false });
  });

  it('bruker planen pluss svaret når hentingen etterpå feiler', async () => {
    const lagret = [akt('2', { tittel: 'A' }), akt('3', { tittel: 'B' })];
    falskApi((url) => (url === '/api/review/commit' ? json(200, { aktiviteter: lagret }) : feil(500, 'INTERNAL_ERROR', 'x')));
    const { onFullfort } = vis([f('godkjent', { tittel: 'A' }), f('godkjent', { tittel: 'B' })]);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort.mock.calls[0]![0].plan).toEqual([...planFor, ...lagret]);
    expect(kall.filter((k) => k.url === '/api/activities')).toHaveLength(1);
  });

  it('bruker entallsform for én aktivitet', async () => {
    falskApi((url) => (url === '/api/review/commit' ? json(200, { aktiviteter: [akt('2')] }) : json(200, { aktiviteter: [...planFor, akt('2')] })));
    const { onFullfort } = vis([f('godkjent'), f('avvist')]);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalled());
    expect(onFullfort.mock.calls[0]![0].melding).toBe('1 aktivitet er lagret. Den gjelder 2026.');
  });

  it('ved bare avviste forslag: ingen kall, gjennomgangen avsluttes med melding om at ingenting ble lagret', async () => {
    falskApi(() => json(200, {}));
    const { onFullfort } = vis([f('avvist'), f('avvist')]);
    expect(screen.getByText('0 aktiviteter lagres · 2 forslag forkastes')).toBeTruthy();
    fireEvent.click(fullforKnapp());
    expect(onFullfort).toHaveBeenCalledWith({ melding: 'Ingen aktiviteter ble lagret.', nyttValgtAr: 2026, plan: null, trengerHenting: false });
    expect(kall).toHaveLength(0);
  });
});

describe('bekreftet lagringsfeil', () => {
  it.each(['STORE_WRITE_FAILED', 'STORE_CORRUPT', 'VALIDATION_FAILED'])('%s: blir i F8 uten suksessmelding, og kan prøve igjen', async (code) => {
    falskApi(() => feil(code === 'VALIDATION_FAILED' ? 400 : 500, code, 'Planfilen er skadet.', code === 'VALIDATION_FAILED' ? { aktiviteter: [{ indeks: 1, felt: { sluttdato: { status: 'ugyldig', arsak: 'før start' } } }] } : undefined));
    const { onFullfort } = vis();
    fireEvent.click(fullforKnapp());
    const varsel = await screen.findByRole('alert');
    expect(varsel.textContent).toContain('Lagringen mislyktes. Ingen aktiviteter er lagret. Valgene dine er beholdt. Prøv igjen.');
    if (code === 'STORE_CORRUPT') expect(varsel.textContent).toContain('Planfilen er skadet.');
    if (code === 'VALIDATION_FAILED') expect(varsel.textContent).toContain('Det gjelder forslag 2 (Sluttdato).');
    expect(onFullfort).not.toHaveBeenCalled();
    expect(screen.queryByText(/aktivitet(er)? er lagret\. D/)).toBeNull();
    expect(fullforKnapp().hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(commitKall()).toHaveLength(2));
  });
});

describe('manglende svar', () => {
  const nettfeil = (url: string) => (url === '/api/review/commit' ? Promise.reject(new TypeError('nett')) : undefined);

  it('uten lesbart svar: usikker beskjed, ingen gjentakelse, knappen sperret til planen er hentet', async () => {
    falskApi((url) => nettfeil(url) as unknown as Response);
    const { onFullfort } = vis();
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Aktivitetene kan være lagret/)).toBeTruthy();
    expect(screen.getByText(/Kontroller planen før du prøver igjen/)).toBeTruthy();
    expect(commitKall()).toHaveLength(1);
    expect(kall.filter((k) => k.url === '/api/activities')).toHaveLength(1);
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
    expect(beskrivelse(fullforKnapp())).toMatch(/utilgjengelig til planen er hentet på nytt/);
    fireEvent.click(fullforKnapp());
    expect(commitKall()).toHaveLength(1);
    expect(onFullfort).not.toHaveBeenCalled();
    expect(screen.queryByText(/Ingen aktiviteter er lagret/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Hent planen på nytt' })).toBeTruthy();
  });

  it('INTERNAL_ERROR behandles som manglende svar', async () => {
    falskApi(() => feil(500, 'INTERNAL_ERROR', 'x'));
    vis();
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Aktivitetene kan være lagret/)).toBeTruthy();
    expect(screen.queryByText(/Ingen aktiviteter er lagret/)).toBeNull();
  });

  it('«Hent planen på nytt» hentes bare på brukerens valg, og svarer ikke serveren beholdes tilstanden', async () => {
    falskApi(() => Promise.reject(new TypeError('nett')) as unknown as Response);
    vis();
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Kontroller at appen kjører/)).toBeTruthy();
    expect(kall.filter((k) => k.url === '/api/activities')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Hent planen på nytt' }));
    await waitFor(() => expect(kall.filter((k) => k.url === '/api/activities')).toHaveLength(2));
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
  });

  const sendt = [f('godkjent', { tittel: 'A' }), f('godkjent', { tittel: 'B' })];
  const oppsett = (planEtter: Aktivitet[]) =>
    falskApi((url) => (url === '/api/review/commit' ? (Promise.reject(new TypeError('nett')) as unknown as Response) : json(200, { aktiviteter: planEtter })));

  it('lagret: alle godkjente finnes som nye og planen er ellers uendret → behandles som vellykket', async () => {
    oppsett([...planFor, akt('2', { tittel: 'A' }), akt('3', { tittel: 'B' })]);
    const { onFullfort } = vis(sendt);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort.mock.calls[0]![0].melding).toBe('2 aktiviteter er lagret. De gjelder 2026.');
  });

  it('ikke funnet: sier at aktivitetene ikke finnes, aldri «bekreftet mislykket», og kan prøve på nytt', async () => {
    oppsett([...planFor]);
    vis(sendt);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Aktivitetene finnes ikke i planen nå/)).toBeTruthy();
    expect(screen.queryByText(/Ingen aktiviteter er lagret/)).toBeNull();
    expect(fullforKnapp().hasAttribute('aria-disabled')).toBe(false);
  });

  it('uavklart: ber om kontroll av årshjulet, og nytt forsøk krever bekreftelse', async () => {
    oppsett([...planFor, akt('2', { tittel: 'A' })]);
    vis(sendt);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Kontroller årshjulet selv/)).toBeTruthy();
    expect(screen.getByRole('button', { name: '← Til årshjulet' })).toBeTruthy();
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByRole('checkbox', { name: /Jeg har kontrollert planen/ }));
    expect(fullforKnapp().hasAttribute('aria-disabled')).toBe(false);
  });

  it('et nytt forsøk etter uavklart sammenlignes med planen slik den var da (ikke planen før første kall)', async () => {
    const annen = akt('9', { tittel: 'Fra annen fane' });
    let commit = 0;
    let plan: Aktivitet[] = [...planFor, annen];
    falskApi((url) => {
      if (url === '/api/activities') return json(200, { aktiviteter: plan });
      commit++;
      if (commit === 2) plan = [...plan, akt('2', { tittel: 'A' }), akt('3', { tittel: 'B' })];
      return Promise.reject(new TypeError('nett')) as unknown as Response;
    });
    const { onFullfort } = vis(sendt);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Kontroller årshjulet selv/)).toBeTruthy();
    fireEvent.click(screen.getByRole('checkbox', { name: /Jeg har kontrollert planen/ }));
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort.mock.calls[0]![0].melding).toBe('2 aktiviteter er lagret. De gjelder 2026.');
  });

});

describe('sperren etter ukjent utfall (andre review 14.12)', () => {
  const tapt = () => Promise.reject(new TypeError('nett')) as unknown as Response;
  const hake = () => screen.getByRole('checkbox', { name: /Jeg har kontrollert planen/ });
  const godkjentA = () => [f('godkjent', { tittel: 'A' })];

  it('sier ikke at planen er endret når den er uendret etter et nytt forsøk', async () => {
    let commit = 0;
    const plan = [...planFor, akt('5', { tittel: 'Fra annen fane' })];
    falskApi((url) => (url === '/api/activities' ? json(200, { aktiviteter: plan }) : (commit++, tapt())));
    vis(godkjentA());
    fireEvent.click(fullforKnapp());
    await screen.findByText(/Planen er ikke som før kallet/);
    fireEvent.click(hake());
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Det er fortsatt uklart om aktivitetene ble lagret/)).toBeTruthy();
    expect(screen.queryByText(/Planen er ikke som før kallet/)).toBeNull();
    // The confirmation is still required after the new unknown outcome.
    expect(commit).toBe(2);
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
    expect(hake()).toBeTruthy();
  });

  it('sier ikke at planen er endret når planen før kallet er ukjent', async () => {
    falskApi((url) => (url === '/api/activities' ? json(200, { aktiviteter: planFor }) : tapt()));
    vis(godkjentA(), null);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Det er fortsatt uklart om aktivitetene ble lagret/)).toBeTruthy();
    expect(screen.queryByText(/Planen er ikke som før kallet/)).toBeNull();
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
  });

  it('to avslag etter et ukjent utfall påstår fortsatt ikke at ingenting er lagret', async () => {
    let commit = 0;
    falskApi((url) => {
      if (url === '/api/activities') return json(200, { aktiviteter: planFor });
      return ++commit === 1 ? tapt() : feil(500, 'STORE_WRITE_FAILED', 'x');
    });
    vis(godkjentA());
    fireEvent.click(fullforKnapp());
    await screen.findByText(/Aktivitetene finnes ikke i planen nå/);
    for (const nr of [2, 3]) {
      fireEvent.click(fullforKnapp());
      await waitFor(() => expect(commit).toBe(nr));
      expect(await screen.findByText(/Et tidligere forsøk kan likevel være lagret/)).toBeTruthy();
      expect(screen.queryByText(/Ingen aktiviteter er lagret/)).toBeNull();
    }
  });
});

describe('rettinger etter uavhengig review', () => {
  it('kalenderåret følger aktivitetene, ikke bare valgt år (2027-aktivitet mens 2026 er valgt)', async () => {
    falskApi((url) => (url === '/api/review/commit' ? json(200, { aktiviteter: [akt('2', { startdato: '2027-02-01', sluttdato: '2027-02-02' })] }) : json(200, { aktiviteter: [...planFor, akt('2', { startdato: '2027-02-01', sluttdato: '2027-02-02' })] })));
    const { onFullfort } = vis([f('godkjent', { startdato: '2027-02-01', sluttdato: '2027-02-02' })]);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort.mock.calls[0]![0]).toMatchObject({ nyttValgtAr: 2027, melding: '1 aktivitet er lagret. Den gjelder 2027.' });
  });

  it('VALIDATION_FAILED navngir forslagets id, ikke posisjonen, også med avviste forslag imellom', async () => {
    nr = 2; // ids 3, 4, 5
    const liste = [f('godkjent'), f('avvist'), f('godkjent')]; // ids 3, 4, 5 – godkjente er 3 og 5
    falskApi(() => feil(400, 'VALIDATION_FAILED', 'x', { aktiviteter: [{ indeks: 1, felt: { tittel: { status: 'manglende', arsak: 'x' } } }] }));
    vis(liste);
    fireEvent.click(fullforKnapp());
    expect((await screen.findByRole('alert')).textContent).toContain('Det gjelder forslag 5 (Tittel).');
  });

  it('en indeks utenfor listen gir posisjonen i stedet for å feile', async () => {
    falskApi(() => feil(400, 'VALIDATION_FAILED', 'x', { aktiviteter: [{ indeks: 9, felt: {} }] }));
    vis([f('godkjent')]);
    fireEvent.click(fullforKnapp());
    expect((await screen.findByRole('alert')).textContent).toContain('Det gjelder forslag 10.');
  });

  it('F8 sender ingenting når forslag er ubehandlet eller ugyldig, og viser årsaken', () => {
    falskApi(() => json(200, {}));
    vis([f('godkjent'), f('ubehandlet')]);
    fireEvent.click(fullforKnapp());
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
    expect(beskrivelse(fullforKnapp())).toContain('1 forslag er ikke behandlet');
    expect(kall).toHaveLength(0);
  });

  it('entall for forkastede forslag, og «Lagrer …» mens kallet pågår', async () => {
    let slipp: (r: Response) => void = () => {};
    falskApi(() => new Promise<Response>((r) => (slipp = r)) as unknown as Response);
    vis([f('godkjent'), f('avvist')]);
    expect(screen.getByText('1 aktivitet lagres · 1 forslag forkastes')).toBeTruthy();
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText('Lagrer …')).toBeTruthy();
    slipp(feil(500, 'STORE_WRITE_FAILED', 'x'));
    await screen.findByRole('alert');
  });

  it('når planen ikke er kjent og hentingen etterpå feiler, ber den eieren hente planen (aldri en halv plan)', async () => {
    falskApi((url) => (url === '/api/review/commit' ? json(200, { aktiviteter: [akt('2', { tittel: 'A' })] }) : feil(500, 'INTERNAL_ERROR', 'x')));
    const { onFullfort } = vis([f('godkjent', { tittel: 'A' })], null);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort.mock.calls[0]![0]).toMatchObject({ plan: null, trengerHenting: true });
  });

  it('«Hent planen på nytt» gir én henting selv ved dobbeltklikk, og kan ende i lagret', async () => {
    let hentinger = 0;
    falskApi((url) => {
      if (url === '/api/review/commit') return Promise.reject(new TypeError('nett')) as unknown as Response;
      hentinger++;
      return hentinger === 1 ? (Promise.reject(new TypeError('nett')) as unknown as Response) : json(200, { aktiviteter: [...planFor, akt('2', { tittel: 'A' })] });
    });
    const { onFullfort } = vis([f('godkjent', { tittel: 'A' })]);
    fireEvent.click(fullforKnapp());
    const hent = await screen.findByRole('button', { name: 'Hent planen på nytt' });
    fireEvent.click(hent);
    fireEvent.click(hent);
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(hentinger).toBe(2);
  });

  it('«Tilbake» og «← Til årshjulet» er utilgjengelige mens planen hentes, og virker ellers', async () => {
    let slipp: (r: Response) => void = () => {};
    falskApi((url) => (url === '/api/review/commit' ? (Promise.reject(new TypeError('nett')) as unknown as Response) : (new Promise<Response>((r) => (slipp = r)) as unknown as Response)));
    const { onTilbake, onTilArshjulet } = vis([f('godkjent')]);
    fireEvent.click(fullforKnapp());
    const tilbake = await screen.findByRole('button', { name: 'Tilbake til gjennomgangen' });
    expect((tilbake as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(tilbake);
    expect(onTilbake).not.toHaveBeenCalled();
    slipp(feil(500, 'INTERNAL_ERROR', 'x'));
    await screen.findByText(/Kontroller at appen kjører/);
    fireEvent.click(screen.getByRole('button', { name: '← Til årshjulet' }));
    expect(onTilArshjulet).toHaveBeenCalledOnce();
  });

});

describe('stabil planFor (bindende integrasjonskrav)', () => {
  const sendt = [f('godkjent', { tittel: 'A' })];
  const annen = akt('9', { tittel: 'Fra annen fane' });

  function visMed(plan: readonly Aktivitet[]) {
    const onFullfort = vi.fn<(r: FullforingResultat) => void>();
    const props = { forslag: sendt, valgtAr: 2026, onTilbake: () => {}, onFullfort, onTilArshjulet: () => {} };
    const r = render(<Oppsummering {...props} planFor={plan} />);
    return { onFullfort, byttPlan: (ny: readonly Aktivitet[]) => r.rerender(<Oppsummering {...props} planFor={ny} />) };
  }

  it('en plan som endres mens F8 vises (før kallet) brukes som sammenligningsgrunnlag, ikke planen ved montering', async () => {
    falskApi((url) => (url === '/api/review/commit' ? (Promise.reject(new TypeError('nett')) as unknown as Response) : json(200, { aktiviteter: [...planFor, annen, akt('2', { tittel: 'A' })] })));
    const { onFullfort, byttPlan } = visMed(planFor);
    byttPlan([...planFor, annen]);
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(onFullfort).toHaveBeenCalledOnce());
    expect(onFullfort.mock.calls[0]![0].melding).toBe('1 aktivitet er lagret. Den gjelder 2026.');
  });

  it('uten bytte av planFor ville samme svar vært uavklart (viser at kravet har effekt)', async () => {
    falskApi((url) => (url === '/api/review/commit' ? (Promise.reject(new TypeError('nett')) as unknown as Response) : json(200, { aktiviteter: [...planFor, annen, akt('2', { tittel: 'A' })] })));
    const { onFullfort } = visMed(planFor);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Kontroller årshjulet selv/)).toBeTruthy();
    expect(onFullfort).not.toHaveBeenCalled();
  });

  it('en planFor-endring etter at utfallet er ukjent endrer ikke grunnlaget (siste hentede plan gjelder)', async () => {
    let hentinger = 0;
    falskApi((url) => {
      if (url === '/api/review/commit') return Promise.reject(new TypeError('nett')) as unknown as Response;
      hentinger++;
      return json(200, { aktiviteter: [...planFor] });
    });
    const { onFullfort, byttPlan } = visMed(planFor);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Aktivitetene finnes ikke i planen nå/)).toBeTruthy();
    byttPlan([...planFor, annen, akt('2', { tittel: 'A' })]);
    expect(onFullfort).not.toHaveBeenCalled();
    expect(hentinger).toBe(1);
  });
});

describe('etter et forsøk med ukjent utfall (Story 3.7b, review 14.12)', () => {
  const godkjentA = () => [f('godkjent', { tittel: 'A' })];
  const tapt = () => Promise.reject(new TypeError('nett')) as unknown as Response;
  const avslag = () => feil(500, 'STORE_WRITE_FAILED', 'x');
  const APPROVED = 'Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.';

  /** First commit: the answer is lost. Second commit: a confirmed rejection. */
  async function taptOgSaAvvist(planEtterForste: Aktivitet[]) {
    let commit = 0;
    falskApi((url) => (url === '/api/review/commit' ? (++commit === 1 ? tapt() : avslag()) : json(200, { aktiviteter: planEtterForste })));
    vis(godkjentA());
    fireEvent.click(fullforKnapp());
    await screen.findByText(/Fikk ikke svar fra appen/);
    await waitFor(() => expect(screen.queryByText('Henter planen …')).toBeNull());
  }

  it('bekreftet feil etterpå påstår ikke at ingenting er lagret', async () => {
    await taptOgSaAvvist([...planFor]);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(APPROVED)).toBeTruthy();
    expect(screen.queryByText(/Ingen aktiviteter er lagret/)).toBeNull();
  });

  it('etter «uavklart» krever også forsøket etter en bekreftet feil ny bekreftelse', async () => {
    await taptOgSaAvvist([...planFor, akt('2', { tittel: 'Annen' })]);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(fullforKnapp());
    await screen.findByText(APPROVED);
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
  });

  it('en ny «uavklart» nullstiller bekreftelsen', async () => {
    // The plan changes between the two fetches, so both attempts are «uavklart».
    let hentinger = 0;
    falskApi((url) => (url === '/api/review/commit' ? tapt() : json(200, { aktiviteter: [...planFor, akt(String(++hentinger + 1), { tittel: 'Annen' })] })));
    vis(godkjentA());
    fireEvent.click(fullforKnapp());
    fireEvent.click(await screen.findByRole('checkbox'));
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(commitKall()).toHaveLength(2));
    const boks = (await screen.findByRole('checkbox')) as HTMLInputElement;
    expect(boks.checked).toBe(false);
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
  });

  it('knappene ut av F8 er sperret mens kallet pågår', () => {
    falskApi(() => new Promise<Response>(() => {}) as unknown as Response);
    vis(godkjentA());
    fireEvent.click(fullforKnapp());
    for (const navn of ['Tilbake til gjennomgangen', '← Til årshjulet']) {
      expect((screen.getByRole('button', { name: navn }) as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('holdt Enter på «Fullfør og lagre» sender ikke på nytt', () => {
    falskApi(() => json(200, {}));
    vis(godkjentA());
    expect(fireEvent.keyDown(fullforKnapp(), { key: 'Enter', repeat: true })).toBe(false);
  });

  it('«Hent planen på nytt» flytter fokus til overskriften før knappen forsvinner', async () => {
    falskApi(() => tapt());
    vis(godkjentA());
    fireEvent.click(fullforKnapp());
    const hent = await screen.findByRole('button', { name: 'Hent planen på nytt' });
    hent.focus();
    fireEvent.click(hent);
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Oppsummering' }));
  });
});

describe('F8 åpnet på nytt etter «uavklart» (review av #86)', () => {
  const tapt = () => Promise.reject(new TypeError('nett')) as unknown as Response;
  const delt = () => [...planFor, akt('2', { tittel: 'Annen' })];

  function visMedForsok() {
    const usikkert = { current: null as import('../../../client/src/fullforing/Oppsummering').UsikkertForsok | null };
    const element = (
      <Oppsummering forslag={[f('godkjent', { tittel: 'A' })]} valgtAr={2026} planFor={planFor} usikkert={usikkert} onTilbake={vi.fn()} onFullfort={vi.fn()} onTilArshjulet={vi.fn()} />
    );
    return { apne: () => render(element) };
  }

  it('krever fortsatt bekreftelse, selv om planen er uendret siden sist', async () => {
    falskApi((url) => (url === '/api/review/commit' ? tapt() : json(200, { aktiviteter: delt() })));
    const { apne } = visMedForsok();
    apne();
    fireEvent.click(fullforKnapp());
    await screen.findByRole('checkbox');
    cleanup();
    apne();
    await waitFor(() => expect(screen.queryByText('Henter planen …')).toBeNull());
    expect(screen.queryByText(/Aktivitetene finnes ikke i planen nå/)).toBeNull();
    expect(screen.getByRole('checkbox')).toBeTruthy();
    expect(fullforKnapp().getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(fullforKnapp());
    expect(commitKall()).toHaveLength(1);
  });

  it('to vanlige avslag etter hverandre nevner ikke et tidligere forsøk', async () => {
    falskApi(() => feil(500, 'STORE_WRITE_FAILED', 'x'));
    vis([f('godkjent')]);
    fireEvent.click(fullforKnapp());
    await screen.findByRole('alert');
    fireEvent.click(fullforKnapp());
    await waitFor(() => expect(commitKall()).toHaveLength(2));
    expect((await screen.findByRole('alert')).textContent).toContain('Ingen aktiviteter er lagret');
    expect(screen.queryByText(/Et tidligere forsøk/)).toBeNull();
  });

  it('avvist forespørsel uten felttreff etter ukjent utfall viser også serverens melding', async () => {
    let commit = 0;
    falskApi((url) => (url === '/api/review/commit' ? (++commit === 1 ? tapt() : feil(400, 'VALIDATION_FAILED', 'Forespørselen ble avvist.')) : json(200, { aktiviteter: planFor })));
    vis([f('godkjent')]);
    fireEvent.click(fullforKnapp());
    await screen.findByText(/Aktivitetene finnes ikke i planen nå/);
    fireEvent.click(fullforKnapp());
    expect(await screen.findByText(/Et tidligere forsøk kan likevel være lagret\..*Forespørselen ble avvist\./)).toBeTruthy();
  });
});

