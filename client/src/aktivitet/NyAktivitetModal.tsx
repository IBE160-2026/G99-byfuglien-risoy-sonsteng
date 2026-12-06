/**
 * F4 «Ny aktivitet» (Story 1.5): the form in a modal, saving with
 * POST /api/activities, and the handling of every outcome. The owner holds the
 * plan.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Aktivitet, AktivitetInput } from '../../../shared/api';
import { tolkVisningsdato, type Maned } from '../../../shared/dato';
import { FELTNAVN, valider, type AktivitetFelter, type Feltnavn, type Feltstatuser } from '../../../shared/valider';
import { Modal } from '../felles/Modal';
import { avklarOppretting, utforSkriving, type BekreftetFeil } from '../lagring/lagringsutfall';
import { hentPlan } from '../plan/hentPlan';
import { Datofelt } from './felter/Datofelt';
import { Kategorifelt } from './felter/Kategorifelt';
import { Merknadsfelt } from './felter/Merknadsfelt';
import { Tekstfelt } from './felter/Tekstfelt';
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
  const [feltfeil, setFeltfeil] = useState<Feltstatuser>({});
  const [fase, setFase] = useState<Fase>({ navn: 'skjema' });
  /** True once an attempt in this form ended «uavklart»: every later attempt must be confirmed. */
  const [maBekreftes, setMaBekreftes] = useState(false);
  /** Increased each time the message at the top shall take focus. */
  const [meldingsfokus, setMeldingsfokus] = useState(0);

  const id = useId();
  const lagrerId = `${id}-lagrer`;
  const sperretId = `${id}-sperret`;
  const henterId = `${id}-henter`;
  const feltsperreId = `${id}-feltsperre`;

  const tittelRef = useRef<HTMLInputElement>(null);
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
  // In the same commit as the message is shown.
  useLayoutEffect(() => {
    if (meldingsfokus > 0) meldingRef.current?.focus();
  }, [meldingsfokus]);

  function byttFase(ny: Fase) {
    faseNa.current = ny.navn;
    setFase(ny);
  }

  const fokuserMeldingen = () => setMeldingsfokus((n) => n + 1);

  const endre = (navn: Feltnavn) => (verdi: string) => setFelter((forrige) => ({ ...forrige, [navn]: verdi }));

  function lukk() {
    // Not while the write call is under way.
    if (faseNa.current !== 'lagrer') onLukk();
  }

  async function lagre() {
    const na = faseNa.current;
    if (na === 'lagrer' || na === 'henter' || na === 'henting-feilet') return;

    const resultat = valider(felter, { datoformat: 'visning' });
    setFeltfeil(resultat.feltstatus);
    if (!resultat.gyldig) {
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
    if (harFelttreff) setFeltfeil(underFeltene);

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
    fokuserMeldingen();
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

  return (
    <Modal tittel="Ny aktivitet" onLukk={lukk} escSperret={lagrer} initialFokus={tittelRef}>
      <div role="status">
        {melding.length > 0 && (
          <div
            className={`ny-aktivitet__melding ny-aktivitet__melding--${usikkert ? 'usikker' : 'feil'}`}
            ref={meldingRef}
            tabIndex={-1}
          >
            {melding.map((avsnitt) => (
              <p key={avsnitt}>{avsnitt}</p>
            ))}
          </div>
        )}
      </div>

      <form className="ny-aktivitet" noValidate onSubmit={vedInnsending}>
        <Tekstfelt
          etikett="Tittel (obligatorisk)"
          ref={tittelRef}
          verdi={felter.tittel}
          onEndre={endre('tittel')}
          feil={feltfeil.tittel}
          sperretArsakId={feltsperre}
        />
        <div className="ny-aktivitet__rad">
          <Datofelt
            etikett="Startdato (obligatorisk)"
            feltnavn="startdato"
            idag={idag}
            startmaned={startmaned}
            verdi={felter.startdato}
            onEndre={endre('startdato')}
            feil={feltfeil.startdato}
            sperretArsakId={feltsperre}
          />
          <Datofelt
            etikett="Sluttdato (obligatorisk)"
            feltnavn="sluttdato"
            idag={idag}
            startmaned={startmaned}
            verdi={felter.sluttdato}
            onEndre={endre('sluttdato')}
            feil={feltfeil.sluttdato}
            sperretArsakId={feltsperre}
          />
        </div>
        <div className="ny-aktivitet__rad">
          <Kategorifelt
            etikett="Kategori (obligatorisk)"
            verdi={felter.kategori}
            onEndre={endre('kategori')}
            feil={feltfeil.kategori}
            sperretArsakId={feltsperre}
          />
          <Tekstfelt
            etikett="Ansvarsområde (obligatorisk)"
            verdi={felter.ansvarsomrade}
            onEndre={endre('ansvarsomrade')}
            feil={feltfeil.ansvarsomrade}
            sperretArsakId={feltsperre}
          />
        </div>
        <Merknadsfelt
          etikett="Merknader (valgfritt)"
          verdi={felter.merknader}
          onEndre={endre('merknader')}
          feil={feltfeil.merknader}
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
    </Modal>
  );
}
