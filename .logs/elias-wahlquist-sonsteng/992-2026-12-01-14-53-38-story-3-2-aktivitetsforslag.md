# Story 3.2 – aktivitetsforslag med feltstatus og verifiserte kildeutdrag

## 2026-12-01 kl. 14:53 — Elias

### Oppgave
Starte Story 3.2 (`3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag`) med `bmad-build` på ny branch `feat/3-2-aktivitetsforslag-og-kildeutdrag` fra `feat/3-1-demo-modus`: deterministisk behandling av råforslag i `server/core/` med TDD (G4). Stopp før push og PR.

### Plan
- `git fetch`, rent working tree, branch fra `feat/3-1-demo-modus` (PR #8 ikke merget; `main` har ikke endret seg siden).
- bmad-build: gyldig `epic-3-context.md` gjenbrukt, spec ([spec-3-2-…](../../_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md)), implementering test først, review med tre reviewere, fire små rettinger.

### Resultat
- Commits (ikke pushet): 03050d3 (shared: `Aktivitetsforslag`, `ANALYSIS_FAILED`), 09f6e4f (server: `server/core/forslag.ts` og tester), a55f57a (BMAD-artefakter), pluss loggcommit.
- `npm test` 21 filer, 281 grønne og 1 todo; `npm run typecheck` uten feil; `npm run build` ok (Node 24.22.3, macOS).
- `sprint-status.yaml`: Story 3.2 `review`. To punkter utsatt til `deferred-work.md`.
- KI-logg: [2026-12-01-story-3-2-aktivitetsforslag](../../docs/ki-logg/2026-12-01-story-3-2-aktivitetsforslag.md).

### Åpne punkter
- Synkroniser branchen mot `main` når PR #8 er merget.
- Feltstatus og kildeutdrag for ekte demo-svar kontrolleres når Lars' testdokumenter er i manifestet (`it.todo` i `forslag-kjede.test.ts`).
- KI-logg for Story 3.2 kontrolleres av Sebastian eller Lars.
- Push, PR og `bmad-code-review` i fersk økt venter på Geitens godkjenning.
