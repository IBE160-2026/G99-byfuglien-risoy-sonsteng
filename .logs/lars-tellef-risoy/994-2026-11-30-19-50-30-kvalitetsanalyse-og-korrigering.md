# Kvalitetsanalyse og korrigering av planleggingsgrunnlaget

## 2026-11-30 kl. 19:50 — Lars Tellef Risøy

### Oppgave
Gjennomføre konsistens- og kvalitetsanalysen av planleggingsgrunnlaget før ordinær implementering (avhengigheter, tekniske inkonsistenser, testing, dokumentkonsistens), få den kontrollert av ChatGPT, og deretter gjennomføre korrigeringene Lars godkjente (B1–B7, G1–G5) etter BMAD-metodikken. Fortsettelse av [oppstartskontroll-og-arbeidsmetodikk](995-2026-11-30-18-59-02-oppstartskontroll-og-arbeidsmetodikk.md).

### Plan
- Analyse uten filendringer mot origin/main (funn K1–K3, V1–V12, M1–M5), revidert etter ChatGPT-review.
- Synkronisere `planning/lars-quality-review` med origin/main (merge), kjøre bygg og tester.
- `bmad-correct-course` (batch): [sprint-change-proposal-2026-11-30.md](../../_bmad-output/planning-artifacts/sprint-change-proposal-2026-11-30.md), godkjent av Lars.
- Oppdatere epics, sprintplan, sprint-status, arkitektur, UX, PRD, memlogger; G1, G2, G4, KI-loggmal; testplan v1.
- `bmad-project-context` (adopsjon) og fornyet Implementation Readiness.

### Resultat
- **Git:** `origin/main` (b42520e, Story 1.1) merget inn med merge-commit `412887d`, uten konflikter. Lokale commits og avkrysningen i `issues.md` bevart. Elias' `feat/1-2-planstore-og-lagring` er lest, ikke endret.
- **Verifisert på Windows, Node 24.19.0:** `npm ci`, `npm run typecheck` (ingen feil), `npm test` (7 filer, 59 tester grønne), `npm run build` OK.
- **Planleggingsgrunnlaget (ucommittet):** `epics.md` (28 stories: 3.3 → 3.3a/3.3b, 3.7 → 3.7a/3.7b; avhengigheter 2.1, 3.5, 3.8, 3.9; presiseringer i 1.2, 1.5, 1.6, 2.4, 2.5, 2.6, 3.1, 4.1–4.4); dekningsskript: alle FR/NFR/C/AR/UX-DR sporet, ingen fremoverhenvisninger. `sprint-plan.md` skrevet om (målplan, prioritering, kontrollpunkter). `sprint-status.yaml` regenerert med `sprint_plan.py` (1.1 `done`, 1.2 `in-progress` som på Elias' branch), validert. `ARCHITECTURE-SPINE.md` presisert (lint 0 funn), `EXPERIENCE.md` (ny tilstand «ukjent utfall», avklarte punkter), `prd.md` (ansvarsområde, UJ-1), tre memlogger.
- **Arbeidsmetodikk:** G1 i `AGENTS.md` (inkl. Lars' korrigering om sprint-status-konflikter), G2 i `_bmad/custom/config.toml` (verifisert med `resolve_config.py`), G4 i `_bmad/custom/bmad-build.toml` (verifisert med `resolve_customization.py`), regel og valgfri seksjon i `docs/ki-logg/README.md`. G3: Lars har ikke admin på repoet (`gh api`), `main` er ubeskyttet.
- **Ny testplan:** `docs/testplan/testplan.md` v1 (parametere som forslag).
- **Implementation Readiness:** CONCERNS, ikke blokkerende (`implementation-readiness-2026-11-30.md`).
- **bmad-project-context:** blokken ble lagt frem med ledger og skrevet i `AGENTS.md` etter Lars' klarsignal til ferdigstilling (verifisert mot `412887d`). «Om prosjektet» er flyttet inn i blokkens innledning; ingen instrukser er slettet. Alle stier kontrollert; `shared/dato.ts` finnes ennå ikke på `main` og er omtalt som opprettet i Story 1.2. `npm test` (59 grønne) og `npm run typecheck` kjørt på nytt etterpå.
- **Sluttkontroll før commit:** oppdelte story-nøkler støttes av `sprint_plan.py` og `bmad-code-review`; `bmad-build` må startes med hele nøkkelen (ført inn i sprintplan og blokken). Eksplisitte kriterier om at serveren svarer først når køoperasjonen er ferdig, og at «ikke funnet» aldri er bekreftet feil (1.2, 1.5, 3.7a, 3.7b). 3.7a presisert som nødvendig; bare Lars' eierskap er valgfritt. `git diff --check` uten funn, ingen kodefiler endret, `config.user.toml` ignorert, ingen hemmeligheter; `sprint_plan.py --dry-run` `in_sync: true`.
- **Før push:** `origin/main` hadde fått Story 1.2 (PR #5, a73ba22). Merget inn med merge-commit `8f09d57`; konflikten i `sprint-status.yaml` løst med de oppdelte storyene beholdt og Story 1.2 `done` som på main. `npm run typecheck`, `npm test` (13 filer, 174 tester grønne) og `npm run build` OK etter merge. `tellTegn` på main teller før NFC; ført som oppfølging (epics åpent punkt 12, readiness, sprintplan). Blokken i `AGENTS.md` verifisert mot a73ba22.
- KI-loggen `docs/ki-logg/2026-11-30-kvalitetsanalyse-og-korrigering.md` er gjennomgått og godkjent av Lars og lagret.
- Korrigeringene er committet lokalt i tre commits (planleggingsgrunnlag, arbeidsmetodikk, KI-logg) pluss denne loggcommiten; ikke pushet, ingen tag.

### Åpne punkter
- Fastsette testplanparametrene (testmengde for NFR-6, `--runs`).
- Levere minimum av testdokumenter og dekningsmatrise tir 1.12, resten tor 3.12; avtale fasitformat med Elias ons 2.12; eval-fasit innen 6.12.
- Informere gruppen: Elias må tilpasse `tellTegn` til `rensTekst`-regelen før Story 1.6 ferdigstilles (Story 1.2 ble merget i PR #5 før presiseringen); Sebastian må godkjenne [FORELØPIG] mikrotekst (ukjent utfall, `MODEL_NOT_CONFIGURED`).
- A1 (innleveringsfrist og innhold) og A2 (kapasitet per person) avklares i gruppen.
- G3: beskyttelse av `main` krever administratortilgang til repoet.
- G5: tag `planning-baseline-v1` etter Lars' godkjenning av leveransen og merge.
