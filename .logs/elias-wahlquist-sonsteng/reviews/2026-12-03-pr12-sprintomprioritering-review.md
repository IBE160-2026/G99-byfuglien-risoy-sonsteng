# Review av PR #12 – Omprioritering 2.12: Story 1.3 overført til Lars

- **PR:** #12 `planning/sprint-reprioritering` → `main`, head `d9520cf`, utkast, CI grønn, mergebar
- **Reviewer:** Elias Wahlquist Sønsteng, med Claude Code (fersk kontekst)
- **Dato:** 2026-12-03
- **Endrede filer:** `sprint-plan.md` (+25 −14), ny `sprint-change-proposal-2026-12-02.md` (+81)

## Kontroll

Diffen endrer bare de to filene over. `epics.md`, PRD, arkitekturspinen, UX-spinene og `sprint-status.yaml` er ikke berørt, og ingen annen åpen branch endrer `sprint-plan.md`. Ingen krav, akseptansekriterier eller arkitekturbeslutninger endres.

## Funn

### Mergeblokkerende

- **M1. KI-loggen mangler i PR-en.** PR-beskrivelsen sier at den ikke er kontrollert og ikke lagt inn. Etter `AGENTS.md` (Story-syklus og ferdig; Åpne beslutninger, logger og kontrollstatus) kontrolleres KI-loggen som del av PR-reviewen.

### Anbefalt

- **A1. Behold fallback-regelen for 3.7a fra 30.11.** At Lars eier 3.7a, er i tråd med avtalen. Men på `main` gjelder også: «Er 3.7a ikke startet av Lars, eier Elias den … merget senest tir 8.12». PR-en gjør regelen betinget av et nytt gruppevedtak og fjerner den fra Elias' rad i Sprint 2. Da har kritisk sti (3.7a → 3.7b, mål 10.–11.12) ingen sikring før gruppen har bestemt seg. *Forslag:* behold 30.11-regelen uendret til gruppen eventuelt opphever den, og før spørsmålet som et åpent punkt i avsnitt 5.

## Konklusjon

**Request changes** (M1). Når KI-loggen er lagt inn og kontrollert, kan PR-en godkjennes. A1 bør tas med samtidig.
