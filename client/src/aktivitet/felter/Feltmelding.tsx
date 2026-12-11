import type { Feltfeil } from '../../../../shared/valider';

const STATUSORD: Record<Feltfeil['status'], string> = { manglende: 'Mangler', ugyldig: 'Ugyldig' };

/**
 * «! Må rettes: …» for a field that must be fixed; status and reason come from valider().
 * Without a reason (F7, when valider() does not give the suggestion's status) only the status word is shown.
 */
export function Feltmelding({ id, feil }: { id: string; feil: Feltfeil }) {
  const tekst = feil.arsak === '' ? `! Må rettes: ${STATUSORD[feil.status]}` : `! Må rettes: ${STATUSORD[feil.status]} – ${feil.arsak}`;
  return (
    <p className="felt-gruppe__melding" id={id}>
      {tekst}
    </p>
  );
}
