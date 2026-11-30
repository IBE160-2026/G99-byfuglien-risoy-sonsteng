/**
 * The PlanStore port (AD-3). All reading and writing of the plan goes through
 * it. The core only knows this interface; server/main.ts wires in the JSON-file
 * adapter.
 */
import type { Aktivitet } from '../../shared/api';

export interface PlanStore {
  /** The whole plan. Throws StoreCorruptError if the plan file cannot be read. */
  list(): Promise<Aktivitet[]>;

  /**
   * Runs one change at a time (read → change → write). `endre` gets the current
   * plan and returns the new plan and a result. Either the whole new plan is
   * written, or nothing is (StoreWriteError). The plan is never written when
   * the file cannot be read (StoreCorruptError).
   */
  endre<T>(endre: (aktiviteter: readonly Aktivitet[]) => { aktiviteter: Aktivitet[]; resultat: T }): Promise<T>;
}

/** The plan file cannot be read or parsed, or has an unknown schemaVersion. */
export class StoreCorruptError extends Error {
  override name = 'StoreCorruptError';

  constructor(
    readonly filsti: string,
    readonly code?: string,
  ) {
    super('Planfilen kunne ikke leses.');
  }
}

/** Writing or renaming the plan file failed; the plan file is unchanged. */
export class StoreWriteError extends Error {
  override name = 'StoreWriteError';

  constructor(
    readonly filsti: string,
    readonly code?: string,
  ) {
    super('Planfilen kunne ikke lagres.');
  }
}
