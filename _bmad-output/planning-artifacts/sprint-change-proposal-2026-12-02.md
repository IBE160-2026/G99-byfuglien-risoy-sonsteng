---
workflow: bmad-correct-course
mode: batch
created: '2026-12-02'
status: approved
approved_by: 'Forhåndsgodkjent av Lars Tellef Risøy 2026-12-02 i arbeidsoppdraget, avgrenset til nødvendige administrative planendringer som direkte følger av omprioriteringen. Lest og godkjent av Lars Tellef Risøy 2026-12-04 (avsnitt 7).'
trigger: 'Avtalt omprioritering av arbeidsfordelingen (Lars Tellef Risøy, 2026-12-02)'
---

# Sprint Change Proposal – omprioritering av arbeidsfordelingen 2026-12-02

## 1. Sammendrag av problemet

**Utløser:** Lars Tellef Risøy opplyste 2026-12-02 at gruppen er blitt enig om å omprioritere arbeidsfordelingen:

- Sebastian Byfuglien har bekreftet at implementeringen av Sebastians stories ennå ikke er påbegynt.
- Lars overtar Story 1.3.
- Lars ønsker å overta så mange av Sebastians øvrige stories som Lars har kapasitet til denne uken.
- Lars beholder eierskapet til Story 3.7a, som fortsatt venter på avklaring av API-kontrakten.

**Type:** Endring i fordeling mellom stories (vesentlig endring etter `AGENTS.md` › Beslutningsnivåer). Ingen kravendring.

**Problem:** Story 1.3 blokkerer ferdigstillingen av 1.5 (og dermed 1.6) og oppstarten av 2.1, og står først på kritisk sti. Den var ikke påbegynt 2026-12-02.

**Kontroll 2026-12-02:** `git fetch --all`. Ingen remote-branch eller PR finnes for Story 1.3, 1.4, 2.1–2.3 eller 3.3b–3.7b. Sprintstatus for dem er `backlog`.

## 2. Konsekvensanalyse

| Område | Påvirkning |
|---|---|
| Epics og stories | Ingen story legges til, fjernes, deles eller endres. Akseptansekriteriene i `epics.md` er uendret. |
| PRD, arkitektur, UX | Ingen endring. Sebastian beholder fagansvaret for UX etter `AGENTS.md`. |
| Sprintplan | Eierskap, kritisk sti, fellesfiler, kontrollpunkter, risiko og arbeidsmengde oppdateres. |
| Sprintstatus | Ingen endring; statusene settes av workflowene. |
| Kode | Ingen. |

### Sjekkliste (`checklist.md`)

| Del | Resultat |
|---|---|
| 1 Utløser og kontekst | [x] Avtalt omprioritering; ingen enkelt story har avdekket en feil. |
| 2 Epic-konsekvens | [x] Epicene kan fullføres som planlagt; rekkefølgen mellom dem er uendret. |
| 3 Artefaktkonflikter | [N/A] PRD, arkitektur og UX berøres ikke. |
| 4 Vei videre | [x] Direkte justering av sprintplanen. Tilbakerulling og MVP-gjennomgang er ikke aktuelt. |
| 5 Forslaget | [x] Dette dokumentet. |
| 6 Godkjenning og overlevering | [!] Forhåndsgodkjenningen dekker de administrative endringene. Punktene i avsnitt 5 gjenstår. |

## 3. Anbefalt tilnærming

**Direkte justering.** Story 1.3 flyttes til Lars. Øvrige stories står hos Sebastian til de faktisk overtas, slik at planen ikke beskriver en omfordeling som ikke er avtalt.

- **Omfang:** moderat (omfordeling i backloggen).
- **Risiko:** Lars får flere stories samtidig med testplan, testdokumenter, eval-fasit og testaktiviteter. Alle Lars' PR-er må godkjennes av et annet gruppemedlem.
- **Tidslinje:** datoene er fortsatt mål (A1 og A2 er uavklarte). Sprintmålet 06.12 er i fare uavhengig av omfordelingen, fordi 1.3 ikke var startet 2.12.

## 4. Detaljerte endringer

Alle gjelder `_bmad-output/implementation-artifacts/sprint-plan.md`.

| Avsnitt | Før | Etter |
|---|---|---|
| Innledning | Revidert 2026-11-30 | Revidert også 2026-12-02, med henvisning hit |
| Sprint 1, Sebastian | 1.3, 1.4, 2.1, 2.2, 2.3 | 1.4, 2.1, 2.2, 2.3, inntil de eventuelt overtas |
| Sprint 1, Lars | 1.5, 1.6, 2.4–2.6, opsjon på 3.7a | 1.3 først, deretter 1.5 del B, 1.6 og 2.4–2.6; eier av 3.7a |
| Ny tabell «Overtakelse etter kapasitet» | – | Veiledende rekkefølge og regel for når en story regnes som overtatt |
| Kontrollpunkt fre 4.12 | 2.4–2.6; 3.7a til Elias hvis ikke startet | Tilføyd 1.3 og avklaring av hvilke stories Lars faktisk overtar; 3.7a: status for API-kontrakten |
| Kritisk sti | 1.3 → 2.3 (Sebastian) | 1.3 (Lars) først; 2.1–2.3 hos Sebastian eller den som overtar |
| Fellesfiler | `App.tsx` og toppfeltet: Sebastian | Lars (følger Story 1.3) |
| Risiko og arbeidsmengde | – | Oppdatert for Lars og reviewkapasitet |
| Prioritering ved tidsnød, nivå 3 | «at Lars (og ikke Elias) eier 3.7a» | Uendret |

## 5. Overlevering og gjenstående

| Hvem | Hva |
|---|---|
| Lars | Informere gruppen om endringene i planen. Informere Sebastian før arbeid på en story utover 1.3 starter. |
| Lars og gruppen | Avklare hvem som reviewer Lars' PR-er, og om regelen for review 7.–12.12 fortsatt holder. |
| Lars og Elias | Avklare API-kontrakten for 3.7a. Regelen fra 2026-11-30 om at Elias overtar 3.7a hvis den ikke er startet 4.12, må bekreftes eller oppheves. |
| Sebastian | UX-godkjenning av [FORELØPIG] mikrotekst er uendret Sebastians fagansvar. |

**Suksesskriterium:** sprintplanen viser hvem som arbeider med hva, ingen story har to aktive eiere, og ingen krav er endret.

## 6. Tillegg 2026-12-03: reserveregelen for 3.7a

Etter review av PR #12 besluttet Lars 3.12 å beholde reserveregelen fra 2026-11-30, uten å endre sitt nåværende eierskap av 3.7a. Det erstatter punktet i avsnitt 5 om at regelen må bekreftes eller oppheves, og beskrivelsen av kontrollpunktet 4.12 i avsnitt 4. `sprint-plan.md` er oppdatert tilsvarende.

## 7. Tillegg 2026-12-04: gjennomlesing og godkjenning

Lars Tellef Risøy har 2026-12-04 lest dette dokumentet og godkjent det: «Jeg godkjenner sprint-change-proposal-2026-12-02.md etter gjennomlesing. Registrer godkjenningen med faktisk dato.» Før denne datoen forelå bare forhåndsgodkjenningen fra 2026-12-02; ingen tidligere gjennomlesing er registrert her. Godkjenningen er Lars' egen, ikke et gruppevedtak. Senere endringer i arbeidsfordelingen (2026-12-04) føres i et eget endringsforslag.
