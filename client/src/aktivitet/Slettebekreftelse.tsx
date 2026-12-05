/**
 * F5, the confirmation before a stored activity is deleted (Story 2.6, FR-5):
 * the question, DELETE /api/activities/:id and the handling of every outcome. It
 * is content of the activity modal (AktivitetModal.tsx). Nothing is repeated by
 * itself, and there is no undo.
 */
import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref, type RefObject } from 'react';
import { z } from 'zod';
import type { Aktivitet } from '../../../shared/api';
import { stoppHoldtEnter } from '../felles/stoppHoldtEnter';
import { utilgjengelig } from '../felles/utilgjengelig';
import { avklarSletting, utforSkriving, type BekreftetFeil } from '../lagring/lagringsutfall';
import { hentOgGiVidere, type StartHenting } from '../plan/hentOgGiVidere';
import { visDato } from './Aktivitetsdetaljer';
import './AktivitetSkjema.css';
import './Slettebekreftelse.css';

/* The question, «Avbryt», «Prøv igjen» and «‹Tittel› er slettet.» are decided (epics.md, Story 2.6). */
const TEKST = {
  mislyktes: 'Slettingen mislyktes. Aktiviteten er ikke slettet. Prøv igjen.', // [FORELØPIG]
  mislyktesEtterUkjent:
    'Det siste sletteforsøket mislyktes. Et tidligere forsøk kan likevel være gjennomført. Kontroller planen før du prøver igjen.', // [FORELØPIG]
  usikker: 'Fikk ikke svar fra appen. Slettingen kan være gjennomført. Kontroller planen før du prøver igjen.', // [FORELØPIG]
  ikkeFunnet:
    'Aktiviteten står fortsatt i planen nå. Kontroller planen før du prøver igjen: et kall uten svar kan bli utført senere.', // [FORELØPIG]
  uavklart: 'Det kan ikke avgjøres om slettingen ble gjennomført. Kontroller aktiviteten i planen før du eventuelt sletter den.', // [FORELØPIG]
  sletter: 'Sletter … Du kan ikke avbryte eller sende på nytt før appen har svart.', // [FORELØPIG]
  sperret: 'Sletting er utilgjengelig til planen er hentet på nytt.', // [FORELØPIG]
  henter: 'Henter planen …', // [FORELØPIG]
  hentingFeilet: 'Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».', // [FORELØPIG]
  borte: 'Aktiviteten finnes ikke lenger i planen.', // [FORELØPIG]
};

/** As in the saving of the form (AktivitetSkjema.tsx), with the same meaning of each phase. */
type Fase =
  | { navn: 'bekreft' }
  | { navn: 'sletter' }
  | { navn: 'feilet'; melding: string[] }
  | { navn: 'henter' }
  | { navn: 'henting-feilet'; servermelding?: string }
  | { navn: 'ikke-funnet' }
  | { navn: 'uavklart' };

/**
 * Which buttons stand: the first confirmation, a new attempt, or a new attempt
 * that must be confirmed because an earlier one could not be decided. It does
 * not change while a call or a fetch is under way.
 */
type Forsok = 'forste' | 'igjen' | 'likevel';

const NAVN: Record<Forsok, string> = {
  forste: 'Slett aktiviteten',
  igjen: 'Prøv igjen',
  likevel: 'Slett likevel', // [FORELØPIG]
};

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

/** What the message strip shall say after F5; `id` is the activity it is about. */
export interface Slettemelding {
  id: string;
  tekst: string;
}

/** A deletion with unknown outcome, as the owner keeps it for the activity. */
export interface UkjentSletting {
  /** The plan the client had before the latest such call. */
  forrige: Aktivitet[];
  /** The activity that was to be deleted. */
  sendt: Aktivitet;
  /** An attempt could not be decided: every later one must be confirmed. */
  uavklart: boolean;
}

export interface Slettehandtak {
  /** «Avbryt» and Esc. */
  lukk: () => void;
}

export interface Slettegrunnlag {
  /** The plan the client has. */
  aktiviteter: Aktivitet[];
  /** The whole plan after a change. */
  onPlanEndret: (aktiviteter: Aktivitet[]) => void;
  /** See plan/hentOgGiVidere.ts. */
  startHenting: StartHenting;
  /**
   * Deletions with unknown outcome by activity id. The owner keeps it as long as
   * the app runs, so a later F5 for the activity starts by fetching the plan, and
   * no later message says that it is not deleted. This component changes it.
   */
  ukjenteSlettinger: Map<string, UkjentSletting>;
  /** The activity is no longer in the plan; the owner closes the modal and shows the message. */
  onSlettet: (melding: Slettemelding) => void;
  /**
   * A fetch that answered after F5 was closed shows that the activity is deleted.
   * The owner shows the message and closes nothing: a modal may be about
   * something else.
   */
  onSlettetEtterLukking: (melding: Slettemelding) => void;
}

interface SlettebekreftelseEgenskaper extends Slettegrunnlag {
  ref: Ref<Slettehandtak>;
  /** The activity as it is in the plan now. */
  aktivitet: Aktivitet;
  /** The «Avbryt» button; the owner of the modal gives it the first focus. */
  avbrytRef: RefObject<HTMLButtonElement | null>;
  /** The DELETE call is under way; «Avbryt» and Esc do nothing then. */
  onSletter: (sletter: boolean) => void;
  /** «Avbryt» and Esc. */
  onAvbryt: () => void;
}

export function Slettebekreftelse(egenskaper: SlettebekreftelseEgenskaper) {
  const { ref, aktivitet, avbrytRef, onSletter } = egenskaper;
  /** An earlier deletion of this activity with unknown outcome, when F5 opens. */
  const [tidligere] = useState(() => egenskaper.ukjenteSlettinger.get(aktivitet.id));
  // Then F5 starts blocked, until the plan is fetched and compared.
  const [fase, setFase] = useState<Fase>({ navn: tidligere ? 'henter' : 'bekreft' });
  const [forsok, setForsok] = useState<Forsok>(tidligere?.uavklart ? 'likevel' : 'forste');
  /** Increased each time the message shall take focus. */
  const [meldingsfokus, setMeldingsfokus] = useState(0);

  const id = useId();
  const sporsmalId = `${id}-sporsmal`;
  const sletterId = `${id}-sletter`;
  const sperretId = `${id}-sperret`;
  const henterId = `${id}-henter`;

  const meldingRef = useRef<HTMLDivElement>(null);
  /** Same as fase.navn, but updated at once, so presses before the next rendering are stopped. */
  const faseNa = useRef<Fase['navn']>(fase.navn);
  /** Same as «likevel»: once an attempt ended «uavklart», every later one must be confirmed. */
  const maBekreftes = useRef(tidligere?.uavklart ?? false);
  /** The latest call with unknown outcome. */
  const ukjentKall = useRef(tidligere);
  const montert = useRef(true);
  /** The latest props, for use after a call has been answered. */
  const siste = useRef(egenskaper);
  useLayoutEffect(() => {
    siste.current = egenskaper;
  });
  useEffect(() => {
    montert.current = true;
    return () => {
      montert.current = false;
    };
  }, []);
  const hentetVedApning = useRef(false);
  useEffect(() => {
    if (!tidligere || hentetVedApning.current) return;
    hentetVedApning.current = true;
    void hent();
  }, []);
  // In the same commit as the message is shown.
  useLayoutEffect(() => {
    if (meldingsfokus > 0) meldingRef.current?.focus();
  }, [meldingsfokus]);

  const sletter = fase.navn === 'sletter';
  // A layout effect, so the modal has changed before anything is shown.
  useLayoutEffect(() => {
    onSletter(sletter);
    return () => onSletter(false);
  }, [sletter]);

  function byttFase(ny: Fase) {
    faseNa.current = ny.navn;
    setFase(ny);
  }

  const fokuserMeldingen = () => setMeldingsfokus((n) => n + 1);

  /**
   * A fetch from an earlier, closed F5 for the activity can answer «uavklart»
   * after this one has read the memory; that demand holds here too.
   */
  function krevesBekreftelse(aktivitetId: string): boolean {
    if (siste.current.ukjenteSlettinger.get(aktivitetId)?.uavklart) maBekreftes.current = true;
    return maBekreftes.current;
  }

  /** The buttons for the next attempt, after one that did not delete. */
  const nesteForsok = () => setForsok(krevesBekreftelse(siste.current.aktivitet.id) ? 'likevel' : 'igjen');

  /** «Avbryt» and Esc. */
  function lukk() {
    // Not while the DELETE call is under way.
    if (faseNa.current !== 'sletter') siste.current.onAvbryt();
  }

  useImperativeHandle(ref, () => ({ lukk }));

  /** The server answered that the activity is gone: it leaves the plan the client has. */
  function fjern(sendt: Aktivitet, tekst: string) {
    const { aktiviteter, onPlanEndret, onSlettet, ukjenteSlettinger } = siste.current;
    ukjenteSlettinger.delete(sendt.id);
    onPlanEndret(aktiviteter.filter((a) => a.id !== sendt.id));
    onSlettet({ id: sendt.id, tekst });
  }

  const erSlettet = (sendt: Aktivitet) => `${sendt.tittel} er slettet.`;

  async function slett() {
    const na = faseNa.current;
    if (na === 'sletter' || na === 'henter' || na === 'henting-feilet') return;
    const { aktivitet: sendt, aktiviteter: forrige } = siste.current;
    // The demand came after the buttons were shown: this press sends nothing.
    if (krevesBekreftelse(sendt.id) && forsok !== 'likevel') {
      byttFase({ navn: 'uavklart' });
      setForsok('likevel');
      fokuserMeldingen();
      return;
    }
    byttFase({ navn: 'sletter' });

    const utfall = await utforSkriving({
      url: `/api/activities/${encodeURIComponent(sendt.id)}`,
      metode: 'DELETE',
      forventetStatus: 204,
      svarskjema: z.undefined(),
    });
    if (utfall.utfall === 'lagret') {
      fjern(sendt, erSlettet(sendt));
    } else if (utfall.utfall === 'ukjent') {
      const uavklart = krevesBekreftelse(sendt.id);
      ukjentKall.current = { forrige, sendt, uavklart };
      siste.current.ukjenteSlettinger.set(sendt.id, ukjentKall.current);
      fokuserMeldingen();
      await hent();
    } else if (utfall.code === 'NOT_FOUND') {
      fjern(sendt, TEKST.borte);
    } else {
      visBekreftetFeil(sendt, utfall);
    }
  }

  function visBekreftetFeil(sendt: Aktivitet, { code, message }: BekreftetFeil) {
    // Never claim that the activity is not deleted after an attempt with unknown outcome.
    const forst = ukjentKall.current ? TEKST.mislyktesEtterUkjent : TEKST.mislyktes;
    // The server's message about a damaged plan file says what the user can do.
    byttFase({ navn: 'feilet', melding: [forst, ...(code === 'STORE_CORRUPT' && message ? [message] : [])] });
    nesteForsok();
    fokuserMeldingen();
  }

  /** Fetches the plan once after an unknown outcome and compares. Never writes. */
  async function hent() {
    const { forrige, sendt } = ukjentKall.current!;
    byttFase({ navn: 'henter' });
    const henting = await hentOgGiVidere(siste.current.startHenting);

    if (henting.utfall === 'feil') {
      if (montert.current) byttFase({ navn: 'henting-feilet', servermelding: henting.message });
      return;
    }
    const { utfall } = avklarSletting(forrige, henting.aktiviteter, sendt.id);
    // What is learnt is kept also when F5 is closed by now.
    const { ukjenteSlettinger } = siste.current;
    const minne = ukjenteSlettinger.get(sendt.id);
    if (utfall === 'uavklart' && minne) minne.uavklart = true;
    // The fetched plan is already passed on, so it is not changed here.
    if (utfall === 'lagret') {
      ukjenteSlettinger.delete(sendt.id);
      const melding = { id: sendt.id, tekst: erSlettet(sendt) };
      if (montert.current) siste.current.onSlettet(melding);
      // Without the memory, the deletion has been told already.
      else if (minne) siste.current.onSlettetEtterLukking(melding);
      return;
    }
    if (!montert.current) return;
    if (utfall === 'uavklart') maBekreftes.current = true;
    byttFase({ navn: utfall });
    nesteForsok();
    // The buttons change now; focus must not stay on one that gets a new name or moves.
    fokuserMeldingen();
  }

  const henter = fase.navn === 'henter';
  const planMangler = henter || fase.navn === 'henting-feilet';
  const melding = toppmelding(fase);
  const usikkert = fase.navn !== 'feilet';
  const periode =
    aktivitet.startdato === aktivitet.sluttdato
      ? visDato(aktivitet.startdato)
      : `${visDato(aktivitet.startdato)}–${visDato(aktivitet.sluttdato)}`;
  /** In a new attempt «Prøv igjen» is the primary action; otherwise «Avbryt». «Avbryt» always stands first. */
  const provIgjen = forsok === 'igjen';

  return (
    <div className="slettebekreftelse">
      <p className="slettebekreftelse__sporsmal tabular-nums" id={sporsmalId}>
        {`Slette aktiviteten? «${aktivitet.tittel}» (${periode}) fjernes fra planen. Slettingen kan ikke angres.`}
      </p>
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
      <div className="ny-aktivitet__arsaker" role="status">
        {sletter && <p id={sletterId}>{TEKST.sletter}</p>}
        {planMangler && <p id={sperretId}>{TEKST.sperret}</p>}
        {henter && <p id={henterId}>{TEKST.henter}</p>}
      </div>
      <div className="ny-aktivitet__handlinger">
        <button
          type="button"
          className={`button button--${provIgjen ? 'secondary' : 'primary'}`}
          ref={avbrytRef}
          // Read when the confirmation opens with focus here.
          aria-describedby={sporsmalId}
          {...utilgjengelig(sletter ? sletterId : undefined)}
          onKeyDown={stoppHoldtEnter}
          onClick={lukk}
        >
          Avbryt
        </button>
        <button
          type="button"
          className={`button button--${provIgjen ? 'primary' : 'secondary'}`}
          // The question, which may have changed, is read with the button; the reason while it is unavailable.
          aria-describedby={sporsmalId}
          {...utilgjengelig(sletter ? sletterId : planMangler ? sperretId : undefined)}
          onKeyDown={stoppHoldtEnter}
          onClick={(e) => {
            // The second click of a double click on «Slett» in F3 can land here.
            if (e.detail <= 1) void slett();
          }}
        >
          {NAVN[forsok]}
        </button>
        {planMangler && (
          <button
            type="button"
            className="button button--secondary"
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
  );
}
