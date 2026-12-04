/**
 * Request and response shapes for the API, used by both client and server (AD-17).
 *
 * HTTP status codes (not fixed by the spine, used consistently):
 * - 200 OK, 201 Created (POST /api/activities)
 * - 400 VALIDATION_FAILED: missing or invalid field, unknown field, wrong type or invalid JSON
 * - 413 VALIDATION_FAILED: request body larger than MAX_JSON_BYTES
 * - 404 NOT_FOUND
 * - 500 STORE_CORRUPT, STORE_WRITE_FAILED and INTERNAL_ERROR (the plan is unchanged)
 */
import { z } from 'zod';
import { FEILKODER } from './feilkoder';

/** Response from GET /api/status (AD-10). */
export const StatusSvar = z.strictObject({
  demoMode: z.boolean(),
});
export type StatusSvar = z.infer<typeof StatusSvar>;

/**
 * Body of POST /api/activities: an activity without `id`. Every field is text;
 * value rules (empty, real date, date order, category list, note limit) are
 * checked by valider(), not here. Unknown fields such as `id` or
 * `kildeutdrag` are rejected.
 */
export const AktivitetInput = z.strictObject({
  tittel: z.string(),
  ansvarsomrade: z.string(),
  startdato: z.string(),
  sluttdato: z.string(),
  kategori: z.string(),
  merknader: z.string(),
});
export type AktivitetInput = z.infer<typeof AktivitetInput>;

/**
 * A stored activity has exactly these fields (AD-4). `id` is a UUID made by the
 * server; `merknader` is always a string, empty when there are none. Derived
 * values (months, weeks, years) are never stored.
 */
export const Aktivitet = z.strictObject({
  id: z.uuid(),
  ...AktivitetInput.shape,
});
export type Aktivitet = z.infer<typeof Aktivitet>;

/** Response from GET /api/activities: the whole plan. */
export const AktiviteterSvar = z.strictObject({
  aktiviteter: z.array(Aktivitet),
});
export type AktiviteterSvar = z.infer<typeof AktiviteterSvar>;

/** One field that must be fixed, as in Feltfeil from valider(). */
export const FeltfeilDetalj = z.strictObject({
  status: z.enum(['manglende', 'ugyldig']),
  arsak: z.string().min(1),
});

/**
 * `details` for VALIDATION_FAILED on one activity: field name → status and
 * reason. Unknown fields and fields of the wrong type are listed under their
 * own name with status «ugyldig».
 */
export const FeltfeilDetaljer = z.strictObject({
  felt: z.record(z.string(), FeltfeilDetalj),
});
export type FeltfeilDetaljer = z.infer<typeof FeltfeilDetaljer>;

/**
 * Body of POST /api/review/commit: the approved activities of a review, stored
 * all at once or not at all (FR-26). Every element follows the rules of
 * POST /api/activities.
 *
 * - 200 CommitResponse. An empty list gives an empty list and nothing is written.
 * - 400 VALIDATION_FAILED: nothing from this request is stored. `details` is
 *   CommitFeilDetaljer. It is missing only when express.json() rejects the body
 *   (invalid JSON, or a top-level value that is not an object or list); a body
 *   not sent as JSON gives an empty list.
 * - 413 VALIDATION_FAILED: request body larger than MAX_JSON_BYTES; no `details`.
 * - 500 STORE_CORRUPT and STORE_WRITE_FAILED: the plan file is unchanged.
 * - 500 INTERNAL_ERROR: unknown outcome; the activities may have been stored.
 */
export const CommitRequest = z.strictObject({
  aktiviteter: z.array(AktivitetInput),
});
export type CommitRequest = z.infer<typeof CommitRequest>;

/** The new activities only, in the order they were sent. */
export const CommitResponse = z.strictObject({
  aktiviteter: z.array(Aktivitet),
});
export type CommitResponse = z.infer<typeof CommitResponse>;

/**
 * `details` for VALIDATION_FAILED on POST /api/review/commit. Only activities
 * with errors are listed, by 0-based position in the request (`indeks`), in
 * ascending order. `felt` is as in FeltfeilDetaljer and is empty for an element
 * that is not an object. The list is empty when the body itself has the wrong
 * form.
 */
export const CommitFeilDetaljer = z.strictObject({
  aktiviteter: z.array(
    z.strictObject({
      indeks: z.int().nonnegative(),
      ...FeltfeilDetaljer.shape,
    }),
  ),
});
export type CommitFeilDetaljer = z.infer<typeof CommitFeilDetaljer>;

/** Every error response from the API has this shape (AD-17). */
export const FeilSvar = z.strictObject({
  code: z.enum(FEILKODER),
  message: z.string().min(1),
  details: z.unknown().optional(),
});
export type FeilSvar = z.infer<typeof FeilSvar>;
