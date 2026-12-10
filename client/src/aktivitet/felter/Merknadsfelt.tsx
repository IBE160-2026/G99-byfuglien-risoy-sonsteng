import type { Ref } from 'react';
import { tellertekst } from '../feltvisning';
import type { Feltegenskaper } from './Feltegenskaper';
import { Feltramme } from './Feltramme';

/** With a counter. No maxlength: the text is never shortened (AD-12). */
export function Merknadsfelt({ etikett, verdi, onEndre, feil, sperretArsakId, varselId, onForlat, kontroll, ref }: Feltegenskaper & { ref?: Ref<HTMLTextAreaElement> }) {
  return (
    <Feltramme etikett={etikett} feil={feil} varselId={varselId} sperretArsakId={sperretArsakId} onForlat={onForlat} teller={tellertekst(verdi)} kontroll={kontroll}>
      {(attributter) => (
        <textarea
          {...attributter}
          className="felt-gruppe__kontroll felt-gruppe__kontroll--flerlinje"
          rows={4}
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
