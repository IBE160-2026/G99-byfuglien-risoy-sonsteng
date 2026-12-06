/**
 * The one modal for an open activity, F3–F5 (UX-DR9): later stories add their
 * views to `visning`, and the content changes inside the same modal. For now
 * there are only the details (F3).
 */
import type { Aktivitet } from '../../../shared/api';
import { Modal } from '../felles/Modal';
import { Aktivitetsdetaljer } from './Aktivitetsdetaljer';

/** What the modal shows. */
export type Aktivitetsvisning = 'detaljer';

const TITLER: Record<Aktivitetsvisning, string> = {
  detaljer: 'Aktivitetsdetaljer',
};

export interface AktivitetModalEgenskaper {
  aktivitet: Aktivitet;
  visning: Aktivitetsvisning;
  onLukk: () => void;
}

export function AktivitetModal({ aktivitet, visning, onLukk }: AktivitetModalEgenskaper) {
  // F3 has nothing to fill in, so focus starts on the dialog itself [FORELØPIG].
  return (
    <Modal tittel={TITLER[visning]} onLukk={onLukk} initialFokus="dialog">
      <Aktivitetsdetaljer aktivitet={aktivitet} onLukk={onLukk} />
    </Modal>
  );
}
