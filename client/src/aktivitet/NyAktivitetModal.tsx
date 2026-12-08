/**
 * F4 «Ny aktivitet» (Story 1.5 and 1.6): the form in a modal, with field
 * messages, error summary and «Forkaste endringene?», saving with
 * POST /api/activities, and the handling of every outcome. The owner holds the
 * plan.
 */
import { createRef, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Aktivitet, AktivitetInput } from '../../../shared/api';
import { tolkVisningsdato, type Maned } from '../../../shared/dato';
import { FELTNAVN, valider, type AktivitetFelter, type Feltnavn, type Feltstatuser } from '../../../shared/valider';
import { Modal } from '../felles/Modal';
import { useEtterMuseslipp } from '../felles/useEtterMuseslipp';
import { avklarOppretting, utforSkriving, type BekreftetFeil } from '../lagring/lagringsutfall';
import { hentPlan } from '../plan/hentPlan';
import { Datofelt } from './felter/Datofelt';
import { Kategorifelt } from './felter/Kategorifelt';
import { Merknadsfelt } from './felter/Merknadsfelt';
import { Tekstfelt } from './felter/Tekstfelt';
import { Feiloppsummering } from './Feiloppsummering';
import { erEndret, feilliste, forsteFeil, medServerfeil, TOM_VISNING, vedForlatt, vedLagre } from './feltvisning';
import './NyAktivitetModal.css';

/* Microcopy marked [FORELØPIG] in the story spec awaits approval (Sebastian). */
const TEKST = {
  // Says nothing about the plan: an earlier call, also from a closed form, may still be saved. (Lars 2026-12-04)
  mislyktes: 'Lagringsforsøket mislyktes. Prøv igjen.', // [FORELØPIG]
  lagrer: 'Lagrer … «Avbryt» og «Lagre» er utilgjengelige til appen har svart.', // [FORELØPIG]
  usikker: 'Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.', // [FORELØPIG]
  sperret: 'Lagre er utilgjengelig til planen er hentet på nytt.', // [FORELØPIG]
  henter: 'Henter planen …', // [FORELØPIG]
  ikkeFunnet:
    'Aktiviteten finnes ikke i planen nå. Kontroller planen før du lagrer på nytt: et kall uten svar kan bli lagret senere.', // [FORELØPIG]
  uavklart: 'Det kan ikke avgjøres om aktiviteten ble lagret. Kontroller årshjulet før du eventuelt lagrer på nytt.', // [FORELØPIG]
  hentingFeilet: 'Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».', // [FORELØPIG]
  mislyktesEtterUkjent:
    'Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.', // [FORELØPIG]
  feltsperre: 'Feltene kan ikke endres før lagringen er avklart.', // [FORELØPIG]
  ikkeLagret: 'Endringene du har gjort, blir ikke lagret.',
  kanskjeLagret:
    'Et tidligere lagringsforsøk kan likevel være lagret. Det som står i skjemaet, forsvinner. Kontroller planen etterpå.', // [FORELØPIG]
};

const TOMME_FELTER: AktivitetFelter = {
  tittel: '',
  ansvarsomrade: '',
  startdato: '',
  sluttdato: '',
  kategori: '',
  merknader: '',
};

/**
 * Where the saving stands. «henter» and «henting-feilet» follow an unknown
 * outcome while the plan is still not fetched; «ikke-funnet» and «uavklart» are
 * the results of comparing the fetched plan.
 */
type Fase =
  | { navn: 'skjema' }
  | { navn: 'lagrer' }
  | { navn: 'feilet'; melding: string[] }
  | { navn: 'henter' }
  | { navn: 'henting-feilet'; servermelding?: string }
  | { navn: 'ikke-funnet' }
  | { navn: 'uavklart' };

function toppmelding(fase: Fase): string[] {
  switch (fase.navn) {
    case 'feilet':
      return fase.melding;
    case 'henter':
      return [TEKST.usikker];
    case 'henting-feilet':
      return [TEKST.usikker, TEKST.hentingFeilet, ...(fase.servermelding ? [fase.servermelding] : [])];
    case 'ikke-funnet':
      return [TEKST.ikkeFunnet];
    case 'uavklart':
      return [TEKST.uavklart];
    default:
      return [];
  }
}

/** While saving is unresolved, the fields are locked and their messages stand. */
function erSperret(fase: Fase['navn']): boolean {
  return fase === 'lagrer' || fase === 'henter' || fase === 'henting-feilet';
}

/** A held Enter must not use a button that focus has just moved to or from. */
function stoppHoldtEnter(e: KeyboardEvent) {
  if (e.key === 'Enter' && e.repeat) e.preventDefault();
}

/**
 * A held Enter in a text input or the category list, for example after a link in
 * the summary, must not send again or open the list. In the notes it still gives
 * line breaks.
 */
function stoppGjentattInnsending(e: KeyboardEvent) {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) stoppHoldtEnter(e);
}

/** Unavailable, but still focusable, with a visible reason that screen readers get. */
function utilgjengelig(arsakId: string | undefined) {
  return arsakId === undefined ? {} : { 'aria-disabled': true, 'aria-describedby': arsakId };
}

/** The field details from the server that belong to a field in the form. */
function serverfeil(felt: BekreftetFeil['felt']): Feltstatuser {
  const feil: Feltstatuser = {};
  for (const navn of FELTNAVN) {
    if (Object.hasOwn(felt, navn)) feil[navn] = felt[navn];
  }
  return feil;
}

interface NyAktivitetModalProps {
  /** Today as ÅÅÅÅ-MM-DD. */
  idag: string;
  /** The month shown when the form is opened from the month view; the date pickers open on it. */
  startmaned?: Maned;
  /** The plan the client has, or null when it has not been fetched. */
  aktiviteter: Aktivitet[] | null;
  /** The whole plan after a change. */
  onPlanEndret: (aktiviteter: Aktivitet[]) => void;
  /**
   * Called just before the modal fetches the plan; the fetched plan is given to
   * the returned function, so the owner can drop an outdated answer. The
   * function may be called after the modal is closed.
   */
  startHenting: () => (aktiviteter: Aktivitet[]) => void;
  /** The activity is saved; the owner closes the modal and shows the message. */
  onLagret: (aktivitet: Aktivitet) => void;
  /** Closed without a confirmed save. */
  onLukk: () => void;
}

export function NyAktivitetModal({ idag, startmaned, aktiviteter, onPlanEndret, startHenting, onLagret, onLukk }: NyAktivitetModalProps) {
  const [felter, setFelter] = useState(TOMME_FELTER);
  const [visning, setVisning] = useState(TOM_VISNING);
  /** «Forkaste endringene?» is shown in place of the form. */
  const [bekrefter, setBekrefter] = useState(false);
  const [fase, setFase] = useState<Fase>({ navn: 'skjema' });
  /** True once an attempt in this form ended «uavklart»: every later attempt must be confirmed. */
  const [maBekreftes, setMaBekreftes] = useState(false);
  /** The field that got focus from a field error (client or server) while the warning about an earlier attempt stands. */
  const [varsletFelt, setVarsletFelt] = useState<Feltnavn | null>(null);
  /** Increased each time the message at the top shall take focus. */
  const [meldingsfokus, setMeldingsfokus] = useState(0);

  const id = useId();
  const lagrerId = `${id}-lagrer`;
  const sperretId = `${id}-sperret`;
  const henterId = `${id}-henter`;
  const feltsperreId = `${id}-feltsperre`;
  const meldingId = `${id}-melding`;
  const forklaringId = `${id}-forklaring`;

  const [kontroller] = useState(() => ({
    tittel: createRef<HTMLInputElement>(),
    startdato: createRef<HTMLInputElement>(),
    sluttdato: createRef<HTMLInputElement>(),
    kategori: createRef<HTMLSelectElement>(),
    ansvarsomrade: createRef<HTMLInputElement>(),
    merknader: createRef<HTMLTextAreaElement>(),
  }));
  const oppsummeringRef = useRef<HTMLDivElement>(null);
  const fortsettRef = useRef<HTMLButtonElement>(null);
  /** Same as felter, but updated at once, for use after a delay or an answer. */
  const felterNa = useRef(felter);
  /** The field to focus after the next rendering; with `hvisBorte` only if that element is removed. */
  const feltfokus = useRef<{ navn: Feltnavn; hvisBorte?: Element } | null>(null);
  /** Same as bekrefter, but updated at once. */
  const bekrefterNa = useRef(false);
  /** The element that had focus before the confirmation, until focus is back. */
  const forBekreftelsen = useRef<Element | null>(null);
  const etterMuseslipp = useEtterMuseslipp();
  const meldingRef = useRef<HTMLDivElement>(null);
  const hentRef = useRef<HTMLButtonElement>(null);
  /** Same as fase.navn, but updated at once, so presses before the next rendering are stopped. */
  const faseNa = useRef<Fase['navn']>('skjema');
  /** The call with unknown outcome and the plan the client had before it. */
  const ukjentKall = useRef<{ forrige: Aktivitet[] | null; innsendt: AktivitetInput } | null>(null);
  /** True once an attempt in this form had an unknown outcome: it may be saved, or be saved later. */
  const harUkjentForsok = useRef(false);
  const montert = useRef(true);
  /** The latest props, for use after a call has been answered. */
  const siste = useRef({ aktiviteter, onPlanEndret, startHenting, onLagret });
  useLayoutEffect(() => {
    siste.current = { aktiviteter, onPlanEndret, startHenting, onLagret };
  });
  useEffect(() => {
    montert.current = true;
    return () => {
      montert.current = false;
    };
  }, []);
  useLayoutEffect(() => {
    const onsket = feltfokus.current;
    feltfokus.current = null;
    if (onsket && !onsket.hvisBorte?.isConnected) kontroller[onsket.navn].current?.focus();
  }, [visning]);
  useLayoutEffect(() => {
    if (bekrefter) {
      fortsettRef.current?.focus();
      return;
    }
    const forrige = forBekreftelsen.current;
    if (forrige === null) return;
    forBekreftelsen.current = null;
    // With nothing focused it is the body, which cannot take the focus back.
    if (forrige instanceof HTMLElement && forrige !== document.body && forrige.isConnected) forrige.focus();
    else kontroller.tittel.current?.focus();
  }, [bekrefter]);
  // In the same commit as the message is shown.
  useLayoutEffect(() => {
    if (meldingsfokus > 0) meldingRef.current?.focus();
  }, [meldingsfokus]);

  function byttFase(ny: Fase) {
    faseNa.current = ny.navn;
    setFase(ny);
  }

  const fokuserMeldingen = () => setMeldingsfokus((n) => n + 1);

  const endre = (navn: Feltnavn) => (verdi: string) => {
    felterNa.current = { ...felterNa.current, [navn]: verdi };
    setFelter(felterNa.current);
  };

  const forlatt = (navn: Feltnavn) => (neste: Element | null) => {
    // Esc from a field to the confirmation is not leaving it.
    if (bekrefterNa.current) return;
    if (erSperret(faseNa.current)) return;
    const oppdater = () => {
      if (erSperret(faseNa.current)) return;
      // Focus on a link that now disappears goes back to the field that was left.
      const aktiv = document.activeElement;
      if (aktiv && oppsummeringRef.current?.contains(aktiv)) feltfokus.current = { navn, hvisBorte: aktiv };
      const verdier = felterNa.current;
      setVisning((forrige) => vedForlatt(forrige, navn, verdier));
    };
    // Messages move the content, so they wait for a press to end. When focus is
    // on its way into the summary, it must arrive before the summary changes.
    etterMuseslipp(oppdater, neste !== null && oppsummeringRef.current?.contains(neste) === true);
  };

  function visBekreftelsen(vis: boolean) {
    bekrefterNa.current = vis;
    setBekrefter(vis);
  }

  /** «Avbryt» and Esc. */
  function lukk() {
    // Not while the write call is under way.
    if (faseNa.current === 'lagrer') return;
    // In the confirmation, Esc is the safe choice.
    if (bekrefterNa.current) {
      visBekreftelsen(false);
    } else if (erEndret(felterNa.current, TOMME_FELTER)) {
      forBekreftelsen.current = document.activeElement;
      visBekreftelsen(true);
    } else {
      onLukk();
    }
  }

  async function lagre() {
    const na = faseNa.current;
    if (erSperret(na)) return;

    setVarsletFelt(null);
    const felter = felterNa.current;
    const resultat = valider(felter, { datoformat: 'visning' });
    const nyVisning = vedLagre(visning, felter);
    setVisning(nyVisning);
    if (!resultat.gyldig) {
      const forste = forsteFeil(nyVisning.meldinger);
      if (forste) {
        feltfokus.current = { navn: forste };
        // As after the server's field errors: the field repeats the warning.
        if (harUkjentForsok.current) setVarsletFelt(forste);
      }
      // The warnings after an unknown outcome stay; an ordinary failure does not.
      if (na === 'feilet' && !harUkjentForsok.current) byttFase({ navn: 'skjema' });
      return;
    }
    const innsendt = AktivitetInput.parse({
      ...felter,
      startdato: tolkVisningsdato(felter.startdato),
      sluttdato: tolkVisningsdato(felter.sluttdato),
    });
    const forrige = siste.current.aktiviteter;
    byttFase({ navn: 'lagrer' });

    const utfall = await utforSkriving({
      url: '/api/activities',
      metode: 'POST',
      kropp: innsendt,
      forventetStatus: 201,
      svarskjema: Aktivitet,
    });
    if (utfall.utfall === 'lagret') {
      fullfor(utfall.svar);
    } else if (utfall.utfall === 'bekreftet-feil') {
      visBekreftetFeil(utfall);
    } else {
      harUkjentForsok.current = true;
      ukjentKall.current = { forrige, innsendt };
      fokuserMeldingen();
      await hent();
    }
  }

  /** The server confirmed the save with the activity. */
  function fullfor(aktivitet: Aktivitet) {
    const plan = siste.current.aktiviteter;
    if (plan !== null) {
      // A fetch may already have brought the activity; it is still a change.
      siste.current.onPlanEndret(plan.some((a) => a.id === aktivitet.id) ? plan : [...plan, aktivitet]);
    }
    siste.current.onLagret(aktivitet);
    // Without a plan to add to, the whole plan is fetched instead.
    if (plan === null) void hentOgGiVidere();
  }

  /** Fetches the plan and passes it on, also if the modal has been closed meanwhile. */
  async function hentOgGiVidere() {
    const motta = siste.current.startHenting();
    const henting = await hentPlan();
    if (henting.utfall === 'hentet') motta(henting.aktiviteter);
    return henting;
  }

  function visBekreftetFeil(feil: BekreftetFeil) {
    // 413 also has the code VALIDATION_FAILED, but concerns no field.
    const validering = feil.code === 'VALIDATION_FAILED' && feil.status !== 413;
    const underFeltene = validering ? serverfeil(feil.felt) : {};
    const harFelttreff = Object.keys(underFeltene).length > 0;
    if (harFelttreff) {
      setVisning(medServerfeil(underFeltene, felterNa.current));
      feltfokus.current = { navn: forsteFeil(underFeltene)! };
      // The focus leaves the warning about an earlier attempt, so the field repeats it.
      if (harUkjentForsok.current) setVarsletFelt(feltfokus.current.navn);
    }

    const servermelding = feil.message ? [feil.message] : [];
    const planfil = feil.code === 'STORE_CORRUPT' ? servermelding : [];
    let melding: string[];
    if (harUkjentForsok.current) {
      // Never claim that nothing is saved: an earlier attempt may be.
      melding = [TEKST.mislyktesEtterUkjent, ...(validering && !harFelttreff ? servermelding : planfil)];
    } else if (harFelttreff) {
      byttFase({ navn: 'skjema' });
      return;
    } else {
      melding = validering ? servermelding : [TEKST.mislyktes, ...planfil];
    }
    byttFase({ navn: 'feilet', melding });
    if (!harFelttreff) fokuserMeldingen();
  }

  /** Fetches the plan once after an unknown outcome and compares. Never writes. */
  async function hent() {
    const kall = ukjentKall.current!;
    byttFase({ navn: 'henter' });
    const henting = await hentOgGiVidere();
    if (!montert.current) return;

    if (henting.utfall === 'feil') {
      byttFase({ navn: 'henting-feilet', servermelding: henting.message });
      return;
    }
    const avklaring = avklarOppretting(kall.forrige, henting.aktiviteter, kall.innsendt);
    if (avklaring.utfall === 'lagret') {
      siste.current.onLagret(avklaring.aktivitet);
      return;
    }
    // «Hent planen på nytt» disappears now; do not lose the focus it may have.
    if (document.activeElement === hentRef.current) fokuserMeldingen();
    if (avklaring.utfall === 'uavklart') setMaBekreftes(true);
    byttFase({ navn: avklaring.utfall });
  }

  function vedInnsending(e: FormEvent) {
    e.preventDefault();
    // After an undecided outcome only «Lagre likevel» itself confirms a new attempt.
    if (!maBekreftes && faseNa.current !== 'uavklart') void lagre();
  }

  const lagrer = fase.navn === 'lagrer';
  const henter = fase.navn === 'henter';
  const planMangler = henter || fase.navn === 'henting-feilet';
  /** While saving is unresolved, no field can be changed. */
  const feltsperre = lagrer || planMangler ? feltsperreId : undefined;
  const melding = toppmelding(fase);
  const usikkert = fase.navn !== 'feilet';
  const meldinger = visning.meldinger;
  // Any top message that stays while «Lagre» is possible: after a failure and after an unknown outcome.
  const varsel = (navn: Feltnavn) => (varsletFelt === navn && melding.length > 0 && !erSperret(fase.navn) ? meldingId : undefined);

  return (
    <Modal
      tittel={bekrefter ? 'Forkaste endringene?' : 'Ny aktivitet'}
      onLukk={lukk}
      escSperret={lagrer}
      initialFokus={kontroller.tittel}
    >
      {bekrefter && (
        <>
          <p id={forklaringId}>{harUkjentForsok.current ? TEKST.kanskjeLagret : TEKST.ikkeLagret}</p>
          <div className="ny-aktivitet__handlinger">
            <button
              type="button"
              className="button button--primary"
              ref={fortsettRef}
              aria-describedby={forklaringId}
              onKeyDown={stoppHoldtEnter}
              onClick={() => visBekreftelsen(false)}
            >
              Fortsett redigeringen
            </button>
            <button type="button" className="button button--secondary" onKeyDown={stoppHoldtEnter} onClick={onLukk}>
              {'Forkast endringene' /* [FORELØPIG] */}
            </button>
          </div>
        </>
      )}
      {/* The form stays mounted behind the confirmation. No class here: a display rule would override hidden. */}
      <div hidden={bekrefter}>
        <div role="status">
          {melding.length > 0 && (
            <div
              className={`ny-aktivitet__melding ny-aktivitet__melding--${usikkert ? 'usikker' : 'feil'}`}
              id={meldingId}
              ref={meldingRef}
              tabIndex={-1}
            >
              {melding.map((avsnitt) => (
                <p key={avsnitt}>{avsnitt}</p>
              ))}
            </div>
          )}
        </div>

        {visning.oppsummering && (
          <Feiloppsummering
            ref={oppsummeringRef}
            feil={feilliste(meldinger)}
            onVelg={(navn) => kontroller[navn].current?.focus()}
          />
        )}

        <form className="ny-aktivitet" noValidate onSubmit={vedInnsending} onKeyDown={stoppGjentattInnsending}>
          <Tekstfelt
            etikett="Tittel (obligatorisk)"
            ref={kontroller.tittel}
            verdi={felter.tittel}
            onEndre={endre('tittel')}
            onForlat={forlatt('tittel')}
            feil={meldinger.tittel}
            varselId={varsel('tittel')}
            sperretArsakId={feltsperre}
          />
          <div className="ny-aktivitet__rad">
            <Datofelt
              etikett="Startdato (obligatorisk)"
              feltnavn="startdato"
              idag={idag}
              startmaned={startmaned}
              ref={kontroller.startdato}
              verdi={felter.startdato}
              onEndre={endre('startdato')}
              onForlat={forlatt('startdato')}
              feil={meldinger.startdato}
              varselId={varsel('startdato')}
              sperretArsakId={feltsperre}
            />
            <Datofelt
              etikett="Sluttdato (obligatorisk)"
              feltnavn="sluttdato"
              idag={idag}
              startmaned={startmaned}
              ref={kontroller.sluttdato}
              verdi={felter.sluttdato}
              onEndre={endre('sluttdato')}
              onForlat={forlatt('sluttdato')}
              feil={meldinger.sluttdato}
              varselId={varsel('sluttdato')}
              sperretArsakId={feltsperre}
            />
          </div>
          <div className="ny-aktivitet__rad">
            <Kategorifelt
              etikett="Kategori (obligatorisk)"
              ref={kontroller.kategori}
              verdi={felter.kategori}
              onEndre={endre('kategori')}
              onForlat={forlatt('kategori')}
              feil={meldinger.kategori}
              varselId={varsel('kategori')}
              sperretArsakId={feltsperre}
            />
            <Tekstfelt
              etikett="Ansvarsområde (obligatorisk)"
              ref={kontroller.ansvarsomrade}
              verdi={felter.ansvarsomrade}
              onEndre={endre('ansvarsomrade')}
              onForlat={forlatt('ansvarsomrade')}
              feil={meldinger.ansvarsomrade}
              varselId={varsel('ansvarsomrade')}
              sperretArsakId={feltsperre}
            />
          </div>
          <Merknadsfelt
            etikett="Merknader (valgfritt)"
            ref={kontroller.merknader}
            verdi={felter.merknader}
            onEndre={endre('merknader')}
            onForlat={forlatt('merknader')}
            feil={meldinger.merknader}
            varselId={varsel('merknader')}
            sperretArsakId={feltsperre}
          />

          <div>
            <div className="ny-aktivitet__arsaker" role="status">
              {lagrer && <p id={lagrerId}>{TEKST.lagrer}</p>}
              {planMangler && <p id={sperretId}>{TEKST.sperret}</p>}
              {henter && <p id={henterId}>{TEKST.henter}</p>}
              {feltsperre && <p id={feltsperreId}>{TEKST.feltsperre}</p>}
            </div>
            <div className="ny-aktivitet__handlinger">
              <button
                type={maBekreftes ? 'button' : 'submit'}
                className="button button--primary"
                {...utilgjengelig(lagrer ? lagrerId : planMangler ? sperretId : undefined)}
                onKeyDown={stoppHoldtEnter}
                onClick={
                  maBekreftes
                    ? (e) => {
                        e.preventDefault();
                        void lagre();
                      }
                    : undefined
                }
              >
                {maBekreftes ? 'Lagre likevel' /* [FORELØPIG] */ : 'Lagre'}
              </button>
              <button
                type="button"
                className="button button--secondary"
                {...utilgjengelig(lagrer ? lagrerId : undefined)}
                onKeyDown={stoppHoldtEnter}
                onClick={lukk}
              >
                Avbryt
              </button>
              {planMangler && (
                <button
                  type="button"
                  className="button button--secondary"
                  ref={hentRef}
                  {...utilgjengelig(henter ? henterId : undefined)}
                  onKeyDown={stoppHoldtEnter}
                  onClick={() => {
                    if (faseNa.current === 'henting-feilet') void hent();
                  }}
                >
                  Hent planen på nytt
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
}
