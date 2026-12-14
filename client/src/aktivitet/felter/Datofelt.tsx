import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { formaterDato, tolkVisningsdato, type Maned } from '../../../../shared/dato';
import { useEtterMuseslipp } from '../../felles/useEtterMuseslipp';
import { Datovelger } from './Datovelger';
import type { Feltegenskaper } from './Feltegenskaper';
import { Feltramme } from './Feltramme';

interface DatofeltProps extends Feltegenskaper {
  /** Used in the names of the date picker, for example «startdato». */
  feltnavn: string;
  /** Today as ÅÅÅÅ-MM-DD; the picker opens on this month unless the field holds a date or a start month is given. */
  idag: string;
  /** The text input. */
  ref?: Ref<HTMLInputElement>;
  /** The month the picker opens on instead, when the field holds no valid date. */
  startmaned?: Maned;
}

/**
 * A date typed as dd.mm.åååå or chosen in the date picker. The value is the
 * text as typed; valider() with the display format interprets it.
 */
export function Datofelt({
  etikett,
  feltnavn,
  idag,
  startmaned,
  verdi,
  onEndre,
  feil,
  sperretArsakId,
  varselId,
  onForlat,
  kontroll,
  ref,
}: DatofeltProps) {
  const [apen, setApen] = useState(false);
  const omradeRef = useRef<HTMLDivElement>(null);
  const knappRef = useRef<HTMLButtonElement>(null);
  const sperret = sperretArsakId !== undefined;
  /** The picker is in the document flow: closing it during a press would move what is pressed. */
  const etterMuseslipp = useEtterMuseslipp();

  /** Closes the picker. Focus inside it goes to the picker button instead of being lost. */
  function lukk() {
    if (omradeRef.current?.querySelector('.datovelger')?.contains(document.activeElement)) knappRef.current?.focus();
    setApen(false);
  }

  // An open picker closes when the field is locked.
  useLayoutEffect(() => {
    if (sperret) lukk();
  }, [sperret]);

  useEffect(() => {
    if (!apen) return;
    function vedMus(e: MouseEvent) {
      if (e.target instanceof Node && !omradeRef.current?.contains(e.target)) etterMuseslipp(lukk);
    }
    document.addEventListener('mousedown', vedMus);
    return () => document.removeEventListener('mousedown', vedMus);
  }, [apen]);

  function lukkTilKnappen() {
    setApen(false);
    knappRef.current?.focus();
  }

  function vedTast(e: KeyboardEvent) {
    if (!apen || e.key !== 'Escape') return;
    // Esc closes only the picker, not the modal around it.
    e.preventDefault();
    e.stopPropagation();
    lukkTilKnappen();
  }

  return (
    <div
      ref={omradeRef}
      onKeyDown={vedTast}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) etterMuseslipp(() => setApen(false));
      }}
    >
      <Feltramme
        etikett={etikett}
        feil={feil}
        sperretArsakId={sperretArsakId}
        varselId={varselId}
        onForlat={onForlat}
        kontroll={kontroll}
        under={
          apen && (
            <Datovelger
              navn={`Datovelger for ${feltnavn}`}
              idag={idag}
              startdato={tolkVisningsdato(verdi)}
              startmaned={startmaned}
              onVelg={(dato) => {
                onEndre(formaterDato(dato));
                lukkTilKnappen();
              }}
            />
          )
        }
      >
        {(attributter) => (
          <div className="felt-gruppe__datorad">
            <input
              {...attributter}
              ref={ref}
              className="felt-gruppe__kontroll tabular-nums"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="dd.mm.åååå"
              value={verdi}
              readOnly={sperret}
              onChange={(e) => {
                if (!sperret) onEndre(e.target.value);
              }}
            />
            <button
              type="button"
              className="felt-gruppe__velgerknapp"
              ref={knappRef}
              aria-label={`Åpne datovelger for ${feltnavn}`}
              aria-expanded={apen}
              aria-disabled={sperret || undefined}
              aria-describedby={sperretArsakId}
              onKeyDown={(e) => {
                // A held Enter must not click the button again, for example right after a day was chosen.
                if (e.key === 'Enter' && e.repeat) e.preventDefault();
              }}
              onClick={() => {
                if (!sperret) setApen(!apen);
              }}
            >
              <svg className="felt-gruppe__ikon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                <rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}
      </Feltramme>
    </div>
  );
}
