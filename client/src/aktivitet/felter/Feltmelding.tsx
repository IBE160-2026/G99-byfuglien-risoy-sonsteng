import type { Feltfeil } from '../../../../shared/valider';

const STATUSORD: Record<Feltfeil['status'], string> = { manglende: 'Mangler', ugyldig: 'Ugyldig' };

/** «! Må rettes: …» for a field that must be fixed; status and reason come from valider(). */
export function Feltmelding({ id, feil }: { id: string; feil: Feltfeil }) {
  return (
    <p className="felt-gruppe__melding" id={id}>
      {`! Må rettes: ${STATUSORD[feil.status]} – ${feil.arsak}`}
    </p>
  );
}
