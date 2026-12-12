# 2026-12-09 — Formiddag: eval-svar, #46 og kartlegging av 3.8

- **Deltakere:** Elias Wahlquist Sønsteng (antatt; utkastet oppga ikke deltakere)
- **KI-verktøy:** Claude Code (Sonnet 5.5)
- **Kontrollert av:** IKKE KONTROLLERT — skal kontrolleres og signeres av et annet gruppemedlem enn Elias før PR-en godkjennes

## Oppgave

Fire deloppgaver, slik de står i det opprinnelige utkastet: (1) søke repoet etter utledede datoer, D24 og C15 i eval-fasiten; (2) synkronisere #46 (`fix/4-2-klientfrakobling-under-analyse`) med `main`; (3) lese konfliktløsningen i #22 og statusen til #49; (4) kartlegge #47 og #48 mot Story 3.6 og 3.8.

## Prompt (ordrett)

> [PROMPT MANGLER: utkastet inneholdt ikke ordlyden. Elias må lime inn prompten ordrett fra chatten før kontroll; den skal ikke rekonstrueres fra minne eller fra resultatet under.]

## Hva KI leverte

- Oppgave 1: svar om utledede datoer, D24 og C15. Fasit v0.3 lå utenfor repoet, så svarene bygger på regler i repoet (testplan §7, beslutningsgrunnlag §4, spec 4.4, `system.v2.md`, `scripts/eval/fasit.ts`), ikke på selve fasitfilene.
- Oppgave 2 (#46): `origin/main` flettet inn i `fix/4-2-klientfrakobling-under-analyse` i en midlertidig worktree (ingen konflikter) og pushet som `2a5515e`.
- Oppgave 3: gjennomlesing av konfliktløsningen i #22 (`3b443e5`, CI 2250/2250 på begge Node-versjoner) og statusen til #49.
- Oppgave 4: kartlegging av #47 og #48 mot Story 3.6 og 3.8.

## Hva vi endret og hvorfor

Det opprinnelige utkastet oppga ikke hva som ble endret eller forkastet etter KI-leveransen, og det er ikke avklart ennå. Utkastet noterer at pushen til #46 ble gjort før Lars' oppdatering om å la #46 være, og at den ikke ble rullet tilbake.

## Testing

- #46: `npm run typecheck`, `tests/server` (781/781) og build kjørt etter sammenslåingen, før pushen.
- #48-grenen: testene for `ForkastGjennomgang`, `ForkastIApp` og `Modal` (30/30) og typecheck.
- #22: ikke testet lokalt; CI-tallet over er hentet fra GitHub.

Ikke gjort: full test på #22, manuell fokus- og skjermlesersjekk, live eval.

## Kontroll og avvik (valgfri)

- Pushen til #46 kom før Lars' oppdatering om å la #46 være (se over).
- Svarene på oppgave 1 er ikke kontrollert mot fasit v0.3.
