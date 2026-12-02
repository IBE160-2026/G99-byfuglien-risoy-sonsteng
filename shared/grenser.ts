/**
 * Limits shared by client, server and tests (AD-12).
 * Further limits are added by the stories that need them.
 */

/** Maximum size of a JSON request body: 1 MB. */
export const MAX_JSON_BYTES = 1024 * 1024;

/** Client deadline for fetching the plan at startup: 30 s. */
export const HENTE_FRIST_MS = 30_000;

/** Maximum length of the notes field, in code points counted with tellTegn() (FR-6). */
export const MAX_NOTE_CHARS = 5_000;

/**
 * Client deadline for a write call and for fetching the plan after an unknown
 * outcome: 30 s. An expired deadline is never a confirmed failure.
 */
export const LAGRING_FRIST_MS = 30_000;
