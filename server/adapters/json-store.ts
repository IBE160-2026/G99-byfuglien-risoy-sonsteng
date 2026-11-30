/**
 * PlanStore as one JSON file (AD-3).
 *
 * - All operations run one at a time through a queue in memory.
 * - Every write goes to a temporary file with a unique name in the same folder
 *   and replaces the plan file with rename, so the file is never half written.
 * - Rename is retried a few times on EPERM/EBUSY (Windows, antivirus).
 * - A missing or empty file is an empty plan. A file that cannot be read or
 *   parsed, or has an unknown schemaVersion, gives StoreCorruptError and is
 *   never overwritten.
 * - File system functions are injected so tests can simulate failures.
 * - Nothing about the plan's content is logged.
 */
import { randomUUID } from 'node:crypto';
import * as nodeFs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { Aktivitet } from '../../shared/api';
import { StoreCorruptError, StoreWriteError, type PlanStore } from '../core/plan-store';

export const SCHEMA_VERSION = 1;

const PlanFil = z.strictObject({
  schemaVersion: z.literal(SCHEMA_VERSION),
  aktiviteter: z.array(Aktivitet),
});
type PlanFil = z.infer<typeof PlanFil>;

/** The file system functions the store uses (a subset of node:fs/promises). */
export interface Filsystem {
  readFile(fil: string, encoding: 'utf8'): Promise<string>;
  writeFile(fil: string, data: string, options: { encoding: 'utf8'; flag: 'wx' }): Promise<void>;
  rename(fra: string, til: string): Promise<void>;
  mkdir(mappe: string, options: { recursive: true }): Promise<unknown>;
  rm(fil: string, options: { force: true }): Promise<void>;
}

export interface JsonPlanStoreOptions {
  /** The plan file (DATA_FILE). Resolved to an absolute path. */
  filsti: string;
  fs?: Filsystem;
  /** Waits before each new rename attempt on EPERM/EBUSY. */
  renameVentetiderMs?: readonly number[];
}

const STANDARD_VENTETIDER_MS = [20, 50, 100, 200, 400];

function feilkode(err: unknown): string | undefined {
  const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : undefined;
  return typeof code === 'string' ? code : undefined;
}

function vent(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createJsonPlanStore(options: JsonPlanStoreOptions): PlanStore {
  const filsti = path.resolve(options.filsti);
  const fs: Filsystem = options.fs ?? nodeFs;
  const ventetider = options.renameVentetiderMs ?? STANDARD_VENTETIDER_MS;

  // The queue: each operation starts when the previous one has finished,
  // whether it succeeded or failed.
  let ko: Promise<unknown> = Promise.resolve();
  function iKo<T>(operasjon: () => Promise<T>): Promise<T> {
    const resultat = ko.then(operasjon, operasjon);
    ko = resultat.catch(() => undefined);
    return resultat;
  }

  async function les(): Promise<Aktivitet[]> {
    let innhold: string;
    try {
      innhold = await fs.readFile(filsti, 'utf8');
    } catch (err) {
      if (feilkode(err) === 'ENOENT') return [];
      throw new StoreCorruptError(filsti, feilkode(err));
    }
    if (innhold.trim() === '') return [];

    let data: unknown;
    try {
      data = JSON.parse(innhold);
    } catch {
      throw new StoreCorruptError(filsti, 'PARSE');
    }
    const plan = PlanFil.safeParse(data);
    if (!plan.success) throw new StoreCorruptError(filsti, 'SCHEMA');
    return plan.data.aktiviteter;
  }

  async function renameMedNyeForsok(fra: string, til: string): Promise<void> {
    for (let forsok = 0; ; forsok++) {
      try {
        await fs.rename(fra, til);
        return;
      } catch (err) {
        const code = feilkode(err);
        const ventetid = ventetider[forsok];
        if ((code !== 'EPERM' && code !== 'EBUSY') || ventetid === undefined) throw err;
        await vent(ventetid);
      }
    }
  }

  async function skriv(aktiviteter: Aktivitet[]): Promise<void> {
    const plan: PlanFil = { schemaVersion: SCHEMA_VERSION, aktiviteter };
    const innhold = `${JSON.stringify(plan, null, 2)}\n`;
    const mappe = path.dirname(filsti);
    const midlertidig = path.join(mappe, `.${path.basename(filsti)}.${randomUUID()}.tmp`);
    try {
      await fs.mkdir(mappe, { recursive: true });
      await fs.writeFile(midlertidig, innhold, { encoding: 'utf8', flag: 'wx' });
      await renameMedNyeForsok(midlertidig, filsti);
    } catch (err) {
      await fs.rm(midlertidig, { force: true }).catch(() => undefined);
      throw new StoreWriteError(filsti, feilkode(err));
    }
  }

  return {
    list: () => iKo(les),
    endre: (endre) =>
      iKo(async () => {
        const { aktiviteter, resultat } = endre(await les());
        await skriv(aktiviteter);
        return resultat;
      }),
  };
}
