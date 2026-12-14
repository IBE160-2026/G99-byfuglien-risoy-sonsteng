---
status: draft
created: '2026-11-28'
updated: '2026-12-09'
workflow: 'bmad-sprint-planning'
inputs:
  - '_bmad-output/planning-artifacts/epics.md (4 epics, 28 stories etter sprint change proposal 2026-11-30)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml (generert av sprint_plan.py, sist 2026-11-30)'
  - '_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md (status: final, AD-1–AD-18)'
  - '_bmad-output/planning-artifacts/sprint-change-proposal-2026-11-30.md (godkjent av Lars Tellef Risøy)'
  - 'docs/testplan/testplan.md (v1, eier Lars Tellef Risøy)'
  - '_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02.md (administrative endringer forhåndsgodkjent av Lars Tellef Risøy 2026-12-02; lest og godkjent 2026-12-04)'
  - '_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-04.md (godkjent av Lars Tellef Risøy 2026-12-05 med endret reviewordning)'
---

# Sprintplan – Sambandet v1

> Levering ca. **15.12.2026**. To sprinter på én uke og to bufferdager. Opprinnelig fordeling bestemt av Elias for gruppen 2026-11-28. **Revidert 2026-11-30** etter konsistens- og kvalitetsanalysen; revisjonen (B1, B5, B7) er godkjent av Lars Tellef Risøy, ikke vedtatt enstemmig av gruppen, og gruppen informeres. **Revidert 2026-12-02** etter avtalt omprioritering, opplyst av Lars: Story 1.3 er flyttet fra Sebastian til Lars, og Lars kan overta flere ikke-påbegynte stories fra Sebastian etter kapasitet (sprint-change-proposal-2026-12-02.md). **Revidert 2026-12-04** med ny arbeidsfordeling og korrigerte avhengigheter, besluttet av Lars (sprint-change-proposal-2026-12-04.md); ikke registrert som gruppevedtak. Sprintstatus spores i `sprint-status.yaml`; denne filen beskriver rekkefølge, eierskap, risiko og beslutningspunkter.

> **Målplan, ikke sikker plan.** Innleveringsfristen (dato, klokkeslett og hva som leveres, inkludert refleksjonsrapporten) og hvor mye kapasitet hvert medlem har per uke er ikke avklart (A1, A2). Til de er avklart, er datoene under mål og ikke forpliktelser. Planen er justert for at hver story også krever BMAD-syklus, code review, PR-review, menneskelig godkjenning, KI-logg, testing og retting.

## Readiness-vurdering (BMAD-gate)

Forutsetningene fra 2026-11-28 er oppfylt: UX Finalize ble gjennomført 2026-11-22, og UX, arkitektur, epics og sprintplan er merget til `main` (PR #3). Story 1.1 er ferdig (PR #4). Etter korrigeringene 2026-11-30 er Implementation Readiness kjørt på nytt; resultatet står i `_bmad-output/planning-artifacts/implementation-readiness-2026-11-30.md`.

Lars Tellef Risøy eier testplanen (`docs/testplan/testplan.md`, OQ-9/OQ-10).

## Arbeidsregler

- Felles arbeidsregler står i `AGENTS.md` › Arbeidsregler for gruppen (story-syklus, Git, beslutningsnivåer).
- Én branch per story, små commits, og PR med `bmad-code-review` i egen økt, helst av et annet gruppemedlem, før merge til `main`.
- **Review (fra 2026-12-05):** Alle gruppemedlemmer kan reviewe alle andres leveranser gjennom resten av prosjektet. Reviews fordeles fortløpende etter kapasitet, kompetanse og kritisk sti, uten dobbeltarbeid eller unødvendig venting på bestemte reviewere. Kravene til uavhengig review og godkjenning beholdes.
- **Avtalte grensesnitt:** en story kan startes mot avtalte signaturer eller falske `/api`-svar i formen fra `shared/api.ts`, og ferdigstilles når avhengighetene er merget. Uferdige delleveranser merges ikke; deling skjer bare som formell oppdeling i selvstendig testbare stories (`bmad-correct-course`).
- `npm test` og CI skal være grønne på `main` hele tiden. Ingen API-nøkkel i Git (C-4).
- **Oppdelte stories (3.3a, 3.3b, 3.7a, 3.7b):** oppgi hele nøkkelen fra `sprint-status.yaml` (for eksempel `3-3a-analyse-api-med-tydelige-avvisninger`) når `bmad-build` startes. Workflowen finner ellers storyen ved å sammenligne de to første delene av nøkkelen som tall, og kan da ikke oppdatere statusen.

## Arbeidsfordeling fra 2026-12-04

Denne tabellen gjelder foran fordelingen i sprinttabellene lenger nede, som viser planen slik den var før 4.12.

| Person | Ansvar |
|---|---|
| **Lars** | Story 1.3–1.6, hele Epic 2 (2.1–2.6), 3.7a, 3.7b (overtatt 2026-12-09), 3.9 og 3.10. Testplan, testdokumenter og faglig eval-fasit. Koordinering, sprintplan og review etter kapasitet. |
| **Elias** | Story 3.1–3.3a med ferdigstilling av PR #8–#10, 3.8 (omfordelt 2026-12-09), Epic 4 (4.1–4.4), arkitektur og evalueringsverktøy. |
| **Sebastian** | Story 3.3b–3.6, UX og mikrotekster (3.7b overtatt av Lars 2026-12-09; 3.8 hos Elias etter omfordelingen 9.12). |

- Sebastian har bekreftet at 1.4 og 2.1–2.3 ikke var påbegynt da Lars overtok dem (opplyst av Lars 4.12).
- Reserveregelen fra 30.11 for 3.7a beholdes, men Elias overtar ikke pågående arbeid uten koordinering. Mål: PR senest 6.12, merget senest 8.12. 3.7a kan ikke ferdigstilles før Origin-kontrollen i PR #10 er i `main`, altså #8 → #9 → #10; Elias følger opp disse. 7.12 er et ønsket koordineringsmål for dem, ikke en avtalt frist.
- 3.8 kan omfordeles etter behov og koordinering.
- Alle gruppemedlemmer kan reviewe alle andres leveranser gjennom resten av prosjektet. Reviews fordeles fortløpende etter kapasitet, kompetanse og kritisk sti, uten dobbeltarbeid eller unødvendig venting på bestemte reviewere. Kravene til uavhengig review og godkjenning beholdes. *(2026-12-05)*
- **Epic 2:** 2.2–2.4 reviewes hver for seg på stablede brancher, men lander samlet på `main` (2.4 inn i 2.3, 2.3 inn i 2.2, så 2.2-PR-en til `main`), så ingen uferdig delleveranse merges. 2.5 og 2.6 merges deretter hver for seg; 2.5 forutsetter også 1.6.
- **Merge-rekkefølge:** Lars #13 → #14 → #17. Elias #8 → #9 → #10. Lars' kjede prioriteres når kvalitetsportene er oppfylt, men Elias' kjede venter ikke unødig hvis den blir klar først. Den som merger sist, integrerer begge endringssettene mot oppdatert `main` (særlig `App`, `shared/api.ts`, `shared/valider.ts`, `shared/grenser.ts` og `sprint-status.yaml`): både demo-merket og årvelgeren, både klientfristen og dokumentgrensene, og siste gyldige dokumenterte status for hver story beholdes.

## Avhengigheter for oppstart og ferdigstilling

| Story | Kan startes når | Kan ferdigstilles når |
|---|---|---|
| 1.3, 1.5 | Signaturene fra 1.2 er avtalt | 1.2 er merget (1.5 også 1.3) |
| 2.1 | 1.3 er merget | 1.5 er merget |
| 1.4 | 1.3 er implementert (godkjent stabling på 1.5) | 1.3 er merget |
| 2.2 | 2.1 | 2.1 er merget |
| 2.3 | 2.2 | 2.2 er merget |
| 2.4 | Grensesnittet `ApneAktivitet` er avtalt (gjort 4.12) | 2.2 og 2.3 er merget |
| 2.5, 2.6 | 2.4 | 2.4 er merget (2.5 også 1.5 og 1.6) |
| 3.1 | Minimum av testdokumenter finnes (se under) | Alle testdokumentene finnes |
| 3.3b | Formene i `shared/api.ts` finnes | 1.5, 2.1 og 3.3a er merget |
| 3.5 | 1.6 er merget | 3.4 er merget |
| 3.7b | Formene i `shared/api.ts` finnes | 1.3, 3.6 og 3.7a er merget |
| 3.8 | – | 3.6 er merget |
| 3.9 (C-5) | README-utkast | 3.7b er merget |

## Sprint 1 (30.11–06.12): grunnmur, årshjul, månedsvisning og demo-kjerne

| Person | Stories og oppgaver |
|---|---|
| **Elias** | 1.2 (ferdig, PR #5), oppfølging av `tellTegn`, 3.1, 3.2, **3.3a** (serverdelen av analysen, flyttet fra Sebastians Sprint 2) |
| **Sebastian** | 1.4, 2.1, 2.2, 2.3, så lenge de ikke er overtatt etter «Overtakelse etter kapasitet». |
| **Lars** | I prioritert rekkefølge: (1) ferdigstille planleggingsrevisjonen (dokumenter, Implementation Readiness, PR); (2) **minimum av testdokumenter tir 1.12** (én .docx og én tekstbasert PDF med aktiviteter, den skannede PDF-en og dekningsmatrisen), resten tor 3.12; (3) parametrene i testplanen (testmengde for NFR-6, `--runs`) og eval-fasitens format med Elias ons 2.12; (4) **1.3** (overtatt 2.12; felles tilstand i `App` og plassene i toppfeltet avtales med Elias), 1.5 del B og 1.6; (5) eval-fasit innen 6.12; (6) 2.4, 2.5 og 2.6. **3.7a:** Lars eier storyen (opplyst 2.12); den venter på avklaring av API-kontrakten og er en forutsetning for 3.7b. |

### Overtakelse etter kapasitet (fra 2.12)

Bare Story 1.3 er avtalt overført. Lars kan i tillegg overta ikke-påbegynte stories fra Sebastian. Veiledende rekkefølge etter hva som frigjør mest på kritisk sti: **1.4, 2.1, 2.2, 2.3**, deretter 3.3b–3.7b. En story regnes som overtatt først når Sebastian er informert og overtakelsen er ført her. Inntil da står den hos Sebastian. En spesifikasjon som Lars lager på forhånd, er ikke en overtakelse.

| Story | Overtatt av Lars |
|---|---|
| 1.3 | 2026-12-02 (avtalt) |
| 1.4, 2.1–2.3 | 2026-12-04 (opplyst av Lars; Sebastian har bekreftet at de ikke var påbegynt) |
| 3.7b | 2026-12-09. Lars Tellef Risøy besluttet overtakelsen 2026-12-09 for å sikre kritisk sti. Sebastian Byfuglien godkjente fordelingen (3.7a, 3.7b, 3.9 og 3.10 hos Lars; 3.3b–3.6 hos Sebastian; Epic 4 og 3.8 hos Elias) i kommentar på PR #45, 2026-12-09 kl. 18:25 UTC: <https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng/pull/45#issuecomment-7561505028>. Ført her av Lars' beslutning; se `sprint-change-proposal-2026-12-09-omfordeling-3-7b.md` (på `feat/3-7b-oppsummering-og-fullforing`, PR #54). |

**Kontrollpunkt fre 4.12:** er 1.3 og 2.4–2.6 i rute, og hvilke stories utover 1.3 overtar Lars faktisk? Er 2.4–2.6 ikke i rute, avgjøres det om 2.6 flyttes til Elias i Sprint 2, fordi SM-1 (UJ-2) trenger redigering og sletting senest 14.12. 3.7a: er API-kontrakten avklart slik at den kan merges senest tir 8.12 og 3.7b ferdigstilles 10.–11.12? Lars eier 3.7a. Reserveregelen fra 30.11 beholdes (Lars 3.12): er 3.7a ikke startet av Lars, eier Elias den og leverer den i Sprint 2, merget senest tir 8.12 slik at 3.7b kan ferdigstilles 10.–11.12.

**Sprintmål 06.12:** appen kjører lokalt fra ren klone. Årshjul og månedsvisning fungerer, og aktiviteter kan opprettes (og helst åpnes, redigeres og slettes). Demo-kjernen og analyse-API-et gjør et testdokument om til behandlede forslag med verifiserte kildeutdrag (testet i `npm test`). Testdokumentene og eval-fasiten er klare.

**Risiko i Sprint 1:**

- Lars har planleggings- og testarbeid i tillegg til stories, og fra 2.12 også 1.3; prioriteringsrekkefølgen over avgjør hva som skyves.
- 1.3 var ikke påbegynt 2.12 og blokkerer ferdigstillingen av 1.5 og oppstarten av 2.1. Sprintmålet 06.12 er i fare.
- Alle Lars' PR-er må godkjennes av et annet gruppemedlem; reviewkapasiteten må avklares.
- 2.3 er ikke på C-5-stien, men er ikke uten følger: 2.4 kan ikke ferdigstilles før 2.3 er merget, og 2.5 og 2.6 bygger på 2.4. Glir 2.3, glir redigering og sletting (SM-1). *(Rettet 2026-12-04.)*
- 1.5 er den største storyen i Epic 1 (egen datovelger, felles modal og mekanismen for lagringsutfall).

## Sprint 2 (07.12–13.12): kjerneflyten i demo-modus og KI-analyse

| Person | Stories og oppgaver |
|---|---|
| **Elias** | 3.7a først hvis Lars ikke har startet den (reserveregelen fra 30.11, merget senest tir 8.12), deretter 4.1 → 4.2 → 4.4 → modellvalg senest fre 11.12 → 4.3. 3.8 hvis 4.4 er ferdig før 10.12. |
| **Sebastian** | 3.3b → 3.4 → 3.5 → 3.6; **3.7b er overtatt av Lars 2026-12-09** (se «Overtakelse etter kapasitet»); 3.8 hvis Elias ikke tar den. |
| **Lars** (begrenset kapasitet) | Eventuelle rester av Lars' stories fra Sprint 1, 3.7a og **3.7b (overtatt 2026-12-09, mål merget 10.–11.12 etter 3.6)**, ellers oppgaver ingen andre er avhengige av: tekst til sjekklisten i 3.10, README-utkast til 3.9, materiell til SM-1 og SM-4 (oppgaver, Excel-mal, fasit), avtale med eksterne deltakere. |

**Kontrollpunkt ons 9.12:** omprioritering etter prioriteringen ved tidsnød under.

**Sprintmål 13.12:** hele kjerneflyten (UJ-1–UJ-3) fungerer i demo-modus fra ren klone, første eksterne C-5-test er gjennomført, analyse med språkmodellen virker, og modellen er låst.

**Risiko i Sprint 2:**

- Sebastians kjede 3.3b → 3.7b er kritisk sti for C-5. Glipper Epic 2, startes 3.3b likevel mot F1, og koblingene i F2 legges til etterpå.
- Hvis 3.7b glipper, flyttes C-5 til 13.12 og rettingene til 14.12.
- Epic 3 er sikkerhetsnettet: selv om Epic 4 forsinkes, kan produktet leveres og demonstreres i demo-modus (C-5).

### Kritisk sti

```
testdok-minimum (Lars 1.12) → 3.1 → 3.2 → 3.3a (Elias 6.12) ─┐
1.2 (Elias) → 1.3 (Lars) → 2.1 → 2.2 → 2.3 (Lars) ┼→ 3.3b → 3.4 → 3.5 → 3.6 (Sebastian) → 3.7b (Lars, overtatt 9.12; 10.–11.12)
1.3 → 1.5 del B → 1.6 (Lars) ─────────────────────────────────┘      → C-5 (12.–13.12) → retting (14.12) → levering
Epic 4: 3.3a → 4.1 → 4.2 → 4.4 (+ eval-fasit fra Lars 6.12) → modellvalg 11.12 → SM-3-vurdering (Lars 13.–14.12)
```

### Fellesfiler og eierskap

| Fil eller område | Eier | Regel |
|---|---|---|
| `shared/feilkoder.ts`, `shared/api.ts` | Elias | Bare tillegg; endringer i eksisterende former avtales |
| `shared/dato.ts` | Elias | `tolkVisningsdato` og visningsformatet i `valider()` lages av Lars i 1.5; ISO-ukeberegningen i 2.1 (heltall, godkjent av Lars 4.12) |
| `client/App.tsx` (felles tilstand), toppfeltet | Lars (følger Story 1.3) | Formen på tilstanden fastsettes i spesifikasjonen for 1.3 og deles med dem som bygger mot den |
| Modal, meldingsstripe, feltkomponenter, modulen for lagringsutfall | Lars | Gjenbrukes i 2.x og 3.x |
| `server/http/app.ts`, `server/main.ts` | Elias | Én linje per rute; små PR-er |

### Beslutningspunkt etter Story 4.4: lås Claude-modellen

| | |
|---|---|
| **Når** | Rett etter at Story 4.4 er merget, senest fredag 11.12, før sluttest og levering |
| **Grunnlag** | Rapportene i `eval-rapporter/` fra `npm run eval` med minst to kandidatmodeller på alle dokumentene i `testdata/eval/` (antall kjøringer etter testplanen, OQ-10) |
| **Kriterier** (arkitekturens Deferred) | Kvalitet mot fasit (SM-3), tregeste kjøring godt under 120 s (revurder over ca. 60–70 % av grensen), kostnad per analyse |
| **Hvem** | Hele gruppen (Elias, Sebastian, Lars) |
| **Resultat** | Valgt `ANTHROPIC_MODEL` skrives i arkitekturens `.memlog.md` og README, og åpent punkt 2 i `epics.md` lukkes. Ingen kodeendring er nødvendig (modellen leses fra miljøvariabel) |
| **Hvis ingen modell er god nok** | Dokumenter funnene (SM-3 setter ingen prosentgrense) og vurder `bmad-correct-course` før instruksjonene endres |

## Test- og avslutningsaktiviteter (testplanen)

| Når | Aktivitet | Ansvar |
|---|---|---|
| Sprint 1 og etter 3.7b | Intern C-5-prøve fra ren klone på Windows med Edge | Lars |
| 12.–13.12 | Første eksterne C-5-test (krever 3.7b merget og README-utkast) | Lars (eller den som er tilgjengelig 12.12) |
| 14.12 | Rettinger fra C-5; SM-1 (MVP-kriterium) og SM-4, helst med en annen deltaker enn i C-5 | Lars, gruppen |
| 13.–15.12 | Gjennomføring av 3.10, SM-2-kryssliste og regresjon, SM-3-vurdering | Lars |
| Etter avklaring av A1 | Refleksjonsrapport og kort retrospektiv | Gruppen |

C-5 og SM-1 dokumenteres hver for seg. Er samme person med i begge, gjennomføres SM-1 først, og læringseffekten føres som begrensning.

## Prioritering ved tidsnød

Prioriteringen kutter ikke vedtatte krav. Nivå 1 kan bare reduseres med et PRD-vedtak via `bmad-correct-course`.

1. **Nødvendig (kuttes ikke):** alle FR implementert og verifisert; NFR-1–NFR-10 etterprøvd (blant annet atomisk lagring, robusthet, tidsgrense, manuell tastaturkontroll og kontrastmåling, Edge og Chrome med stikkprøver i Firefox og Safari etter AD-12, storskjerm i 1920 × 1080, NFR-9-dokumentet og de automatiske sikkerhetstestene); C-1–C-8 inkludert ekstern C-5-test; SM-1, SM-2 og SM-3; SM-4 gjennomføres; BMADs kvalitetsporter (story-syklus, code review, grønn CI, menneskelig godkjenning, KI-logg).
2. **Supplerende testdybde (kan reduseres; reduksjonen dokumenteres):** eval-kjøringer og modeller utover minimum i testplanen, test på ekte projektor, manuell kjøring av NFR-9-dokumentet mot ekte språkmodell (4.3), SM-4 med flere deltakere eller balansert rekkefølge, klassifiseringstesten fra UX.
3. **Valgfritt:** Playwright, ESLint, retrospektiv per epic, at Lars (og ikke Elias) eier 3.7a, språkvask av [FORELØPIG] mikrotekst utover det som trengs, rydding i mekaniske PRD-punkter.

## Buffer (14.12–15.12): sluttpolering og sensortest

- Rettinger fra C-5 og regresjonstesten. Ingen nye funksjoner.
- SM-1 og SM-4 (planlagt 14.12), SM-2-kryssliste ferdigstilles.
- Kort retrospektiv som grunnlag for refleksjonsrapporten. Retrospektivene per epic i `sprint-status.yaml` er valgfrie.

## Arbeidsmengde per person (målplan, fra 4.12)

| Person | Stories | Annet |
|---|---|---|
| Elias | 1.2 (ferdig), 3.1, 3.2, 3.3a, 3.8, 4.1–4.4 | Arkitektur, evalueringsverktøy, modellvalg |
| Sebastian | 3.3b, 3.4, 3.5, 3.6 | UX og mikrotekster |
| Lars | 1.3–1.6, 2.1–2.6, 3.7a, 3.7b, 3.9, 3.10 | Testplan, testdokumenter, eval-fasit (innen 6.12), testaktiviteter og koordinering |

## Gjenstående avklaringer

- **A1:** innleveringsfrist og hva som leveres.
- **A2:** kapasitet per person per uke.
- **G3:** beskyttelse av `main` (PR, godkjenning fra et annet medlem, grønn CI) er ønsket praksis, men krever administratortilgang til repoet, som Lars ikke har. Registrert som gjenstående tiltak.
- Testplanparametrene er fastsatt av Lars (testmengde for NFR-6 2026-12-02/04, `--runs` = 5 2026-12-04; se testplanen §3).
- `tellTegn` i `shared/tekst.ts` tilpasses `rensTekst`-regelen før Story 1.6 ferdigstilles (Elias; Story 1.2 ble merget før presiseringen). **Løst 2026-12-01 i PR #7.**
