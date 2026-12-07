# Beslutningsgrunnlag for testparametere og eval-fasit

## 2026-12-01 kl. 19:27 — Lars Tellef Risøy

### Oppgave
Del 2 av økten 2026-12-01 (del 1: `993-2026-12-01-18-51-29-oppstart-og-konsistensretting.md`, som ligger på `planning/lars-konsistensretting` / PR #11). Forberede møtet med Elias ons 2.12 om testparametere (NFR-6, `--runs`), kandidatmodeller, JSON-format for eval-fasit og evalueringsmetode, uten å endre gjeldende testplan og uten å lage testdokumenter. Kartlegge hvilke planleggingsdokumenter som bør ligge i ChatGPT-prosjektet.

### Plan
- Lese PRD (NFR-6, SM-1–SM-4, FR-17, FR-28), Story 4.4, AD-11/AD-16, testplan v1 og `shared/api.ts` / `shared/raaskjema.ts` på Elias' branch `feat/3-3a-analyse-api`.
- Skrive beslutningsgrunnlag på egen branch `planning/lars-testplan`; revidere etter ChatGPT-kontroll (KORRIGERING – avgrenset) og avsluttende presiseringer; commit først etter godkjenning.
- Kartlegge 18 dokumenter med git-historikk, branch og merge-status.

### Resultat
- PR #11 (`planning/lars-konsistensretting` → `main`) opprettet etter at logg 993 ble skrevet; CI grønn på Node 24 og 26; avventer godkjenning fra et annet gruppemedlem, ikke merget.
- `docs/testplan/beslutningsgrunnlag-2026-12-02.md` (versjon 2.1, godkjent som beslutningsgrunnlag, ikke som vedtatt testmetodikk): commit bf39b40. 14 spørsmål til møtet. `testplan.md` er uendret.
- KI-logg `docs/ki-logg/2026-12-01-beslutningsgrunnlag-testparametere.md` (kontrollert av Lars med ChatGPT som kontrollagent): commit 766bf06.
- `planning/lars-testplan` pushet. Ingen PR opprettet; den venter til etter møtet med Elias og oppdateringen av testplanen.
- Kartlegging av dokumenter: alle planleggingsdokumenter på `main` er identiske med taggen `planning-baseline-v1`. Bare PR #11 (`epics.md`, `EXPERIENCE.md`, `sprint-plan.md`, UX-`.memlog.md`) og PR #8–#10 (`sprint-status.yaml`) har nyere, ikke merget innhold. Ingen filer endret.
- Kontroll av `npm run demo` på `main`: `/api/status` gir `demoMode: true`, `/api/activities` gir tom liste, forsiden gir 200. Ikke gjort: visuell kontroll i Edge.
- Ikke startet i denne økten (etter Lars' instruks om å avgrense økten, ikke på grunn av avhengigheter): review av PR #8–#10, Story 1.5, testdokumenter. Verken review av PR #8–#10 eller oppstart av Story 1.5 venter på møtet med Elias eller på behandlingen av PR #11. Lars starter neste arbeidsblokk med Opus i fersk kontekst.

### Åpne punkter
- Lars vurderer antakelsen om 80–150 aktiviteter per tropp per år i beslutningsgrunnlaget (skrevet av KI, uten kilde).
- Elias kontrollerer modell-ID-er, priser og API-egenskaper mot offisiell dokumentasjon før oppsettet i Story 4.1 og 4.4 fastsettes.
- Etter møtet ons 2.12: føre beslutningene inn i `testplan.md` (avsnitt 3 og 7), fjerne [FORSLAG]-merkene, og opprette PR for `planning/lars-testplan`.
- Review av PR #8 → #9 → #10 i fersk økt gjenstår (arbeidsregel: `bmad-code-review`, helst av et annet medlem enn forfatteren). Kan startes nå, uavhengig av møtet med Elias og PR #11. Reviewen kan bare gjennomføres delvis for det som venter på testdokumentene (manifest, demo-svar, FR-30-todo); endelig godkjenning og merge av #8 må ta hensyn til det.
- Story 1.5 er ikke startet. Kan startes nå, uavhengig av møtet med Elias og PR #11: `bmad-build` med nøkkelen `1-5-opprette-aktivitet-i-skjema` på `feat/1-5-opprette-aktivitet` fra oppdatert `main`, etter Lars' godkjenning av story-spesifikasjonen. Ifølge sprintplanen kreves bare at signaturene fra 1.2 er avtalt for å starte; å ferdigstille krever at 1.2 (ferdig) og 1.3 (Sebastian) er merget.
- Visuell kontroll av `npm run demo` i Edge på `main` er ikke gjort.
- Oppdatere ChatGPT-prosjektet: nå fra `main` (testplan, PRD, spinen, DESIGN, Product Brief, AGENTS, CLAUDE); `epics.md` og `EXPERIENCE.md` først etter at PR #11 er merget.
