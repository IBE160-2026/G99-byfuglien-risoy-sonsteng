import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { formaterDato } from '../../../../shared/dato';
import { Datovelger } from './Datovelger';
import type { Feltegenskaper } from './Feltegenskaper';
import { Feltramme } from './Feltramme';

interface DatofeltProps extends Feltegenskaper {
  /** Used in the names of the date picker, for example «startdato». */
  feltnavn: string;
  /** Today as ÅÅÅÅ-MM-DD; the picker opens on this month. */
  idag: string;
}

/**
 * A date typed as dd.mm.åååå or chosen in the date picker. The value is the
 * text as typed; valider() with the display format interprets it.
 */
export function Datofelt({ etikett, feltnavn, idag, verdi, onEndre, feil, sperretArsakId }: DatofeltProps) {
  const [apen, setApen] = useState(false);
  const omradeRef = useRef<HTMLDivElement>(null);
  const knappRef = useRef<HTMLButtonElement>(null);
  const sperret = sperretArsakId !== undefined;

  // An open picker closes when the field is locked.
  useLayoutEffect(() => {
    if (!sperret) return;
    if (omradeRef.current?.querySelector('.datovelger')?.contains(document.activeElement)) knappRef.current?.focus();
    setApen(false);
  }, [sperret]);

  useEffect(() => {
    if (!apen) return;
    function vedMus(e: MouseEvent) {
      if (e.target instanceof Node && !omradeRef.current?.contains(e.target)) setApen(false);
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
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setApen(false);
      }}
    >
      <Feltramme
        etikett={etikett}
        feil={feil}
        sperretArsakId={sperretArsakId}
        under={
          apen && (
            <Datovelger
              navn={`Datovelger for ${feltnavn}`}
              idag={idag}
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
              onClick={() => {
                if (!sperret) setApen(!apen);
              }}
            >
              <span aria-hidden="true">▦</span>
            </button>
          </div>
        )}
      </Feltramme>
    </div>
  );
}
