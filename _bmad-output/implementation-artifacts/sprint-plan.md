---
status: draft
created: '2026-11-28'
updated: '2026-11-28'
workflow: 'bmad-sprint-planning'
inputs:
  - '_bmad-output/planning-artifacts/epics.md (4 epics, 26 stories)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml (generert av sprint_plan.py 2026-11-28)'
  - '_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md (status: final, AD-1–AD-18)'
---

# Sprintplan – Sambandet v1

> Levering ca. **15.12.2026**. To sprinter på én uke og to bufferdager. Fordelingen er bestemt av Elias for gruppen 2026-11-28. Sprintstatus spores i `sprint-status.yaml`; denne filen beskriver rekkefølge, eierskap, risiko og beslutningspunkter.

## Readiness-vurdering (BMAD-gate)

**Verdikt: PASS med to forutsetninger før oppstart 30.11.** Alle 30 FR, 10 NFR, 8 C, 23 AR og 41 UX-DR er sporet til stories, epicene har ingen fremoverhenvisninger, og arkitekturen er vedtatt av gruppen (AD-1–AD-18, `status: final`, 2026-11-28).

Gjenstår før oppstart:

1. **Sebastian:** UX Finalize (inkl. F4-telleren med 5 000 tegn fra AD-12).
2. **PR til `main`** med UX, arkitektur, epics og sprintplan, slik at alle starter fra samme grunnlag.

Øvrige forutsetninger: alle har Node 24 eller 26 lokalt. Lars eier testplanen (OQ-9/OQ-10), som trengs før Story 3.10 og 4.4.

## Arbeidsregler

- Én branch per story, små commits, og PR med `bmad-code-review` av et annet gruppemedlem før merge til `main`.
- Prompter lagres og KI-bruk logges som før (`docs/ki-logg/`, `.logs/`).
- Hvis en avhengighet ikke er merget, jobber man mot porten eller med falske `/api`-svar og kobler sammen når den er merget. Det gjør parallelt arbeid mulig uten å bryte rekkefølgen i epicene.
- `npm test` og CI skal være grønne på `main` hele tiden. Ingen API-nøkkel i Git (C-4).

## Sprint 1 (30.11–06.12): grunnmur, årshjul, månedsvisning og demo-kjerne

| Person | Stories | Innhold |
|---|---|---|
| **Elias** | 1.1, 1.2, 3.1, 3.2 | Prosjektskjelett og CI, `PlanStore` og `valider()`, `testdata/demo/` med manifest og demo-svar, tekstuttrekk, demo-adapter, FR-17-behandling og FR-28-verifisering |
| **Sebastian** | 1.3, 1.4, 2.1, 2.2, 2.3 | Årshjul (F1) med kategorifordeling, månedsvisning (F2) med ISO-uker, rutenett og dagsoversikt |
| **Lars** (eier av testplanen) | 1.5, 1.6, 2.4, 2.5, 2.6 + fasit i `testdata/eval/` | F4-skjema og validering, F3-detaljer, redigering og F5-sletting; testplan; SM-3-fasit for de 3–4 testdokumentene |

**Rekkefølge og kritisk sti:**

1. **1.1 (Elias)** blokkerer alt. Mål: merget mandag 30.11 eller tirsdag 1.12.
2. **1.2 (Elias)** rett etter. Sebastian og Lars starter samtidig med falske API-svar.
3. Sebastian: 1.3 → 1.4 → 2.1 → 2.2 → 2.3. Lars: 1.5 (trenger F1 fra 1.3 for retur og melding) → 1.6 → 2.4 (trenger rutenett og dagsoversikt fra 2.2/2.3) → 2.5 → 2.6.
4. Elias: 3.1 → 3.2 (avhenger bare av Epic 1-grunnmuren).
5. Lars lager testdokumentene (innhold, fiktive) tidlig i uka, fordi 3.1 trenger dem for manifest og demo-svar.

**Sprintmål 06.12:** appen kjører lokalt fra ren klone. Årshjul og månedsvisning fungerer, og aktiviteter kan opprettes, åpnes, redigeres og slettes. Demo-kjernen gjør et testdokument om til behandlede forslag med verifiserte kildeutdrag (testet i `npm test`). Eval-fasiten er klar.

**Risiko i Sprint 1:**

- Sebastian har en sekvensiell kjede på fem stories, og Lars' 2.4 venter på slutten av den (2.2/2.3). Hvis 2.3 glipper, kan Lars starte 2.4 fra rutenettet (2.2) og legge åpning fra dagsoversikten til etterpå.
- 1.5 er den største storyen i Epic 1. Datovelgeren kan skilles ut hvis den blir for stor.

## Sprint 2 (07.12–13.12): kjerneflyten i demo-modus og KI-analyse

| Person | Stories | Innhold |
|---|---|---|
| **Elias** | 4.1, 4.2, 4.3, 4.4 + beslutningspunkt for modellvalg | Anthropic-adapter og instruksjoner, frist og nytt forsøk, prompt injection, `npm run eval` |
| **Sebastian** | 3.3, 3.4, 3.5, 3.6, 3.7, 3.8 | Opplasting (F6), gjennomgang (F7), aktiv gjennomgang på tvers av visninger, oppsummering og fullføring (F8), forkasting |
| **Lars** | 3.9, 3.10 + helhetlig testgjennomgang | README og sensorens demo-vei fra ren klone, tastatur- og tilgjengelighetssjekkliste, CI og regresjonstesting av hele kjerneflyten |

**Rekkefølge og kritisk sti:**

1. **3.3 (Sebastian)** åpner `POST /api/analyze` og F6, og både resten av Epic 3 og Elias' 4.1 venter på den. Mål: merget innen tirsdag 8.12.
2. Sebastian: 3.3 → 3.4 → 3.5 → 3.6 → 3.7 → 3.8.
3. Elias: 4.1 bygges mot `AnalysisProvider`-porten og kjernen fra 3.2 (Sprint 1) og kobles til ruten når 3.3 er merget → 4.2 → 4.4 → beslutningspunkt. 4.3 krever også F7 og fullføring (3.4, 3.7) og tas derfor sist.
4. Lars: 3.9 og 3.10 krever at 3.8 er merget. Fram til da skriver Lars sjekklisten og README-utkastet og tester stories etter hvert som de merges.

**Sprintmål 13.12:** hele kjerneflyten (UJ-1–UJ-3) fungerer i demo-modus fra ren klone, analyse med språkmodellen virker, og modellen er låst.

**Risiko i Sprint 2:**

- **Sebastian har seks stories, og 3.3 inneholder hele server-pipelinen** (AD-8: størrelse, format, tekstuttrekk, `ANALYSIS_BUSY`). Forslag: Elias tar serverdelen av 3.3 (pipelinen bygger på hans 3.1/3.2) og Sebastian F6-flaten, i samme story med to forfattere. Det reduserer også ventetiden for 4.1.
- Hvis 3.7 eller 3.8 glipper, venter både 4.3 og 3.9/3.10. Da brukes bufferen 14.12 til dette, og 4.3 kan krympes til automatiske tester med falsk leverandør.
- Epic 3 er sikkerhetsnettet: selv om Epic 4 forsinkes, kan produktet leveres og demonstreres i demo-modus (C-5).

### Beslutningspunkt etter Story 4.4: lås Claude-modellen

| | |
|---|---|
| **Når** | Rett etter at Story 4.4 er merget, senest fredag 11.12, før sluttest og levering |
| **Grunnlag** | Rapportene i `eval-rapporter/` fra `npm run eval` med minst to kandidatmodeller på alle dokumentene i `testdata/eval/` (antall kjøringer etter Lars' testplan, OQ-10) |
| **Kriterier** (arkitekturens Deferred) | Kvalitet mot fasit (SM-3), tregeste kjøring godt under 120 s (revurder over ca. 60–70 % av grensen), kostnad per analyse |
| **Hvem** | Hele gruppen (Elias, Sebastian, Lars) |
| **Resultat** | Valgt `ANTHROPIC_MODEL` skrives i arkitekturens `.memlog.md` og README, og åpent punkt 2 i `epics.md` lukkes. Ingen kodeendring er nødvendig (modellen leses fra miljøvariabel) |
| **Hvis ingen modell er god nok** | Dokumenter funnene (SM-3 setter ingen prosentgrense) og vurder `bmad-correct-course` før instruksjonene endres |

## Buffer (14.12–15.12): sluttpolering og sensortest

- C-5-test: en person utenfor gruppen kloner repoet, følger README og gjennomfører kjerneflyten i demo-modus.
- Sluttpolering av funn fra 3.10 og regresjonstesten. Ingen nye funksjoner.
- SM-1 (brukertest uten veiledning) og SM-4 (sammenligning med Excel) gjennomføres etter testplanen der tiden tillater. Ellers dokumenteres de som begrensning i refleksjonsrapporten.
- Kort retrospektiv som grunnlag for refleksjonsrapporten. Retrospektivene per epic i `sprint-status.yaml` er valgfrie.

## Arbeidsmengde per person

| Person | Sprint 1 | Sprint 2 | Totalt |
|---|---|---|---|
| Elias | 1.1, 1.2, 3.1, 3.2 | 4.1, 4.2, 4.3, 4.4 | 8 stories + modellvalg |
| Sebastian | 1.3, 1.4, 2.1, 2.2, 2.3 | 3.3, 3.4, 3.5, 3.6, 3.7, 3.8 | 11 stories |
| Lars | 1.5, 1.6, 2.4, 2.5, 2.6 | 3.9, 3.10 | 7 stories + testplan, eval-fasit og helhetlig testing |
