import type { Feltegenskaper } from './Feltegenskaper';
import { Feltramme } from './Feltramme';

/** No maxlength: the text is never shortened (AD-12). */
export function Merknadsfelt({ etikett, verdi, onEndre, feil, sperretArsakId }: Feltegenskaper) {
  return (
    <Feltramme etikett={etikett} feil={feil} sperretArsakId={sperretArsakId}>
      {(attributter) => (
        <textarea
          {...attributter}
          className="felt-gruppe__kontroll felt-gruppe__kontroll--flerlinje"
          rows={4}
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
