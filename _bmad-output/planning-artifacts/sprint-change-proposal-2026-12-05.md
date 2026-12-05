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
