# Story 4.3: herding mot prompt injection

## 2026-12-07 kl. 10:38 — Elias

### Oppgave
Implementere Story 4.3 (ubetrodd innhold og prompt injection) på egen branch fra `feat/4-2-tidsgrense-retry`, direkte fra spec til TDD uten sjekkpunkter.

### Plan
- Spec: `_bmad-output/implementation-artifacts/spec-4-3-robusthet-mot-ubetrodd-innhold-og-prompt-injection.md` (selvstendige valg merket `[VALG 1–6]`).

### Resultat
- Avgrensning med kode utledet av dokumentteksten, KI-instruksjon v2, testdokument TEKNISK-03 med demo-svar, tester og README-avsnitt.
- Commits `a7cea9b` og `5d7eccf` på `feat/4-3-prompt-injection-herding`, ikke pushet.
- `npm run typecheck` ok, `npm test` 591 av 591, `npm run build` ok. Prøvemerge med Story 4.4: ingen konflikter, 786 av 786.
- Ikke kjørt mot ekte modell. `sprint-status.yaml` er ikke endret (bygget uten `bmad-build`).

### Åpne punkter
- Se `issues.md`: godkjenning av valg og KI-logg, push og PR, Lars om testdokumentet, og delene som venter på 3.3b, 3.4, 3.7b og nøkkel.
