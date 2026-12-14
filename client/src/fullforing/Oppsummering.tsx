/**
 * F8: summary and commit of a review (Story 3.7b). Owns the commit call and its outcomes; the review
 * state itself belongs to Stories 3.5/3.6 and comes in as `forslag`. When the commit is done it calls
 * `onFullfort` with the plan to show, the calendar year for F1 and the message for the strip; the
 * owner then ends the review. Nothing is ever repeated automatically, and nothing is stored in the browser.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Aktivitet, AktivitetInput } from '../../../shared/api';
import { Behandlingsikon } from '../analyse/Behandlingsikon';
import { stoppHoldtEnter } from '../felles/stoppHoldtEnter';
import { utilgjengelig } from '../felles/utilgjengelig';
import { hentPlan } from '../plan/hentPlan';
import {
  MELDING_AVSLUTTET_ETTER_UKJENT,
  MELDING_FORTSATT_UAVKLART,
  MELDING_HENTING_FEILET,
  MELDING_IKKE_FUNNET,
  MELDING_INGEN_LAGRET,
  MELDING_SENDT_FINNES,
  MELDING_UAVKLART,
  MELDING_USIKKER,
  bekreftetFeiltekst,
  fullforKall,
  lagretMelding,
} from './fullfor';
import '../analyse/Gjennomgang.css';
import './Oppsummering.css';
import { avklarFullforing, formaterAr, hindringstekst, kalenderarEtterFullforing, oppsummer, tilCommitKropp, type GjennomgangForslag } from './regler';

export interface FullforingResultat {
  /** For the message strip. */
  melding: string;
  /** The calendar year F1 shows. */
  nyttValgtAr: number;
  /**
   * The plan fetched or known after the commit; null when it is not known: no call was made (the plan is
   * unchanged), or the commit succeeded but the plan could not be fetched (`trengerHenting`).
   */
  plan: Aktivitet[] | null;
  /** True when the commit succeeded but the plan must be fetched again by the owner. */
  trengerHenting: boolean;
}

/** A commit whose outcome is not known: the plan to compare with, and what was sent. */
export interface UsikkertForsok {
  /** True when the owner has been given a plan fetched after this attempt. */
  planHentet?: boolean;
  basis: readonly Aktivitet[] | null;
  sendt: readonly AktivitetInput[];
  /** The plan could not settle it: a new attempt needs the user's confirmation, also after a confirmed failure. */
  maBekreftes?: boolean;
}

interface OppsummeringProps {
  forslag: readonly GjennomgangForslag[];
  valgtAr: number;
  /** The plan as the client had it before the call; null when it is not known. */
  planFor: readonly Aktivitet[] | null;
  /** UX-08: the message of the choice that opened F8 by itself, e.g. «Forslag 12 er avvist. Alle forslag er behandlet.». */
  sisteMelding?: string | null;
  onTilbake: () => void;
  onFullfort: (resultat: FullforingResultat) => void;
  /** «← Til årshjulet»: the «uavklart» message sends the user there to check the plan, so it is required. */
  onTilArshjulet: () => void;
  /** A plan this component fetched after an unknown outcome, so the owner shows what the user is told to check. */
  onPlanHentet?: (plan: Aktivitet[]) => void;
  /** Kept by the owner with the review, so that leaving F8 does not release an unknown outcome. */
  usikkert?: RefObject<UsikkertForsok | null>;
}

type Tilstand =
  | { fase: 'klar' }
  | { fase: 'sender' }
  | { fase: 'bekreftet-feil'; tekst: string; maBekreftes: boolean }
  | { fase: 'usikker'; plan: 'henter' | 'ikke-hentet' | 'ikke-funnet' | 'uavklart'; tekst?: string };

export function Oppsummering({ forslag, valgtAr, planFor, sisteMelding = null, onTilbake, onFullfort, onTilArshjulet, onPlanHentet, usikkert }: OppsummeringProps) {
  const overskriftRef = useRef<HTMLHeadingElement>(null);
  const egetForsok = useRef<UsikkertForsok | null>(null);
  const forsok = usikkert ?? egetForsok;
  const [tilstand, setTilstand] = useState<Tilstand>(() =>
    forsok.current ? { fase: 'usikker', plan: 'henter' } : { fase: 'klar' },
  );
  const [bekreftetNyttForsok, setBekreftetNyttForsok] = useState(false);
  const underveis = useRef(false);
  /** The region is empty as F8 appears and gets its text afterwards, so it is read (as Statusomrade). */
  const [visSiste, setVisSiste] = useState(false);
  useEffect(() => {
    setVisSiste(true);
  }, []);
  /** One plan fetch at a time, and nothing after the user has left F8. */
  const henter = useRef(false);
  const montert = useRef(true);
  useEffect(() => {
    montert.current = true;
    return () => {
      montert.current = false;
    };
  }, []);
  /** The plan a commit is compared with: the plan before the first call, then the latest one fetched. */
  const basis = useRef<readonly Aktivitet[] | null>(forsok.current ? forsok.current.basis : planFor);
  // Binding integration requirement: `planFor` is the plan the owner shows now. Before a commit is sent, or
  // after a confirmed failure, the comparison basis follows it; once the outcome is unknown, the basis is the
  // last plan this component fetched itself (see hentOgAvklar).
  const planForRef = useRef(planFor);
  useLayoutEffect(() => {
    overskriftRef.current?.focus();
  }, []);
  // Back in F8 with an unknown outcome: fetch the plan and compare, as right after the call. Nothing is sent.
  useEffect(() => {
    if (forsok.current) void hentOgAvklar();
    // Only when F8 is opened.
  }, []);

  if (planForRef.current !== planFor) {
    planForRef.current = planFor;
    if (tilstand.fase === 'klar' || tilstand.fase === 'bekreftet-feil') basis.current = planFor;
  }
  const { lagres, forkastes, ar } = oppsummer(forslag);
  const godkjent = lagres;
  const avvist = forslag.filter((f) => f.behandling === 'avvist').length;
  /** Defence in depth: F8 never sends proposals that F7's «Gå til oppsummering» would have stopped. */
  const ikkeKlar = forslag.length === 0 ? 'Gjennomgangen har ingen forslag.' : hindringstekst(forslag);
  const kropp = tilCommitKropp(forslag);
  const sendte = forslag.filter((f) => f.behandling === 'godkjent');

  function ferdig(plan: Aktivitet[] | null) {
    onFullfort({
      melding: lagretMelding(lagres, ar),
      nyttValgtAr: kalenderarEtterFullforing(valgtAr, kropp.aktiviteter),
      plan,
      trengerHenting: plan === null,
    });
  }

  /** Fetches the plan once and compares it with the plan before the call. */
  async function hentOgAvklar() {
    if (henter.current) return;
    henter.current = true;
    setTilstand({ fase: 'usikker', plan: 'henter' });
    const utfall = await hentPlan();
    henter.current = false;
    if (!montert.current) return;
    if (utfall.utfall !== 'hentet') return setTilstand({ fase: 'usikker', plan: 'ikke-hentet' });
    const sendt = forsok.current?.sendt ?? kropp.aktiviteter;
    let avklaring = avklarFullforing(basis.current, utfall.aktiviteter, sendt);
    // Without a plan from before the call, nothing can be said about whether it has changed.
    let tekst = basis.current === null ? MELDING_FORTSATT_UAVKLART : MELDING_UAVKLART;
    // Saved, but the choices were changed afterwards: the review must not end as if they were saved.
    if (avklaring === 'lagret' && JSON.stringify(sendt) !== JSON.stringify(kropp.aktiviteter)) {
      avklaring = 'uavklart';
      tekst = MELDING_SENDT_FINNES;
    }
    // Once unsettled, a later unchanged plan settles nothing: the activities may already be in the compared plan.
    if (avklaring === 'ikke-funnet' && forsok.current?.maBekreftes) {
      avklaring = 'uavklart';
      tekst = MELDING_FORTSATT_UAVKLART;
    }
    if (avklaring !== 'lagret') onPlanHentet?.(utfall.aktiviteter);
    if (avklaring === 'lagret') {
      forsok.current = null;
      return ferdig(utfall.aktiviteter);
    }
    // A new attempt is judged against what the plan looks like now (a change from another tab included).
    basis.current = utfall.aktiviteter;
    if (forsok.current) forsok.current = { basis: utfall.aktiviteter, sendt, maBekreftes: avklaring === 'uavklart', planHentet: true };
    setBekreftetNyttForsok(false);
    setTilstand({ fase: 'usikker', plan: avklaring, tekst });
  }

  async function fullfor() {
    if (underveis.current || henter.current || ikkeKlar !== null) return;
    if (lagres === 0) {
      const melding = forsok.current ? MELDING_AVSLUTTET_ETTER_UKJENT : MELDING_INGEN_LAGRET;
      return onFullfort({ melding, nyttValgtAr: valgtAr, plan: null, trengerHenting: false });
    }
    underveis.current = true;
    // The last choice has been told once; it is not announced again after an attempt to save (UX-09).
    setVisSiste(false);
    setBekreftetNyttForsok(false);
    setTilstand({ fase: 'sender' });
    try {
      const tidligere = forsok.current;
      forsok.current = { basis: basis.current, sendt: kropp.aktiviteter, maBekreftes: tidligere?.maBekreftes };
      const utfall = await fullforKall(kropp);
      if (utfall.utfall === 'lagret') forsok.current = null;
      // This attempt saved nothing; an earlier unknown one still stands.
      if (utfall.utfall === 'bekreftet-feil') forsok.current = tidligere;
      if (utfall.utfall === 'lagret') {
        // The plan is fetched again; if that fails, the plan is what it was plus what the server saved.
        const hentet = await hentPlan();
        if (hentet.utfall === 'hentet') return ferdig(hentet.aktiviteter);
        // Without a fetched plan, the plan before plus what the server saved is only known when the plan before is.
        return ferdig(basis.current === null ? null : [...basis.current, ...utfall.svar.aktiviteter]);
      }
      if (utfall.utfall === 'bekreftet-feil') {
        const tekst = bekreftetFeiltekst(utfall, sendte, tidligere !== null);
        return setTilstand({ fase: 'bekreftet-feil', tekst, maBekreftes: tidligere?.maBekreftes ?? false });
      }
      await hentOgAvklar();
    } finally {
      underveis.current = false;
    }
  }

  const sender = tilstand.fase === 'sender';
  const usikker = tilstand.fase === 'usikker' ? tilstand.plan : null;
  const maBekreftes = usikker === 'uavklart' || (tilstand.fase === 'bekreftet-feil' && tilstand.maBekreftes);
  const arsak =
    usikker === 'henter' || usikker === 'ikke-hentet'
      ? 'Fullfør og lagre er utilgjengelig til planen er hentet på nytt.'
      : maBekreftes && !bekreftetNyttForsok
        ? 'Bekreft at du har kontrollert planen før du prøver igjen.'
        : null;
  const sperretArsak = ikkeKlar ?? arsak;
  const sperret = sender || sperretArsak !== null;

  return (
    <section className="oppsummering" aria-labelledby="oppsummering-overskrift">
      {/* [FORELØPIG] */}
      <h1 className="page-title" id="oppsummering-overskrift" ref={overskriftRef} tabIndex={-1}>
        Oppsummering
      </h1>
      {/* P06: the same icons and colours as in the review; the text is the same, so colour is never alone. */}
      <p className="oppsummering__status">
        <span className="behandlingsstatus behandlingsstatus--godkjent">
          <Behandlingsikon type="godkjent" />
          {`${godkjent} godkjent`}
        </span>
        {' · '}
        <span className="behandlingsstatus behandlingsstatus--avvist">
          <Behandlingsikon type="avvist" />
          {`${avvist} avvist`}
        </span>
      </p>
      <p>
        {lagres === 1 ? '1 aktivitet lagres' : `${lagres} aktiviteter lagres`} ·{' '}
        {forkastes === 1 ? '1 forslag forkastes' : `${forkastes} forslag forkastes`}
      </p>
      {lagres > 0 && <p>Gjelder kalenderår: {formaterAr(ar)}</p>}
      <p className="metadata">
        Appen kontrollerer ikke om aktivitetene allerede finnes i planen. Mulige duplikater må du sjekke selv.
      </p>

      {/* [FORELØPIG] Always present, so the text is announced when it appears. */}
      <p role="status">{sender ? 'Lagrer …' : visSiste && sisteMelding !== null ? sisteMelding : ''}</p>
      {tilstand.fase === 'bekreftet-feil' && <p role="alert">{tilstand.tekst}</p>}
      {usikker !== null && (
        <div role="alert">
          <p>{MELDING_USIKKER}</p>
          {usikker === 'henter' && <p>Henter planen …</p>}
          {usikker === 'ikke-hentet' && <p>{MELDING_HENTING_FEILET}</p>}
          {usikker === 'ikke-funnet' && <p>{MELDING_IKKE_FUNNET}</p>}
          {tilstand.fase === 'usikker' && usikker === 'uavklart' && <p>{tilstand.tekst}</p>}
        </div>
      )}
      {maBekreftes && (
        <label>
          <input type="checkbox" checked={bekreftetNyttForsok} onChange={(e) => setBekreftetNyttForsok(e.target.checked)} />{' '}
          Jeg har kontrollert planen og vil prøve å lagre på nytt.
        </label>
      )}

      <div className="oppsummering__knapper">
        <button
          type="button"
          className="button button--primary"
          {...utilgjengelig(sperretArsak !== null ? 'oppsummering-arsak' : undefined)}
          aria-disabled={sperret || undefined}
          onKeyDown={stoppHoldtEnter}
          onClick={() => {
            if (!sperret) void fullfor();
          }}
        >
          Fullfør og lagre
        </button>
        {sperretArsak !== null && (
          <span id="oppsummering-arsak" className="metadata">
            {sperretArsak}
          </span>
        )}
        {usikker === 'ikke-hentet' && (
          <button type="button" className="button button--secondary" onClick={() => {
            // The button disappears while fetching.
            overskriftRef.current?.focus();
            void hentOgAvklar();
          }}>
            Hent planen på nytt
          </button>
        )}
        <button type="button" className="button button--secondary" disabled={sender || usikker === 'henter'} onClick={onTilbake}>
          Tilbake til gjennomgangen
        </button>
        <button type="button" className="button button--secondary" disabled={sender || usikker === 'henter'} onClick={onTilArshjulet}>
          ← Til årshjulet
        </button>
      </div>
    </section>
  );
}
