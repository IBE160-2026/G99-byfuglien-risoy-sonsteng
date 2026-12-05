import { useEffect, useState } from 'react';
import { bererAr, idag } from '../../shared/dato';
import { PRODUKTNAVN } from '../../shared/produkt';
import { aktiviteterPerManed } from './arshjul/aktiviteterPerManed';
import { Arshjul } from './arshjul/Arshjul';
import { Arvelger } from './arshjul/Arvelger';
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
 * App shell: top bar, then main content (DESIGN.md › Layout & Spacing). App owns
 * the plan and the selected calendar year, so they survive changes of view.
 * Later stories add actions to the top bar, the review indicator / message strip
 * between the two, and the views F2–F8 in main. DOM order gives the tab order
 * top bar → main content (UX-DR39).
 */
export function App({ klokke }: AppEgenskaper) {
  // Shown only when the server reports demoMode: true (AD-10).
  const demoModus = useDemoModus();
  // Set once at startup; after that only the picker changes it.
  const [valgtAr, setValgtAr] = useState(() => Number(idag(klokke).slice(0, 4)));
  const [tabulatormaned, setTabulatormaned] = useState(1);
  const { plan } = usePlan();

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
        {demoModus && <DemoMerke />}
      </header>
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
            <Arshjul
              ar={valgtAr}
              perManed={aktiviteterPerManed(plan.aktiviteter, valgtAr)}
              tabulatormaned={tabulatormaned}
              onTabulatormaned={setTabulatormaned}
            />
          )}
        </div>
      </main>
    </div>
  );
}
