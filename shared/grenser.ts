/**
 * Limits shared by client, server and tests (AD-12).
 * Further limits are added by the stories that need them.
 */

/** Maximum size of a JSON request body: 1 MB. */
export const MAX_JSON_BYTES = 1024 * 1024;

/** Maximum length of the notes field, in code points counted with tellTegn() (FR-6). */
export const MAX_NOTE_CHARS = 5_000;

/**
 * Client deadline for every call to the API: fetching the plan and write calls,
 * 30 s. For a write call an expired deadline is never a confirmed failure.
 */
export const KLIENT_FRIST_MS = 30_000;
/** Maximum size of an uploaded document: 10 MiB. Only larger files are rejected (FILE_TOO_LARGE). */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** Maximum length of the cleaned document text, in code points counted with tellTegn() (TEXT_TOO_LONG). */
export const MAX_TEXT_CHARS = 100_000;

/** The whole analysis, including a second attempt at the language model, must finish within this (NFR-3). */
export const ANALYSIS_DEADLINE_MS = 120_000;

/** How long the client waits for the answer before it gives up itself: at least 10 s longer than the deadline. */
export const ANALYSIS_CLIENT_WAIT_MS = 130_000;

/** Maximum total unpacked size of a .docx, checked before text extraction: 50 MiB (DOCUMENT_UNREADABLE). */
export const MAX_DOCX_UNPACKED_BYTES = 50 * 1024 * 1024;

/**
 * Maximum number of '<' bytes in the unpacked .docx (DOCUMENT_UNREADABLE).
 * mammoth's memory grows with the number of XML elements: 300 000 gave about
 * 460 MiB (measured 2026-12-08), while the documents in testdata/ have under 25 000.
 */
export const MAX_DOCX_TAGS = 300_000;

/**
 * Maximum number of '=', '&' and whitespace bytes in the unpacked .docx
 * (DOCUMENT_UNREADABLE). Attributes and entity references cost memory without
 * a '<'. The documents in testdata/ have at most about 150 000.
 */
export const MAX_DOCX_MARKUP = 1_000_000;
