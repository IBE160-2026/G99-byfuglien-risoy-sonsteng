import type { Ref } from 'react';
import type { Feltegenskaper } from './Feltegenskaper';
import { Feltramme } from './Feltramme';

export function Tekstfelt({ etikett, verdi, onEndre, feil, sperretArsakId, varselId, onForlat, kontroll, ref }: Feltegenskaper & { ref?: Ref<HTMLInputElement> }) {
  return (
    <Feltramme etikett={etikett} feil={feil} varselId={varselId} sperretArsakId={sperretArsakId} onForlat={onForlat} kontroll={kontroll}>
      {(attributter) => (
        <input
          {...attributter}
          className="felt-gruppe__kontroll"
          type="text"
          autoComplete="off"
          ref={ref}
          value={verdi}
          readOnly={sperretArsakId !== undefined}
          onChange={(e) => {
            if (sperretArsakId === undefined) onEndre(e.target.value);
          }}
        />
      )}
    </Feltramme>
  );
}
