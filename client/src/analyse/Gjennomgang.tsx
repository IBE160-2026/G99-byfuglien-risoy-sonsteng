/**
 * F7 «Gjennomgang» (Story 3.4 and 3.5): the suggestion overview, the active
 * suggestion as a form with «Godkjenn» and «Avvis», and the source excerpts. The
 * state lives in App (AD-2); this component only shows it and asks App to change
 * it. The counter and «Vis alle forslag» stand in the top bar (App.tsx). All
 * text from the document and the model is plain text (AD-13).
 */
import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { Statusomrade } from '../felles/Statusomrade';
import { useEtterMuseslipp } from '../felles/useEtterMuseslipp';
import { AktivtForslag } from './AktivtForslag';
import { ForkastGjennomgang } from './ForkastGjennomgang';
import { Forslagsoversikt } from './Forslagsoversikt';
import { Gjennomgangsteller } from './Gjennomgangsteller';
import { forslagstilstand, nesteAndreUbehandlede } from './gjennomgangsberegning';
import {
  aktiver,
  fokusHandtert,
  skjulOversikt,
  type GjennomgangTilstand,
  type Gjennomgangsendring,
} from './gjennomgangstilstand';
import { Kildeutdragskort } from './Kildeutdragskort';
import './Gjennomgang.css';

export interface GjennomgangEgenskaper {
  tilstand: GjennomgangTilstand;
  /** Today as ÅÅÅÅ-MM-DD, for the date pickers. */
  idag: string;
  onEndre: (endring: Gjennomgangsendring) => void;
  /** Ends the review without saving anything (Story 3.8). */
  onForkast: () => void;
}

export function Gjennomgang({ tilstand, idag, onEndre, onForkast }: GjennomgangEgenskaper) {
  const { forslag, filnavn, aktivId, oversiktSkjult, behandling, fokusmal, kunngjoring } = tilstand;
  const kildeId = useId();
  const overskriftRef = useRef<HTMLHeadingElement>(null);
  const aktivtOverskriftRef = useRef<HTMLHeadingElement>(null);
  const etterMuseslipp = useEtterMuseslipp();
  const onFokusert = useCallback(() => onEndre(fokusHandtert), [onEndre]);

  // A layout effect: F6 returns focus to its opener as it is removed, and this runs after that.
  useLayoutEffect(() => {
    if (fokusmal === 'overskrift') overskriftRef.current?.focus();
    else if (fokusmal === 'aktivt-forslag') aktivtOverskriftRef.current?.focus();
    else return;
    onFokusert();
  }, [fokusmal, onFokusert]);

  const indeks = Math.max(
    0,
    forslag.findIndex((f) => f.id === aktivId),
  );
  const aktivt = forslag[indeks]!;
  const utdrag = aktivt.kildeutdrag;

  return (
    <div className="gjennomgang">
      {/* P08: «Gjennomgang» and the file name are told apart (the name is secondary, with a document icon), on one
          line when there is room. The dash is for screen readers, so the heading still reads «Gjennomgang – name». */}
      <h1 className="gjennomgang__overskrift" ref={overskriftRef} tabIndex={-1}>
        <span className="gjennomgang__tittel page-title">Gjennomgang</span>{' '}
        <span className="visuelt-skjult">–</span>{' '}
        <span className="gjennomgang__dokument">
          <svg className="gjennomgang__dokumentikon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path d="M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {filnavn}
        </span>
      </h1>
      <Gjennomgangsteller behandling={behandling} />
      {/* The one message after «Godkjenn» or «Avvis» (Story 3.11, UX-09): visible and a live region at once, with
          «Alle forslag er behandlet.» in the same text. A new region per choice, so the same text is read again. */}
      <Statusomrade key={kunngjoring?.nr ?? 0} className="gjennomgang__kunngjoring" tekst={kunngjoring?.tekst ?? ''} />
      <div className={`gjennomgang__soner gjennomgang__soner--${oversiktSkjult ? 'to' : 'tre'}`}>
        {!oversiktSkjult && (
          <Forslagsoversikt
            tilstand={tilstand}
            onAktiver={(id) => onEndre(aktiver(id))}
            onSkjul={() => onEndre(skjulOversikt)}
            onFokusert={onFokusert}
          />
        )}
        <AktivtForslag
          // A new form per suggestion, so an open date picker does not follow to the next one.
          key={aktivt.id}
          tilstand={forslagstilstand(tilstand, aktivt.id)}
          behandling={behandling[aktivt.id] ?? 'ubehandlet'}
          nummer={indeks + 1}
          antall={forslag.length}
          idag={idag}
          onEndre={onEndre}
          harNeste={nesteAndreUbehandlede(tilstand, aktivt.id) !== undefined}
          overskriftRef={aktivtOverskriftRef}
          etterMuseslipp={etterMuseslipp}
        />
        <section className="gjennomgang__sone kildeutdrag" aria-labelledby={kildeId}>
          <div className="gjennomgang__sonehode">
            <h2 className="section-title" id={kildeId}>
              {utdrag.length === 0 ? 'Kildeutdrag' : `Kildeutdrag (${utdrag.length})`}
            </h2>
          </div>
          {utdrag.length === 0 ? (
            // [FORELØPIG]
            <p className="kildeutdrag__mangler">Mangler</p>
          ) : (
            <div className="kildeutdrag__liste">
              {utdrag.map((u, i) => (
                <Kildeutdragskort key={i} utdrag={u} nummer={i + 1} />
              ))}
            </div>
          )}
        </section>
      </div>
      <ForkastGjennomgang onForkast={onForkast} />
    </div>
  );
}
