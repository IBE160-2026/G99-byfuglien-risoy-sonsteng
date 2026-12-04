import type { Feltfeil } from '../../../../shared/valider';

/**
 * Shared props of the activity fields. The fields are controlled: the owner
 * holds the value (also the start value, Story 2.5 and 3.5) and the status from
 * valider(); the fields have no rules of their own.
 */
export interface Feltegenskaper {
  etikett: string;
  verdi: string;
  onEndre: (verdi: string) => void;
  feil?: Feltfeil;
  /**
   * Set while the field is locked: the id of the visible reason. The value
   * cannot be changed, but is shown unchanged and the field can still take focus.
   * `disabled` is deliberately not used.
   */
  sperretArsakId?: string;
  /** The id of a visible warning about the saving that also describes this field. */
  varselId?: string;
  /**
   * Called when focus leaves the field, with the element that takes it (null
   * when none does). Moving within the field, or to another window, is not
   * leaving.
   */
  onForlat?: (neste: Element | null) => void;
}
