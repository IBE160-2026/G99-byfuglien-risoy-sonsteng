import { useId, type Ref } from 'react';
import type { Feltnavn } from '../../../shared/valider';
import { oppsummeringstittel } from './feltvisning';
import './Feiloppsummering.css';

interface FeiloppsummeringProps {
  /** The fields that must be fixed, in the order they are listed. */
  feil: readonly { navn: Feltnavn; etikett: string }[];
  /** A link is chosen; the owner moves focus to the field. */
  onVelg: (navn: Feltnavn) => void;
  ref?: Ref<HTMLDivElement>;
  /** The heading; without it «! N felt må rettes før lagring:» as in F4. */
  tittel?: string;
}

/**
 * «! N felt må rettes før lagring:» with a link to each field (UX-DR9; reused by
 * Story 2.5 and 3.5). It is not announced by itself: the owner moves focus to
 * the first field, which has its own message.
 */
export function Feiloppsummering({ feil, onVelg, ref, tittel }: FeiloppsummeringProps) {
  const tittelId = useId();
  return (
    <div className="feiloppsummering" role="group" aria-labelledby={tittelId} ref={ref}>
      <p className="feiloppsummering__tittel" id={tittelId}>
        {tittel ?? oppsummeringstittel(feil.length)}
      </p>
      <ul className="feiloppsummering__liste">
        {feil.map(({ navn, etikett }) => (
          <li key={navn}>
            <a
              className="feiloppsummering__lenke text-link"
              href={`#${navn}`}
              onClick={(e) => {
                e.preventDefault();
                onVelg(navn);
              }}
            >
              {etikett}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
