# Sprint Change Proposal 2026-12-05: årsskiftekriteriet og kildefeil i eval-fasiten

- **Utløser:** Story 3.1, avvik A og B i `testdata/README.md` (PR #8)
- **Modus:** batch, avgrenset
- **Godkjent av:** Lars Tellef Risøy 2026-12-05 (eier av testplanen; ikke enstemmig gruppevedtak, gruppen informeres)
- **Omfang:** Minor (direkte justering av dokumentasjon; ingen kode, testdokumenter eller demo-svar endres)

## 1. Problem

- **A:** Akseptansekriteriet i Story 3.1 oppga årsskifteperioden 30.12.2026–02.01.2027. TEST-02 har 28.12.2026–08.01.2027. Et demo-svar med kriteriets datoer ville ikke stemt med kildeutdraget.
- **B:** Kriteriet sa at tilfellene som gir *ugyldig* i F7, ikke hører til eval-fasiten. TEST-04 har en omvendt datoperiode (rydd og vask 02.–01.06.2027) i selve kildedokumentet.

## 2. Konsekvensanalyse

| Område | Vurdering |
|---|---|
| Epic og stories | Story 3.1 (ett akseptansekriterium) og åpent punkt 7 i `epics.md`. Story 4.4 bruker presiseringen når fasitformatet og matchingregelen fastsettes |
| PRD og UX | Ingen endring identifisert |
| Arkitektur | Ingen endring i AD-11 eller spineteksten. AD-11 sier at `testdata/eval/` er det dokumentet faktisk sier; «bevisste kanttilfeller» leses som dem som er introdusert i demo-svarene (punkt 5) |
| Kode og tester | Ingen. Øvrige eksempler med 30.12.2026–02.01.2027 i `epics.md` er konstruerte testdata for andre stories og endres ikke |
| MVP og plan | Uendret |

## 3. Valgt løsning

Direkte justering. Testdokumentet beholdes. Tilbakerulling og endring av MVP er ikke aktuelt.

## 4. Endringer

| Fil | Før | Etter |
|---|---|---|
| `epics.md`, Story 3.1 | Årsskifte 30.12.2026–02.01.2027 | 28.12.2026–08.01.2027, slik TEST-02 angir den |
| `epics.md`, Story 3.1 | Tilfeller som gir *ugyldig*, hører ikke til eval-fasiten | Kunstig introduserte kanttilfeller hører ikke til; relevante feil i kildedokumentet inngår |
| `epics.md`, åpent punkt 7 | Gruppevedtaket 2026-11-28 | Samme, med presiseringen |
| `testdata/README.md` | Avvik A og B åpne, tilfelle 4 «Delvis» | Avklart, tilfelle 4 «I teksten» |
| `docs/testplan/testplan.md` | Skiller demo-svar og fasit | Nytt punkt om feil i kildedokumentene |

Punkt B presiserer gruppevedtaket 2026-11-28. Eval-fasitens uavhengighet er uendret: den skrives fra dokumentene, aldri fra demo-svarene. Denne gjennomgangen har ikke lest `testdata/eval/`.

## 5. Overlevering

- **Elias Wahlquist Sønsteng (arkitektur):** orienteres om presiseringen. «Bevisste kanttilfeller» i AD-11 leses som dem som er introdusert i demo-svarene; feil som står i kildedokumentet, er en del av det dokumentet faktisk sier. Ingen AD er endret, og ny godkjenning innhentes ikke.
- **Lars Tellef Risøy:** føre TEST-04-perioden i eval-fasiten, uavhengig av demo-svarene.
- **Merk:** PR #18 endrer samme avsnitt i testplanen, og PR #19 berører `epics.md` og `testdata/README.md`. Presiseringen må bevares ved flettingen.

## Sjekkliste (avgrenset)

Workflowen `bmad-correct-course` ble startet i batch-modus. Sjekklisten er vurdert i avgrenset form; `checklist.md` er ikke gjennomgått punkt for punkt.

Utløser og bevis [x] · epics og stories [x] · PRD [N/A] · arkitektur [x] ingen AD-endring, Elias orienteres · UX [N/A] · testdokumentasjon [x] · sprintplan [N/A] · godkjenning [x] Lars 2026-12-05

## Tillegg 2026-12-05: ordlydsgodkjenningen flyttes fra Story 3.3a til 3.3b

- **Status:** Godkjent av Lars Tellef Risøy 2026-12-05, inkludert kriteriet om at vedtatt ordlyd innarbeides i koden i Story 3.3b.
- **Modus:** batch. Utarbeidet i etterkant: endringene i punkt 4 var allerede committet og pushet (`c6dbce5`) før tillegget ble skrevet.

### 1. Sak

Story 3.3a hadde en manuell oppgave: Sebastian godkjenner ordlyden [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED` og de to 403-meldingene. Den var ikke utført da PR #10 ellers var klar, og re-reviewen 5.12 førte den som gjenstående kvalitetsport. Kategori: utsatt manuell leveranse; ingen av sjekklistens typer passer presist.

Beslutningsnivå: en forpliktelse flyttes mellom to stories, og Story 3.3b får et nytt akseptansekriterium. Det vurderes som vesentlig endring etter AGENTS.md («fordeling eller avhengigheter mellom stories»), selv om ordlyden i seg selv er en presisering.

**Kilde for godkjenningen:** Lars Tellef Risøy meddelte 2026-12-05 at Elias Wahlquist Sønsteng og Sebastian Byfuglien har godkjent utsettelsen. Det er ikke funnet skriftlig godkjenning fra dem i PR #8–10.

### 2. Konsekvenser

| Område | Konsekvens |
|---|---|
| Epic 3 | Kan fullføres som planlagt |
| Story 3.3a | Ordlydsgodkjenningen inngår ikke lenger; automatiske akseptansekriterier er uendret |
| Story 3.3b | Nytt manuelt akseptansekriterium; avhengigheter uendret |
| Epic 4 | Story 4.2 gjenbruker den samordnede `MODEL_NOT_CONFIGURED`-meldingen; teksten er foreløpig til 3.3b har avklart den |
| PRD og MVP | Uendret |
| Arkitektur | Ingen AD eller feilkode endres |
| UX | Spinene endres ikke. Tekstene står som [FORELØPIG]; Sebastian eier avklaringen |
| Øvrig | Spec 3.3a, `deferred-work.md`, `issues.md` og åpent punkt 5. Ingen kode, tester eller CI endres nå |

### 3. Valgt løsning

Direkte justering (lav innsats, lav risiko). Risikoen er at foreløpige meldinger ligger på `main` til 3.3b er ferdig. Tilbakerulling er ikke aktuelt, siden meldingene virker og bare mangler godkjenning. MVP-gjennomgang trengs ikke.

### 4. Endringer

| Fil | Før | Etter |
|---|---|---|
| Spec 3.3a | Åpen oppgave: Sebastian godkjenner ordlyden | Overført til 3.3b; beslutningen i Spec Change Log |
| `epics.md`, Story 3.3b | Ingen kriterium for ordlyden | Sebastian godkjenner eller endrer ordlyden (manuelt, resultatet noteres), og vedtatt ordlyd innarbeides i koden |
| `epics.md`, åpent punkt 5 | Meldingene er [FORELØPIG] | Samme, med flyttingen notert |
| `deferred-work.md` | Ingen oppføring | Åpen oppføring for 3.3b |
| `issues.md` | Utsettelse foreslått, ikke forankret | Oppgaven følger 3.3b |

Kravet «vedtatt ordlyd innarbeides i koden» er foreslått av KI-agenten og går ut over den meddelte godkjenningen av utsettelsen. Lars har godkjent det 2026-12-05.

### 5. Overlevering

Omfang: moderat (backlogjustering). Utvikler for Story 3.3b tar med kriteriet; Sebastian godkjenner ordlyden. Ferdig når kriteriet er verifisert i 3.3b. PR #19 endrer også `epics.md`, og kriteriet må bevares ved flettingen.

### Sjekkliste

| Punkt | Status |
|---|---|
| 1.1–1.3 utløser, problem, bevis | [x] |
| 2.1–2.3 epics og framtidige stories | [x] |
| 2.4–2.5 nye eller utgåtte epics, rekkefølge | [N/A] |
| 3.1, 3.3, 3.4 PRD, UX, øvrige artefakter | [x] |
| 3.2 arkitektur | [N/A] |
| 4.1 direkte justering | Gjennomførbar |
| 4.2–4.3 tilbakerulling, MVP-gjennomgang | Ikke gjennomførbar / ikke nødvendig |
| 4.4, 5.1–5.5, 6.1–6.2 | [x] |
| 6.3 eksplisitt godkjenning | [x] Lars Tellef Risøy 2026-12-05 |
| 6.4 `sprint-status.yaml` | [N/A] ingen epics eller stories lagt til, fjernet eller omnummerert |
| 6.5 neste steg bekreftet | [x] commit og push på PR #10; ordlyden følges opp i Story 3.3b |
