/**
 * F7 «Gjennomgang» (Story 3.4): the suggestion overview, the active suggestion and
 * the source excerpts, read only. The state lives in App (AD-2); this component
 * only shows it and asks App to change it. The counter and «Vis alle forslag»
 * stand in the top bar (App.tsx). All text from the document and the model is
 * plain text (AD-13).
 */
import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { AktivtForslag } from './AktivtForslag';
import { Forslagsoversikt } from './Forslagsoversikt';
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
  onEndre: (endring: Gjennomgangsendring) => void;
}

export function Gjennomgang({ tilstand, onEndre }: GjennomgangEgenskaper) {
  const { forslag, filnavn, aktivId, oversiktSkjult, behandling, fokusmal } = tilstand;
  const kildeId = useId();
  const overskriftRef = useRef<HTMLHeadingElement>(null);
  const onFokusert = useCallback(() => onEndre(fokusHandtert), [onEndre]);

  // A layout effect: F6 returns focus to its opener as it is removed, and this runs after that.
  useLayoutEffect(() => {
    if (fokusmal !== 'overskrift') return;
    overskriftRef.current?.focus();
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
      {/* [FORELØPIG] */}
      <h1 className="page-title gjennomgang__overskrift" ref={overskriftRef} tabIndex={-1}>
        {`Gjennomgang – ${filnavn}`}
      </h1>
      <div className={`gjennomgang__soner gjennomgang__soner--${oversiktSkjult ? 'to' : 'tre'}`}>
        {!oversiktSkjult && (
          <Forslagsoversikt
            forslag={forslag}
            aktivId={aktivId}
            behandling={behandling}
            fokusmal={fokusmal}
            onAktiver={(id) => onEndre(aktiver(id))}
            onSkjul={() => onEndre(skjulOversikt)}
            onFokusert={onFokusert}
          />
        )}
        <AktivtForslag forslag={aktivt} nummer={indeks + 1} antall={forslag.length} />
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
    </div>
  );
}
