import { useEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../shared/api';
import { bererAr, idag, type Maned } from '../../shared/dato';
import { PRODUKTNAVN } from '../../shared/produkt';
import { LagretMelding } from './aktivitet/LagretMelding';
import { NyAktivitetModal } from './aktivitet/NyAktivitetModal';
import { AnalyseModal } from './analyse/AnalyseModal';
import { Gjennomgang, type GjennomgangTilstand } from './analyse/Gjennomgang';
import { aktiviteterPerManed } from './arshjul/aktiviteterPerManed';
import { Arshjul } from './arshjul/Arshjul';
import { Arvelger } from './arshjul/Arvelger';
import { DemoMerke, useDemoModus } from './DemoMerke';
import { Statusomrade } from './felles/Statusomrade';
import { Manedsnavigasjon } from './maned/Manedsnavigasjon';
import { Manedsrutenett } from './maned/Manedsrutenett';
import { usePlan, type Plantilstand } from './plan/usePlan';
import './App.css';

/** What the user is told when the plan could not be fetched (NFR-4). Own texts are [FORELØPIG]. */
function feilmelding({ code, message }: Extract<Plantilstand, { status: 'feil' }>): string {
  if (message === undefined) return 'Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.';
  // The server's message about a damaged plan file already says what to do.
  if (code === 'STORE_CORRUPT') return message;
  return `${message} Last siden på nytt for å hente planen igjen.`;
}

const HENTER_PLANEN = 'Henter planen …'; // [FORELØPIG]

/** Text for the status region in the year view: waiting for the plan, or a year with nothing in it. */
function statustekst(plan: Plantilstand, ar: number): string {
  if (plan.status === 'henter') return HENTER_PLANEN;
  if (plan.status === 'klar' && !plan.aktiviteter.some((a) => bererAr(a.startdato, a.sluttdato, ar))) {
    return `Ingen aktiviteter er lagt inn i ${ar}`;
  }
  return '';
}

export interface AppEgenskaper {
  /** Read to find today's date; the system clock unless a test injects another. */
  klokke?: () => Date;
}

/**
 * App shell: top bar, message strip, then main content (DESIGN.md › Layout &
 * Spacing). There is no router: App holds the choice between the year view (F1)
 * and the month view (F2), and owns the plan, the selected calendar year and the
 * month last visited, so they survive changes of view and nothing is fetched
 * again. Later stories add actions to the top bar, the review indicator under
 * it, and more views in main. DOM order gives the tab order calendar year picker
 * or month navigation → «Ny aktivitet» → main content (UX-DR39).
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
  /** The activity the message strip is about; it stays until «Lukk» or a new save. */
  const [lagret, setLagret] = useState<Aktivitet | null>(null);
  /** A saved activity whose message waits for the background to be active again (D2). */
  const [ventendeMelding, setVentendeMelding] = useState<Aktivitet | null>(null);
  const [analyseApen, setAnalyseApen] = useState(false);
  /** The review of the suggestions from an analysis (AD-2); null when there is none. The plan is never changed by it. */
  const [gjennomgang, setGjennomgang] = useState<GjennomgangTilstand | null>(null);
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

  // D2: the form closes and the background stops being inert in one commit. Text
  // put into the live region in that same frame meets a region that is new to the
  // accessibility tree, and Narrator did not read it. The message therefore comes
  // two animation frames later, when the region is back in the tree.
  useEffect(() => {
    if (ventendeMelding === null || skjemaApent) return;
    let ramme = requestAnimationFrame(() => {
      ramme = requestAnimationFrame(() => {
        setLagret(ventendeMelding);
        setVentendeMelding(null);
      });
    });
    return () => cancelAnimationFrame(ramme);
  }, [ventendeMelding, skjemaApent]);

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-header__product">{PRODUKTNAVN}</span>
        {vistManed ? (
          <Manedsnavigasjon
            ar={vistManed.ar}
            maned={vistManed.maned}
            onByttManed={setVistManed}
            onTilArsvisning={() => tilArsvisning(vistManed)}
          />
        ) : (
          <Arvelger valgtAr={valgtAr} onByttAr={setValgtAr} />
        )}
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
        {/* Not while a review is active: it would replace it (the indicator and a reason come with 3.6). */}
        {gjennomgang === null && (
          <button
            type="button"
            className="button button--secondary"
            ref={lastOppRef}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.repeat) e.preventDefault();
            }}
            onClick={() => {
              // The modal returns focus to the element that has it now.
              lastOppRef.current?.focus();
              setAnalyseApen(true);
            }}
          >
            Last opp dokument
          </button>
        )}
        {(gjennomgang?.demoMode ?? demoModus) && <DemoMerke />}
      </header>
      {/* Always rendered, so its live region announces a new message. */}
      <LagretMelding
        aktivitet={lagret}
        vist={vistManed ?? { ar: valgtAr }}
        // The link disappears when used; the month view puts the focus on its title.
        onApneManed={setVistManed}
        onLukk={() => {
          fokuserNyAktivitet();
          setLagret(null);
        }}
      />
      <main className="app-main">
        {gjennomgang !== null ? (
          // F7. The state lives in App, above the views (AD-2). Leaving F7 and the navigation come with 3.6.
          <Gjennomgang {...gjennomgang} />
        ) : vistManed ? (
          // F2. Like the wheel, the grid is never shown without a fetched plan: it would look empty.
          plan.status === 'klar' ? (
            <Manedsrutenett ar={vistManed.ar} maned={vistManed.maned} aktiviteter={plan.aktiviteter} />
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
              <Arshjul
                ar={valgtAr}
                perManed={aktiviteterPerManed(plan.aktiviteter, valgtAr)}
                tabulatormaned={tabulatormaned}
                onTabulatormaned={setTabulatormaned}
                onApneManed={(maned) => setVistManed({ ar: valgtAr, maned })}
                valgtManed={sistBesokt?.ar === valgtAr ? sistBesokt.maned : undefined}
                taFokus={fokusTilHjulet}
              />
            )}
          </div>
        )}
      </main>
      {analyseApen && (
        <AnalyseModal
          onForslag={(resultat) => {
            setGjennomgang(resultat);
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
            setVentendeMelding(aktivitet);
          }}
          onLukk={() => setSkjemaApent(false)}
        />
      )}
    </div>
  );
}
