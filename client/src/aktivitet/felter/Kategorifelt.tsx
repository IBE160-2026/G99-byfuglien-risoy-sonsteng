import type { KeyboardEvent, Ref } from 'react';
import { KATEGORIER } from '../../../../shared/kategorier';
import type { Feltegenskaper } from './Feltegenskaper';
import { Feltramme } from './Feltramme';

/**
 * A select has no read-only state, so while locked it must not open or react to
 * keys that choose. Moving on, Esc and the browser's shortcuts still work.
 */
function stoppValg(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.key === 'Tab' || e.key === 'Escape' || /^F\d+$/.test(e.key)) return;
  e.preventDefault();
}

/** Native drop-down with the fixed categories from shared/; no free text. */
export function Kategorifelt({ etikett, verdi, onEndre, feil, sperretArsakId, varselId, onForlat, kontroll, ref }: Feltegenskaper & { ref?: Ref<HTMLSelectElement> }) {
  const sperret = sperretArsakId !== undefined;
  return (
    <Feltramme etikett={etikett} feil={feil} varselId={varselId} sperretArsakId={sperretArsakId} onForlat={onForlat} kontroll={kontroll}>
      {(attributter) => (
        <select
          {...attributter}
          className="felt-gruppe__kontroll"
          ref={ref}
          value={verdi}
          aria-disabled={sperret || undefined}
          onKeyDown={sperret ? stoppValg : undefined}
          onMouseDown={
            sperret
              ? (e) => {
                  e.preventDefault();
                  e.currentTarget.focus();
                }
              : undefined
          }
          onChange={(e) => {
            if (!sperret) onEndre(e.target.value);
          }}
        >
          <option value="">Velg kategori</option>
          {KATEGORIER.map(({ kode, navn }) => (
            <option key={kode} value={kode}>
              {`${kode} – ${navn}`}
            </option>
          ))}
        </select>
      )}
    </Feltramme>
  );
}
