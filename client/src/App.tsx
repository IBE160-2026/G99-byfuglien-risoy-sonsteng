import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../shared/api';
import { bererAr, idag, type Maned } from '../../shared/dato';
import { APPNAVN, PRODUKTNAVN } from '../../shared/produkt';
import { AktivitetModal } from './aktivitet/AktivitetModal';
import { LagretMelding } from './aktivitet/LagretMelding';
import { NyAktivitetModal } from './aktivitet/NyAktivitetModal';
import { AnalyseModal } from './analyse/AnalyseModal';
import { Gjennomgang } from './analyse/Gjennomgang';
import { Gjennomgangsindikator } from './analyse/Gjennomgangsindikator';
import { skalGaTilOppsummering } from './analyse/automatiskOppsummering';
import { tilGjennomgangForslag } from './analyse/gjennomgangsberegning';
import {
  fokusHandtert,
  startGjennomgang,
  visOversikt,
  type GjennomgangTilstand,
  type Gjennomgangsendring,
} from './analyse/gjennomgangstilstand';
import type { Slettemelding, UkjentSletting } from './aktivitet/Slettebekreftelse';
import { useApenAktivitet } from './aktivitet/useApenAktivitet';
import { aktiviteterPerManed } from './arshjul/aktiviteterPerManed';
import { Arshjul } from './arshjul/Arshjul';
import { Arvelger } from './arshjul/Arvelger';
import { Tegnforklaring } from './arshjul/Tegnforklaring';
import { DemoMerke, useDemoModus } from './DemoMerke';
import { GaTilOppsummering } from './fullforing/GaTilOppsummering';
import { Oppsummering, type FullforingResultat, type UsikkertForsok } from './fullforing/Oppsummering';
import { Statusomrade } from './felles/Statusomrade';
import { utilgjengelig } from './felles/utilgjengelig';
import { Manedsnavigasjon } from './maned/Manedsnavigasjon';
import { Manedsvisning } from './maned/Manedsvisning';
import { PLAN_FRA_FOR_KALLET_MELDING } from './analyse/ForkastGjennomgang';
import { hentOgGiVidere } from './plan/hentOgGiVidere';
import { usePlan, type Plantilstand } from './plan/usePlan';
import './App.css';

/** What the user is told when the plan could not be fetched (NFR-4). Own texts are [FORELØPIG]. */
function feilmelding({ code, message }: Extract<Plantilstand, { status: 'feil' }>): string {
  if (message === undefined) return 'Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.';
  // The server's message about a damaged plan file already says what to do.
  if (code === 'STORE_CORRUPT') return message;
  return `${message} Last siden på nytt for å hente planen igjen.`;
}

const OPPLASTING_SPERRET = 'Opplasting er sperret mens en gjennomgang pågår. Fullfør eller forkast gjennomgangen først.';

const HENTER_PLANEN = 'Henter planen …'; // [FORELØPIG]

/** Text for the status region in the year view: waiting for the plan, or a year with nothing in it. */
function statustekst(plan: Plantilstand, ar: number): string {
  if (plan.status === 'henter') return HENTER_PLANEN;
  if (plan.status === 'klar' && !plan.aktiviteter.some((a) => bererAr(a.startdato, a.sluttdato, ar))) {
    return `Ingen aktiviteter er lagt inn i ${ar}`;
  }
  return '';
}

/** What the message strip can be about. */
type Stripemelding =
  | { lagret: Aktivitet }
  | { slettet: Slettemelding }
  | { fullfort: Slettemelding }
  | { forkastet: number; etterUkjent: boolean; planIkkeHentet?: boolean };

export interface AppEgenskaper {
  /** Read to find today's date; the system clock unless a test injects another. */
  klokke?: () => Date;
}

/**
 * App shell: top bar, message strip, then main content (DESIGN.md › Layout &
 * Spacing). There is no router: App holds the choice between the year view (F1)
 * and the month view (F2), and owns the plan, the selected calendar year and the
 * month last visited, so they survive changes of view and nothing is fetched
 * again. It also owns the open activity. Later stories add actions to the top
 * bar, the review indicator under it, and more views in main. DOM order gives
 * the tab order calendar year picker or month navigation → «Ny aktivitet» → main
 * content (UX-DR39).
 */
export function App({ klokke }: AppEgenskaper) {
  // Shown only when the server reports demoMode: true (AD-10).
  const demoModus = useDemoModus();
  // Set once at startup; after that only the picker changes it.
  const [valgtAr, setValgtAr] = useState(() => Number(idag(klokke).slice(0, 4)));
  const [tabulatormaned, setTabulatormaned] = useState(1);
  /** The month shown in the month view, or null in the year view. */
  const [vistManed, setVistManed] = useState<Maned | null>(null);
  /** The month the user last left the month view from; it is marked in the wheel of its year. */
  const [sistBesokt, setSistBesokt] = useState<Maned | null>(null);
  /** True when the wheel shall take the focus as it appears again. */
  const [fokusTilHjulet, setFokusTilHjulet] = useState(false);
  const { plan, settAktiviteter, startHenting } = usePlan();
  const [skjemaApent, setSkjemaApent] = useState(false);
  /** What the message strip is about; it stays until «Lukk» or a new message. */
  const [stripe, setStripe] = useState<Stripemelding | null>(null);
  const lagret = stripe && 'lagret' in stripe ? stripe.lagret : null;
  /** Deletions with unknown outcome, kept while the app runs (Slettebekreftelse.tsx). */
  const [ukjenteSlettinger] = useState(() => new Map<string, UkjentSletting>());
  /** The open activity, shown in the one modal for F3–F5. */
  const aktivitetsmodal = useApenAktivitet(plan.status === 'klar' ? plan.aktiviteter : null);
  /** As it is in the plan now, so the message follows a later edit of the activity. */
  const meldt = lagret && ((plan.status === 'klar' && plan.aktiviteter.find((a) => a.id === lagret.id)) || lagret);
  /** A message that waits for the background to be active again (D2). */
  const [ventendeStripe, setVentendeStripe] = useState<Stripemelding | null>(null);
  const [analyseApen, setAnalyseApen] = useState(false);
  /** The review of the suggestions from an analysis (AD-2); null when there is none. The plan is never changed by it. */
  const [gjennomgang, setGjennomgangTilstand] = useState<GjennomgangTilstand | null>(null);
  /** The latest review state, also between two events before the next rendering (Story 3.11, UX-08). */
  const gjennomgangRef = useRef<GjennomgangTilstand | null>(null);
  const setGjennomgang = useCallback((ny: GjennomgangTilstand | null) => {
    gjennomgangRef.current = ny;
    setGjennomgangTilstand(ny);
  }, []);
  /** True when F8 was opened by the last choice (UX-08); then it shows what the choice was. */
  const [oppsummeringsmelding, setOppsummeringsmelding] = useState<string | null>(null);
  /** True when F7 is shown; false in F1/F2 while a review is active. Only a choice of view, not part of the review. */
  const [visGjennomgang, setVisGjennomgang] = useState(false);
  /** True when F8 (the summary) is shown instead of F7. Reset whenever F7 is left or the review ends. */
  const [visOppsummering, setVisOppsummering] = useState(false);
  /**
   * The active suggestion, «Skjul»/«Vis alle forslag», the values, the choices and the focus target change only through this.
   * UX-08: when a choice takes the last unprocessed suggestion and nothing approved must be fixed, F8 opens by itself.
   * Going back to F7 never opens F8 again, since only a choice can make the number of unprocessed go to 0.
   */
  const endreGjennomgang = useCallback((endring: Gjennomgangsendring) => {
    const fra = gjennomgangRef.current;
    if (fra === null) return;
    const til = endring(fra); // `endring` must be pure
    if (til === fra) return;
    if (skalGaTilOppsummering(fra, til)) {
      setOppsummeringsmelding(til.kunngjoring?.tekst ?? null);
      setGjennomgang({ ...til, kunngjoring: null, fokusmal: null });
      setVisOppsummering(true);
    } else {
      setGjennomgang(til);
    }
  }, [setGjennomgang]);
  const iGjennomgang = gjennomgang !== null && visGjennomgang;
  const erF7 = iGjennomgang && !visOppsummering;
  const erF8 = iGjennomgang && visOppsummering;
  const fullforTeller = useRef(0);
  const [utenHjul, setUtenHjul] = useState(0);
  /** A commit with unknown outcome belongs to the review, not to F8, which can be left (Story 3.7b). */
  const usikkertForsok = useRef<UsikkertForsok | null>(null);
  /** Counts discarded reviews, so every message is new to the live region; focus follows. */
  const [forkastinger, setForkastinger] = useState(0);
  const opplastingArsakId = useId();
  const visAlleRef = useRef<HTMLButtonElement>(null);
  const lastOppRef = useRef<HTMLButtonElement>(null);
  const nyAktivitetRef = useRef<HTMLButtonElement>(null);
  /** For controls in the strip that disappear when used. */
  const fokuserNyAktivitet = () => nyAktivitetRef.current?.focus();

  /** To the year view of the shown month's year, with that month marked and in focus (FR-10). */
  function tilArsvisning(fra: Maned) {
    setValgtAr(fra.ar);
    setTabulatormaned(fra.maned);
    setSistBesokt(fra);
    setVistManed(null);
    // Without a fetched plan there is no wheel, and a wheel that comes later must not take the focus.
    const harHjul = plan.status === 'klar';
    setFokusTilHjulet(harHjul);
    if (!harHjul) fokuserNyAktivitet();
  }

  /** F1 for the year chosen in F1, also when the review was opened from F2; the wheel takes the focus. */
  function tilArshjuletFraGjennomgang() {
    setVisGjennomgang(false);
    setVisOppsummering(false);
    setOppsummeringsmelding(null);
    setVistManed(null);
    setFokusTilHjulet(plan.status === 'klar');
    if (plan.status !== 'klar') setUtenHjul((n) => n + 1);
    // The message may ask the user to check the plan, so it must not be the plan from before the call.
    const forsok = usikkertForsok.current;
    if (forsok !== null) {
      // Only true to say while no plan has been fetched since the attempt.
      const fraForKallet = !forsok.planHentet;
      void hentOgGiVidere(startHenting).then((u) => {
        if (u.utfall === 'hentet') forsok.planHentet = true;
        else if (fraForKallet) setVentendeStripe({ fullfort: { id: `plan-ikke-hentet-${++fullforTeller.current}`, tekst: PLAN_FRA_FOR_KALLET_MELDING } });
      });
    }
  }

  /** Ends the review without saving: F1 in the chosen calendar year, and nothing is sent (Story 3.8). */
  function forkastGjennomgangen() {
    const etterUkjent = usikkertForsok.current !== null;
    usikkertForsok.current = null;
    setGjennomgang(null);
    setVisGjennomgang(false);
    setVisOppsummering(false);
    setOppsummeringsmelding(null);
    setVistManed(null);
    setSistBesokt(null);
    setFokusTilHjulet(false);
    setStripe(null);
    const melding = { forkastet: forkastinger + 1, etterUkjent };
    if (!etterUkjent) setVentendeStripe(melding);
    // The user is told to check the plan: fetch it first, and say so if it cannot be fetched.
    else {
      setVentendeStripe(null);
      void hentOgGiVidere(startHenting).then((u) => setVentendeStripe({ ...melding, planIkkeHentet: u.utfall !== 'hentet' }));
    }
    setForkastinger(forkastinger + 1);
  }

  /** The commit is done (or nothing was saved): the review ends, F1 shows the year, the strip tells what happened. */
  function fullforGjennomgang(r: FullforingResultat) {
    if (r.plan !== null) settAktiviteter(r.plan);
    // The commit succeeded but the plan could not be fetched: fetch it again, as after a saved activity.
    else if (r.trengerHenting) void hentOgGiVidere(startHenting);
    setGjennomgang(null);
    setVisGjennomgang(false);
    setVisOppsummering(false);
    setOppsummeringsmelding(null);
    setVistManed(null);
    setSistBesokt(null);
    setValgtAr(r.nyttValgtAr);
    setFokusTilHjulet(plan.status === 'klar' || r.plan !== null);
    if (plan.status !== 'klar' && r.plan === null) setUtenHjul((n) => n + 1);
    // Like after discarding (D2): the review view closes and the live region is back in the tree two frames later;
    // text put in the same frame was not read by Narrator (V2, 13.12.2026; passed retest, root cause not confirmed).
    setStripe(null);
    setVentendeStripe({ fullfort: { id: `fullfort-${++fullforTeller.current}`, tekst: r.melding } });
  }

  // D2: a modal closes and the background stops being inert in one commit. Text
  // put into the live region in that same frame meets a region that is new to the
  // accessibility tree, and Narrator did not read it. The message therefore comes
  // two animation frames later, when the region is back in the tree.
  const aktivitetsmodalApen = aktivitetsmodal.apen !== null;
  useEffect(() => {
    // Also while another activity's modal is open: the strip is inert behind it.
    if (ventendeStripe === null || skjemaApent || aktivitetsmodalApen) return;
    let ramme = requestAnimationFrame(() => {
      ramme = requestAnimationFrame(() => {
        setStripe(ventendeStripe);
        setVentendeStripe(null);
      });
    });
    return () => cancelAnimationFrame(ramme);
  }, [ventendeStripe, skjemaApent, aktivitetsmodalApen]);

  // «Forkast gjennomgang» is gone with F7; «Last opp dokument» is back in the same commit. [FORELØPIG]
  useLayoutEffect(() => {
    if (forkastinger > 0) lastOppRef.current?.focus();
  }, [forkastinger]);

  // F8 or F7 closed without a wheel to take the focus (NFR-7).
  useLayoutEffect(() => {
    if (utenHjul > 0) nyAktivitetRef.current?.focus();
  }, [utenHjul]);

  // «Skjul» in F7 disappears when used; «Vis alle forslag» in the top bar takes the focus (fokusmal, Story 3.4).
  const fokusmal = gjennomgang?.fokusmal ?? null;
  useLayoutEffect(() => {
    if (fokusmal !== 'vis-alle') return;
    visAlleRef.current?.focus();
    endreGjennomgang(fokusHandtert);
  }, [fokusmal, endreGjennomgang]);

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-header__product">
          <span className="app-header__navn">{PRODUKTNAVN}</span>
          <span>{APPNAVN}</span>
        </span>
        {erF7 && (
          // F7 has its own top bar (3.6): no year picker, month navigation, «Ny aktivitet» or «Last opp dokument».
          <button
            type="button"
            className="button button--secondary"
            onClick={tilArshjuletFraGjennomgang}
          >
            ← Til årshjulet
          </button>
        )}
        {!iGjennomgang &&
          (vistManed ? (
            <Manedsnavigasjon
              ar={vistManed.ar}
              maned={vistManed.maned}
              onByttManed={setVistManed}
              onTilArsvisning={() => tilArsvisning(vistManed)}
            />
          ) : (
            <Arvelger valgtAr={valgtAr} onByttAr={setValgtAr} />
          ))}
        {!iGjennomgang && (
          <button
            type="button"
            className="button button--primary"
            ref={nyAktivitetRef}
            onKeyDown={(e) => {
              // Focus comes here from the form and the message strip; a held Enter must not open the form.
              if (e.key === 'Enter' && e.repeat) e.preventDefault();
            }}
            onClick={() => {
              // The modal returns focus to the element that has it now.
              fokuserNyAktivitet();
              setSkjemaApent(true);
            }}
          >
            Ny aktivitet
          </button>
        )}
        {!iGjennomgang && (
          <div className="app-header__opplasting">
            <button
              type="button"
              className="button button--secondary"
              ref={lastOppRef}
              // While a review is active an upload would replace it: unavailable with a visible reason (3.6).
              {...utilgjengelig(gjennomgang !== null ? opplastingArsakId : undefined)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.repeat) e.preventDefault();
              }}
              onClick={() => {
                if (gjennomgang !== null) return;
                // The modal returns focus to the element that has it now.
                lastOppRef.current?.focus();
                setAnalyseApen(true);
              }}
            >
              Last opp dokument
            </button>
            {gjennomgang !== null && (
              <p className="app-header__arsak" id={opplastingArsakId}>
                {OPPLASTING_SPERRET}
              </p>
            )}
          </div>
        )}
        {erF7 && gjennomgang.oversiktSkjult && (
          <button
            type="button"
            className="button button--secondary"
            ref={visAlleRef}
            aria-expanded="false"
            onClick={() => endreGjennomgang(visOversikt)}
          >
            {`Vis alle forslag (${gjennomgang.forslag.length})`}
          </button>
        )}
        {/* The review status (FR-21) stands under the heading in F7 (Story 3.11, P08), always visible there. */}
        {erF7 && <GaTilOppsummering forslag={tilGjennomgangForslag(gjennomgang)} onGaTil={() => {
            // A manual open never shows the message of an earlier automatic one (UX-08).
            setOppsummeringsmelding(null);
            setVisOppsummering(true);
          }} />}
        {(gjennomgang?.demoMode ?? demoModus) && <DemoMerke />}
      </header>
      {gjennomgang !== null && !visGjennomgang && (
        <Gjennomgangsindikator
          behandling={gjennomgang.behandling}
          onGaTil={() => {
            setVisGjennomgang(true);
            endreGjennomgang((g) => ({ ...g, fokusmal: 'overskrift' }));
          }}
        />
      )}
      {/* Always rendered, so its live region announces a new message. */}
      <LagretMelding
        aktivitet={meldt}
        // One slot for every text message: a deleted activity or a completed review.
        slettemelding={stripe && 'slettet' in stripe ? stripe.slettet : stripe && 'fullfort' in stripe ? stripe.fullfort : null}
        forkastet={stripe && 'forkastet' in stripe ? stripe.forkastet : null}
        forkastetEtterUkjent={stripe !== null && 'forkastet' in stripe && stripe.etterUkjent}
        planIkkeHentet={stripe !== null && 'forkastet' in stripe && stripe.planIkkeHentet === true}
        vist={vistManed ?? { ar: valgtAr }}
        // The link disappears when used; the month view puts the focus on its title.
        onApneManed={setVistManed}
        onLukk={(hendelse) => {
          // The strip follows the scrolling, so «Ny aktivitet» may be out of sight. A mouse click
          // leaves the focus alone; the keyboard (detail 0) gets it back there and scrolls to it.
          if (hendelse.detail === 0) nyAktivitetRef.current?.focus();
          setStripe(null);
        }}
      />
      <main className="app-main">
        {erF8 ? (
          // F8. `planFor` is always the plan shown now (a binding requirement of Story 3.7b).
          <Oppsummering
            usikkert={usikkertForsok}
            forslag={tilGjennomgangForslag(gjennomgang)}
            valgtAr={valgtAr}
            planFor={plan.status === 'klar' ? plan.aktiviteter : null}
            sisteMelding={oppsummeringsmelding}
            onTilbake={() => {
              setOppsummeringsmelding(null);
              setVisOppsummering(false);
              endreGjennomgang((g) => ({ ...g, fokusmal: 'overskrift' }));
            }}
            onFullfort={fullforGjennomgang}
            onTilArshjulet={tilArshjuletFraGjennomgang}
            onPlanHentet={settAktiviteter}
          />
        ) : erF7 ? (
          // F7. The state lives in App, above the views (AD-2); `visGjennomgang` only chooses what is shown (3.6).
          <Gjennomgang tilstand={gjennomgang} idag={idag(klokke)} onEndre={endreGjennomgang} onForkast={forkastGjennomgangen} />
        ) : vistManed ? (
          // F2. Like the wheel, the grid is never shown without a fetched plan: it would look empty.
          plan.status === 'klar' ? (
            <Manedsvisning
              ar={vistManed.ar}
              maned={vistManed.maned}
              aktiviteter={plan.aktiviteter}
              onApneAktivitet={aktivitetsmodal.apneAktivitet}
            />
          ) : (
            <div className="manedsvisning-uten-plan">
              <Statusomrade className="arsvisning__status" tekst={plan.status === 'henter' ? HENTER_PLANEN : ''} />
              {plan.status === 'feil' && <p role="alert">{feilmelding(plan)}</p>}
            </div>
          )
        ) : (
          // F1: heading, explanation and messages stand beside the wheel, which needs the height.
          <div className="arsvisning">
            <div className="arsvisning__tekst">
              {/* [FORELØPIG] */}
              <h1 className="page-title">Årshjulet</h1>
              <Statusomrade className="arsvisning__status" tekst={statustekst(plan, valgtAr)} />
              {plan.status === 'feil' && <p role="alert">{feilmelding(plan)}</p>}
              {plan.status === 'klar' && (
                // [FORELØPIG]
                <p className="metadata">
                  Tallene viser unike aktiviteter som berører måneden. En aktivitet over et månedsskifte telles i begge
                  månedene, så tallene kan ikke summeres.
                </p>
              )}
            </div>
            {/* Never shown without a fetched plan: zeros would look like an empty plan. */}
            {plan.status === 'klar' && (
              <div className="arsvisning__hjul">
                <Arshjul
                  ar={valgtAr}
                  perManed={aktiviteterPerManed(plan.aktiviteter, valgtAr)}
                  tabulatormaned={tabulatormaned}
                  onTabulatormaned={setTabulatormaned}
                  onApneManed={(maned) => setVistManed({ ar: valgtAr, maned })}
                  valgtManed={sistBesokt?.ar === valgtAr ? sistBesokt.maned : undefined}
                  taFokus={fokusTilHjulet}
                />
              </div>
            )}
            {/* Always shown (UX-DR14). App.css places it beside the wheel, or under the text. */}
            <div className="arsvisning__tegnforklaring">
              <Tegnforklaring />
            </div>
          </div>
        )}
      </main>
      {analyseApen && (
        <AnalyseModal
          onForslag={(resultat) => {
            usikkertForsok.current = null;
            setGjennomgang(startGjennomgang(resultat, resultat.filnavn));
            setVisOppsummering(false);
            setOppsummeringsmelding(null);
            setVentendeStripe(null);
            // A message about an earlier review does not belong to this one.
            setStripe((s) => (s && ('forkastet' in s || 'fullfort' in s) ? null : s));
            setVisGjennomgang(true);
            setAnalyseApen(false);
          }}
          onLukk={() => setAnalyseApen(false)}
        />
      )}
      {skjemaApent && (
        <NyAktivitetModal
          idag={idag(klokke)}
          startmaned={vistManed ?? undefined}
          aktiviteter={plan.status === 'klar' ? plan.aktiviteter : null}
          onPlanEndret={settAktiviteter}
          startHenting={startHenting}
          onLagret={(aktivitet) => {
            setSkjemaApent(false);
            setVentendeStripe({ lagret: aktivitet });
          }}
          onLukk={() => setSkjemaApent(false)}
        />
      )}
      {/* An activity is only open when the plan is fetched. */}
      {aktivitetsmodal.apen && plan.status === 'klar' && (
        <AktivitetModal
          {...aktivitetsmodal.apen}
          onVisning={aktivitetsmodal.byttVisning}
          onLukk={aktivitetsmodal.lukk}
          onSlettet={(slettet) => {
            // The modal closes in this commit; the message comes when the background is active (D2).
            setVentendeStripe({ slettet });
            aktivitetsmodal.lukkEtterSletting();
          }}
          // An open modal for the deleted activity closes by itself (useApenAktivitet.ts).
          // Another modal may be open, so this message waits too (D2).
          onSlettetEtterLukking={(slettet) => setVentendeStripe({ slettet })}
          ukjenteSlettinger={ukjenteSlettinger}
          idag={idag(klokke)}
          startmaned={vistManed ?? undefined}
          aktiviteter={plan.aktiviteter}
          onPlanEndret={settAktiviteter}
          startHenting={startHenting}
        />
      )}
    </div>
  );
}
