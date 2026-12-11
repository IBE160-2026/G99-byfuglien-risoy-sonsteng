import type { Feltfeil } from '../../../../shared/valider';

/** «! » and the message of a field that must be fixed; the whole text comes from valider() (Story 3.11, UX-02). */
export function Feltmelding({ id, feil }: { id: string; feil: Feltfeil }) {
  const tekst = `! ${feil.arsak}`;
  return (
    <p className="felt-gruppe__melding" id={id}>
      {tekst}
    </p>
  );
}
