# Oppstartskontroll og arbeidsmetodikk

## 2026-11-30 kl. 18:59 — Lars Tellef Risøy

### Oppgave
Kontrollere at prosjektet er klart for implementering etter at UX Finalize (PR #2) og arkitektur, epics og sprintplan (PR #3) er merget. Kartlegge gjeldende BMAD-artefakter for opplasting til ChatGPT, orientere seg på en egen arbeidsbranch, og vurdere om CLAUDE.md, AGENTS.md og BMAD-workflowene gir tilstrekkelige arbeidsregler for implementeringen. Gjennomføre to godkjente tekniske korrigeringer.

### Plan
- Oppstartskontroll: PR-er på GitHub, lokal `main` mot `origin/main`, Node/npm/Git/Claude Code/BMAD.
- Oversikt over gjeldende, utdaterte og manglende BMAD-artefakter.
- Branch `planning/lars-quality-review` fra `3904ad9`; orientering i brief, PRD, UX, spine, epics, sprintplan, memlogger, KI-logger og faglærers tilbakemeldinger.
- Vurdering av arbeidsmetodikk mot installerte workflow-definisjoner (BMAD 6.12.0), revidert etter kontroll med ChatGPT.
- Prompter og kontrollfunn: KI-logg [2026-11-30-oppstartskontroll-og-arbeidsmetodikk](../../docs/ki-logg/2026-11-30-oppstartskontroll-og-arbeidsmetodikk.md).

### Resultat
- PR #2 og #3 er merget uten review-kommentarer eller uløste tråder; PR #1 er åpen og utdatert. Lokal `main` fast-forwardet til `3904ad9`.
- Miljø: Node v24.19.0, npm 11.17.0, Git 2.53.0, Claude Code 2.1.332, uv 0.12.13, BMAD 6.12.0.
- Verifisert i BMAD 6.12.0: `bmad-build` setter `in-progress` og `review`, bare `bmad-code-review` setter `done`; project-context er en styrt blokk i AGENTS.md (`bmad-project-context`), ikke en egen `project-context.md`; readiness-porten ligger i `bmad-sprint-planning`; TDD håndheves ikke av `bmad-build`.
- `CLAUDE.md`: Markdown-lenken til AGENTS.md erstattet med `@AGENTS.md` (commit `1d7f85c`). Claude Code leser ellers ikke AGENTS.md når CLAUDE.md finnes.
- Lokal, gitignored `_bmad/custom/config.user.toml` med `user_name` og `communication_language`. Prøve-rendering i scratchpad: uten fila stopper `bmad-build` med `missing config value communication_language`; med fila virker den. `document_output_language` er fortsatt `English` (felles, avventer G2).
- Forslag til gruppevedtak G1–G5 utarbeidet (arbeidsregler i AGENTS.md, felles BMAD-språk, beskyttelse av main, TDD via `_bmad/custom/bmad-build.toml`, `planning-baseline-v1`). Ingen av dem er gjennomført; de avventer gruppevedtak.
- Verifisert: PR-status, Git-synk, versjoner, effektiv BMAD-konfigurasjon og prøve-rendering. Ikke verifisert: at AGENTS.md lastes via importen i ny økt.

### Åpne punkter
- Gruppevedtak G1–G5.
- Elias og Sebastian må opprette egen `_bmad/custom/config.user.toml` med `communication_language` før de bruker `bmad-build` (ellers HALT).
- Konsistens- og kvalitetsanalyse av planleggingsgrunnlaget: epics mot endelig UX (22.11), faglærers PRD-tilbakemelding, eierskap til testplanen, samling av åpne punkter.
- Gjennomgå og godkjenne egne KI-logger fra 2026-11-04 og 2026-11-05 (to filer).
- Avklare PR #1 (utdatert) og `technology.md` (trolig eksempel fra faglærer).
- Bekrefte med `/context all` i ny økt at AGENTS.md lastes via importen.
