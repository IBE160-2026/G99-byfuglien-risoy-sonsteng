import { useEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../shared/api';
import { bererAr, idag } from '../../shared/dato';
import { PRODUKTNAVN } from '../../shared/produkt';
import { LagretMelding } from './aktivitet/LagretMelding';
import { NyAktivitetModal } from './aktivitet/NyAktivitetModal';
import { aktiviteterPerManed } from './arshjul/aktiviteterPerManed';
import { Arshjul } from './arshjul/Arshjul';
import { Arvelger } from './arshjul/Arvelger';
import { Tegnforklaring } from './arshjul/Tegnforklaring';
import { DemoMerke, useDemoModus } from './DemoMerke';
import { usePlan, type Plantilstand } from './plan/usePlan';
import './App.css';

/** What the user is told when the plan could not be fetched (NFR-4). Own texts are [FORELØPIG]. */
function feilmelding({ code, message }: Extract<Plantilstand, { status: 'feil' }>): string {
  if (message === undefined) return 'Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.';
  // The server's message about a damaged plan file already says what to do.
  if (code === 'STORE_CORRUPT') return message;
  return `${message} Last siden på nytt for å hente planen igjen.`;
}

/** Text for the status region: waiting for the plan, or a year with nothing in it. */
function statustekst(plan: Plantilstand, ar: number): string {
  if (plan.status === 'henter') return 'Henter planen …'; // [FORELØPIG]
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
 * Spacing). App owns the plan and the selected calendar year, so they survive
 * changes of view. Later stories add actions to the top bar, the review
 * indicator under it, and the views F2–F8 in main. DOM order gives the tab order
 * calendar year picker → «Ny aktivitet» → main content (UX-DR39).
 */
export function App({ klokke }: AppEgenskaper) {
  // Shown only when the server reports demoMode: true (AD-10).
  const demoModus = useDemoModus();
  // Set once at startup; after that only the picker changes it.
  const [valgtAr, setValgtAr] = useState(() => Number(idag(klokke).slice(0, 4)));
  const [tabulatormaned, setTabulatormaned] = useState(1);
  const { plan, settAktiviteter, startHenting } = usePlan();
  const [skjemaApent, setSkjemaApent] = useState(false);
  /** The activity the message strip is about; it stays until «Lukk» or a new save. */
  const [lagret, setLagret] = useState<Aktivitet | null>(null);
  /** A saved activity whose message waits for the background to be active again (D2). */
  const [ventendeMelding, setVentendeMelding] = useState<Aktivitet | null>(null);
  const nyAktivitetRef = useRef<HTMLButtonElement>(null);
  /** For controls in the strip that disappear when used. */
  const fokuserNyAktivitet = () => nyAktivitetRef.current?.focus();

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

  // A status region must exist before its text, or a screen reader may not read it.
  const [montert, setMontert] = useState(false);
  useEffect(() => {
    setMontert(true);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-header__product">{PRODUKTNAVN}</span>
        <Arvelger valgtAr={valgtAr} onByttAr={setValgtAr} />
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
        {demoModus && <DemoMerke />}
      </header>
      {/* Always rendered, so its live region announces a new message. */}
      <LagretMelding
        aktivitet={lagret}
        valgtAr={valgtAr}
        onByttAr={(ar) => {
          fokuserNyAktivitet();
          setValgtAr(ar);
        }}
        onLukk={() => {
          fokuserNyAktivitet();
          setLagret(null);
        }}
      />
      <main className="app-main">
        {/* F1: heading, explanation and messages stand beside the wheel, which needs the height. */}
        <div className="arsvisning">
          <div className="arsvisning__tekst">
            {/* [FORELØPIG] */}
            <h1 className="page-title">Årshjulet</h1>
            <p className="arsvisning__status" role="status">
              {montert ? statustekst(plan, valgtAr) : ''}
            </p>
            {plan.status === 'feil' && (
              <p role="alert">
                {feilmelding(plan)}
              </p>
            )}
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
              />
            </div>
          )}
          {/* Always shown (UX-DR14). App.css places it beside the wheel, or under the text. */}
          <div className="arsvisning__tegnforklaring">
            <Tegnforklaring />
          </div>
        </div>
      </main>
      {skjemaApent && (
        <NyAktivitetModal
          idag={idag(klokke)}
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
