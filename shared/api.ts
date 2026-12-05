/**
 * Request and response shapes for the API, used by both client and server (AD-17).
 *
 * HTTP status codes (not fixed by the spine, used consistently):
 * - 200 OK (GET, PUT /api/activities/:id), 201 Created (POST /api/activities)
 * - 204 No Content, without a body (DELETE /api/activities/:id)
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
 * Body of POST /api/activities and PUT /api/activities/:id: an activity without `id`. Every field is text;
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

/** Every error response from the API has this shape (AD-17). */
export const FeilSvar = z.strictObject({
  code: z.enum(FEILKODER),
  message: z.string().min(1),
  details: z.unknown().optional(),
});
export type FeilSvar = z.infer<typeof FeilSvar>;
