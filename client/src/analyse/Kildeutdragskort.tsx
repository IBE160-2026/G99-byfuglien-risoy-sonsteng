/**
 * One source excerpt in F7 (Story 3.4, FR-28): its own card, the verification
 * text and the excerpt as plain text in a panel box (AD-13). «Verifisert» only
 * means that the text is found in the document. Never «korrekt» or «bekreftet».
 */
import { useId } from 'react';
import type { Kildeutdrag } from '../../../shared/api';

const STATUSTEKST: Record<Kildeutdrag['status'], string> = {
  verifisert: 'Verifisert – Teksten finnes i dokumentet. Det betyr ikke at forslaget er riktig.',
  'ikke verifisert': 'Ikke verifisert – Teksten ble ikke funnet i dokumentet. Kontroller forslaget selv.',
};

export function Kildeutdragskort({ utdrag, nummer }: { utdrag: Kildeutdrag; nummer: number }) {
  const id = useId();
  const variant = utdrag.status === 'verifisert' ? 'verifisert' : 'ikke-verifisert';
  return (
    <article className={`kildeutdragskort kildeutdragskort--${variant}`} aria-labelledby={id}>
      <h3 className="kildeutdragskort__overskrift" id={id}>{`Utdrag ${nummer}`}</h3>
      <p className="kildeutdragskort__status">{STATUSTEKST[utdrag.status]}</p>
      <p className="kildeutdragskort__tekst">{utdrag.tekst}</p>
    </article>
  );
}
