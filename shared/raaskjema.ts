/**
 * The raw schema for suggestions (AD-16): what every AnalysisProvider adapter
 * returns and what the demo answers in testdata/demo/ are stored as. It checks
 * structure and types only, never value rules (category list, real dates, the
 * date rule, the note limit); those are applied by the core with valider()
 * when it makes `Aktivitetsforslag` (Story 3.2).
 */
import { z } from 'zod';

/** Status the model (or a demo answer) can give a field. «ugyldig» is set only by valider(). */
export const KiStatus = z.enum(['ok', 'usikker', 'manglende']);
export type KiStatus = z.infer<typeof KiStatus>;

/** One field: the value as text (may be empty) and the AI status. */
export const RaattFelt = z.strictObject({
  verdi: z.string(),
  status: KiStatus,
});
export type RaattFelt = z.infer<typeof RaattFelt>;

/**
 * One raw suggestion. Strict, so a typo in a demo answer is caught.
 * `merknader` is optional. `kildeutdrag` are plain strings; the list may be
 * empty. Empty strings pass the schema but are discarded by the core (AD-16),
 * and demo answers must not contain them.
 */
export const RaattForslag = z.strictObject({
  tittel: RaattFelt,
  ansvarsomrade: RaattFelt,
  startdato: RaattFelt,
  sluttdato: RaattFelt,
  kategori: RaattFelt,
  merknader: z.string().optional(),
  kildeutdrag: z.array(z.string()),
});
export type RaattForslag = z.infer<typeof RaattForslag>;

/** A whole answer from a provider. A valid empty list is a successful result (FR-19). */
export const RaattSvar = z.array(RaattForslag);
export type RaattSvar = z.infer<typeof RaattSvar>;
