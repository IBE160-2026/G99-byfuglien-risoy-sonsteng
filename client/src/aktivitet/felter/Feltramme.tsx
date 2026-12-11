import { useId, type FocusEvent, type MouseEvent, type ReactNode } from 'react';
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
  /** See Feltegenskaper. */
  varselId?: string;
  /** See Feltegenskaper. */
  onForlat?: (neste: Element | null) => void;
  /** A counter below the control; it describes the field and is not announced by itself. */
  teller?: string;
  children: (attributter: Kontrollattributter) => ReactNode;
  /** Content below the field and its message, such as the date picker. */
  under?: ReactNode;
  /** See Feltegenskaper. A field that must be fixed shows only that. */
  kontroll?: string;
}

/** Label above, control, and the field message right under the control. */
export function Feltramme({ etikett, feil, sperretArsakId, varselId, onForlat, teller, children, under, kontroll }: FeltrammeProps) {
  const id = useId();
  const meldingId = `${id}-melding`;
  const tellerId = `${id}-teller`;
  const kontrollId = `${id}-kontroll`;
  const visKontroll = kontroll !== undefined && !feil;
  const beskrivelser = [varselId, teller !== undefined && tellerId, feil && meldingId, visKontroll && kontrollId, sperretArsakId]
    .filter(Boolean)
    .join(' ');
  const ramme = feil ? ' felt-gruppe__ramme--feil' : visKontroll ? ' felt-gruppe__ramme--usikker' : '';

  function vedFokusUt(e: FocusEvent<HTMLDivElement>) {
    const neste = e.relatedTarget;
    if (neste && e.currentTarget.contains(neste)) return;
    // When only the window loses focus, the element stays the active one.
    if (!neste && document.activeElement === e.target) return;
    onForlat?.(neste);
  }

  /** A press on the label, counter, message or frame must not take focus out of the field. */
  function vedMus(e: MouseEvent<HTMLDivElement>) {
    const kontroll = (e.target as Element).closest('input, select, textarea, button, a[href], [tabindex]');
    // The dialog around the field can take focus too, and does not count.
    if (!kontroll || !e.currentTarget.contains(kontroll)) e.preventDefault();
  }

  return (
    <div className="felt-gruppe" onBlur={vedFokusUt} onMouseDown={vedMus}>
      <label className="felt-gruppe__etikett" htmlFor={id}>
        {etikett}
      </label>
      <div className={`felt-gruppe__ramme${ramme}`}>
        {children({ id, ...(feil && { 'aria-invalid': true }), ...(beskrivelser && { 'aria-describedby': beskrivelser }) })}
        {teller !== undefined && (
          <p className="felt-gruppe__teller metadata tabular-nums" id={tellerId}>
            {teller}
          </p>
        )}
        {feil && <Feltmelding id={meldingId} feil={feil} />}
        {visKontroll && (
          <p className="felt-gruppe__kontrollmelding" id={kontrollId}>
            {`? Kontroller: ${kontroll}`}
          </p>
        )}
      </div>
      {under}
    </div>
  );
}
