/**
 * Request and response shapes for the API, used by both client and server (AD-17).
 *
 * HTTP status codes (not fixed by the spine, used consistently):
 * - 200 OK (GET, PUT /api/activities/:id), 201 Created (POST /api/activities)
 * - 204 No Content, without a body (DELETE /api/activities/:id)
 * - 400 VALIDATION_FAILED: missing or invalid field, unknown field, wrong type or invalid JSON
 * - 413 VALIDATION_FAILED: request body larger than MAX_JSON_BYTES
 * - 403 VALIDATION_FAILED: wrong Host or Origin (AD-1)
 * - 404 NOT_FOUND
 * - 500 STORE_CORRUPT and STORE_WRITE_FAILED (the plan is unchanged)
 * - 500 INTERNAL_ERROR: unknown outcome; a change may have been saved
 *
 * POST /api/analyze (Story 3.3a; the plan is never changed):
 * - 200 AnalyzeResponse
 * - 409 ANALYSIS_BUSY
 * - 413 FILE_TOO_LARGE and TEXT_TOO_LONG
 * - 415 UNSUPPORTED_FORMAT
 * - 422 DOCUMENT_UNREADABLE, NO_TEXT and DEMO_UNKNOWN_DOCUMENT
 * - 502 ANALYSIS_FAILED
 * - 503 MODEL_NOT_CONFIGURED
 * - 504 ANALYSIS_TIMEOUT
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

/**
 * Status for one field of a suggestion (FR-17). «ok» and «usikker» come from
 * the AI, «manglende» and «ugyldig» from valider() (AD-7).
 */
export const Feltstatus = z.enum(['ok', 'usikker', 'manglende', 'ugyldig']);
export type Feltstatus = z.infer<typeof Feltstatus>;

/** One field of a suggestion: the value as text and its status. «manglende» always has an empty value. */
export const Forslagsfelt = z.strictObject({
  verdi: z.string(),
  status: Feltstatus,
});
export type Forslagsfelt = z.infer<typeof Forslagsfelt>;

/**
 * One source excerpt, checked against the document text by plain string
 * comparison (FR-28). Never «korrekt» or «bekreftet».
 */
export const Kildeutdrag = z.strictObject({
  tekst: z.string().min(1),
  status: z.enum(['verifisert', 'ikke verifisert']),
});
export type Kildeutdrag = z.infer<typeof Kildeutdrag>;

/**
 * A processed suggestion (AD-16). Only the core makes it, from RaattForslag.
 * `id` is a temporary sequence number (1, 2, …) in the order of the raw answer;
 * it is never stored. `merknader` has no AI status: «ok» or «ugyldig».
 */
export const Aktivitetsforslag = z.strictObject({
  id: z.number().int().positive(),
  tittel: Forslagsfelt,
  ansvarsomrade: Forslagsfelt,
  startdato: Forslagsfelt,
  sluttdato: Forslagsfelt,
  kategori: Forslagsfelt,
  merknader: Forslagsfelt,
  kildeutdrag: z.array(Kildeutdrag),
});
export type Aktivitetsforslag = z.infer<typeof Aktivitetsforslag>;

/**
 * Header for the file name of an upload to POST /api/analyze, encoded with
 * encodeURIComponent (Consistency Conventions › Opplasting). The server never
 * uses it to decide the format and never logs it; it is for display only.
 */
export const FILNAVN_HEADER = 'x-file-name';

/**
 * Response from POST /api/analyze (AD-10, AD-17). `demoMode` comes from the
 * server, so the client never guesses the mode. An empty list is a successful
 * analysis without activities (FR-19).
 */
export const AnalyzeResponse = z.strictObject({
  demoMode: z.boolean(),
  forslag: z.array(Aktivitetsforslag),
});
export type AnalyzeResponse = z.infer<typeof AnalyzeResponse>;
