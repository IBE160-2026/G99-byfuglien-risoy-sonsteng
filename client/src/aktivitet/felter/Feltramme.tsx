import { useId, type ReactNode } from 'react';
import type { Feltfeil } from '../../../../shared/valider';
import { Feltmelding } from './Feltmelding';
import './felter.css';

/** The attributes the control inside a field needs. */
export interface Kontrollattributter {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

interface FeltrammeProps {
  /** The visible label, including «(obligatorisk)» or «(valgfritt)». */
  etikett: string;
  feil?: Feltfeil;
  /** The id of the visible reason while the field is locked. */
  sperretArsakId?: string;
  children: (attributter: Kontrollattributter) => ReactNode;
  /** Content below the field and its message, such as the date picker. */
  under?: ReactNode;
}

/** Label above, control, and the field message right under the control. */
export function Feltramme({ etikett, feil, sperretArsakId, children, under }: FeltrammeProps) {
  const id = useId();
  const meldingId = `${id}-melding`;
  const beskrivelser = [feil && meldingId, sperretArsakId].filter(Boolean).join(' ');
  return (
    <div className="felt-gruppe">
      <label className="felt-gruppe__etikett" htmlFor={id}>
        {etikett}
      </label>
      <div className={feil ? 'felt-gruppe__ramme felt-gruppe__ramme--feil' : 'felt-gruppe__ramme'}>
        {children({ id, ...(feil && { 'aria-invalid': true }), ...(beskrivelser && { 'aria-describedby': beskrivelser }) })}
        {feil && <Feltmelding id={meldingId} feil={feil} />}
      </div>
      {under}
    </div>
  );
}
