/**
 * F7, the suggestion overview (Story 3.4, UX-DR32): number and short title, and on
 * line 2 the review status and each problem badge on its own. One tab stop with a
 * roving tabindex; arrow up/down move the focus without wrapping around, and
 * Enter, Space or a click (native buttons) make the suggestion active. No sorting
 * or filtering. Titles come from a document and a model: plain text only (AD-13).
 */
import { Fragment, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { TITTEL_MANGLER } from '../felles/feltverdi';
import { Behandlingsikon } from './Behandlingsikon';
import { forslagstilstand, problemmerker, visningsverdier, type Problemmerke } from './gjennomgangsberegning';
import type { Behandling, GjennomgangTilstand } from './gjennomgangstilstand';

/* [FORELØPIG] */
const BEHANDLINGSORD: Record<Behandling, string> = { ubehandlet: 'Ubehandlet', godkjent: 'Godkjent', avvist: 'Avvist' };

export interface ForslagsoversiktEgenskaper {
  /** The badges and titles follow the current values (Story 3.5). */
  tilstand: GjennomgangTilstand;
  onAktiver: (id: number) => void;
  onSkjul: () => void;
  /** Called when the focus target 'liste' has been focused. */
  onFokusert: () => void;
}

/** The badges of a row (UX-05, P04). The field statuses behind them are not changed. */
function visteMerker(valg: Behandling, merker: Problemmerke[]): Problemmerke[] {
  if (valg === 'avvist') return [];
  if (valg === 'godkjent') return merker.filter((m) => m.type !== 'usikker');
  return merker;
}

export function Forslagsoversikt({ tilstand, onAktiver, onSkjul, onFokusert }: ForslagsoversiktEgenskaper) {
  const { forslag, aktivId, behandling, fokusmal } = tilstand;
  const overskriftId = useId();
  const knapper = useRef(new Map<number, HTMLButtonElement>());
  /** The one button in the tab order; it follows the active suggestion and the arrow keys. */
  const [tabulatorId, setTabulatorId] = useState(aktivId);
  const [forrigeAktivId, setForrigeAktivId] = useState(aktivId);
  if (aktivId !== forrigeAktivId) {
    setForrigeAktivId(aktivId);
    setTabulatorId(aktivId);
  }

  // «Vis alle forslag» gives the focus to the active suggestion's button.
  useLayoutEffect(() => {
    if (fokusmal !== 'liste') return;
    knapper.current.get(aktivId)?.focus();
    onFokusert();
  }, [fokusmal, aktivId, onFokusert]);

  function vedTast(e: KeyboardEvent<HTMLButtonElement>, indeks: number) {
    const steg = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (steg === 0) return;
    e.preventDefault();
    // No wrapping around: on the first or last suggestion nothing happens.
    const neste = forslag[indeks + steg];
    if (neste === undefined) return;
    setTabulatorId(neste.id);
    knapper.current.get(neste.id)?.focus();
  }

  return (
    <section className="gjennomgang__sone forslagsoversikt" aria-labelledby={overskriftId}>
      <div className="gjennomgang__sonehode">
        {/* [FORELØPIG] */}
        <h2 className="section-title" id={overskriftId}>{`Forslag (${forslag.length})`}</h2>
        <button type="button" className="button button--secondary" aria-expanded="true" onClick={onSkjul}>
          Skjul
        </button>
      </div>
      <ol className="forslagsoversikt__liste" aria-labelledby={overskriftId}>
        {forslag.map((f, indeks) => {
          const aktiv = f.id === aktivId;
          const valg = behandling[f.id] ?? 'ubehandlet';
          const status = BEHANDLINGSORD[valg];
          const ft = forslagstilstand(tilstand, f.id);
          const tittel = visningsverdier(ft).tittel;
          return (
            <li key={f.id}>
              <button
                type="button"
                className={aktiv ? 'forslagsoversikt__forslag forslagsoversikt__forslag--aktiv' : 'forslagsoversikt__forslag'}
                ref={(knapp) => {
                  if (knapp) knapper.current.set(f.id, knapp);
                  else knapper.current.delete(f.id);
                }}
                tabIndex={f.id === tabulatorId ? 0 : -1}
                {...(aktiv && { 'aria-current': 'true' as const })}
                onKeyDown={(e) => vedTast(e, indeks)}
                onClick={() => {
                  setTabulatorId(f.id);
                  onAktiver(f.id);
                }}
              >
                <span className="forslagsoversikt__navn">{`${indeks + 1}. ${tittel.trim() === '' ? TITTEL_MANGLER : tittel}`}</span>{' '}
                <span className="forslagsoversikt__linje2">
                  {/* «Aktiv» in words, so the marking is never colour alone (UX-DR32). */}
                  <span className={`forslagsoversikt__behandling behandlingsstatus behandlingsstatus--${valg}`}>
                    <Behandlingsikon type={valg} />
                    {aktiv ? `Aktiv · ${status}` : status}
                  </span>
                  {/* A rejected suggestion shows no badges here (UX-05); an approved one no «? Usikker» (P04): the user has taken a position on the model's uncertainty. The detail view still shows the field statuses (FR-21). */}
                  {visteMerker(valg, problemmerker(ft)).map((m) => (
                    <Fragment key={m.tekst}>
                      {' '}
                      <span className={`forslagsoversikt__merke forslagsoversikt__merke--${m.type}`}>{m.tekst}</span>
                    </Fragment>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
