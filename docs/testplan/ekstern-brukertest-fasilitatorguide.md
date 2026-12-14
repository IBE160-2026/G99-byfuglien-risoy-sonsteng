# Ekstern brukertest: C-5, SM-1 og SM-4

Gjennomføringsoppskrift for testplanens avsnitt 4–6. Bygger på Elias' utkast (`08d3e32`), omarbeidet 13.12. **Ingen av testene er gjennomført** (kontrollert 13.12 mot alle brancher og PR-er). Guiden endrer ingen krav; testplanen gjelder ved avvik.

## 0. Før første økt

1. **Applikasjonsversjon:** siste `main` etter at README (#30/#74), FR-20-rettingen (#78) og eventuelt Story 3.11 (#64) er merget, med grønn CI. Noter SHA i hvert skjema. C-5 kan ikke tas på `main` slik den sto 13.12 (`905caa9`), fordi README der mangler kloningssteget og beskriver en eldre app.
2. Testplaneieren leser og godkjenner [sm1-oppgaver.md](sm1-oppgaver.md), [sm4-sammenligning.md](sm4-sammenligning.md) og telleregelen i [sm4-fasit-ark.md](sm4-fasit-ark.md).
3. Deltakerne har ikke vært med på utviklingen, får vite at appen testes (ikke de), og oppgis bare som «Deltaker 1/2». Ingen opptak uten skriftlig samtykke.

## Ansvar (besluttet av Lars 13.12.2026, oppdatert samme kveld)

| Test | Ansvarlig | Filer | Krav til testperson |
| --- | --- | --- | --- |
| SM-1 | Sebastian (gjennomføring), Elias (dokumentasjon) | sm1-oppgaver.md og TEST-02 | Minst én som ikke har vært med på utviklingen (PRD §9, SM-1) |
| SM-4 | Sebastian (gjennomføring og dokumentasjon) | sm4-sammenligning.md, sm4-fasit-ark.md, sm4-excel-mal.csv, TEST-01 og TEST-03 | Samme person gjør begge metodene. Bruk helst en som ikke kjenner fasiten |
| C-5 | Elias | Avsnitt 4 her og skjemaet i docs/etterproving/c5-demo-fra-ren-klone.md (#30) | Person utenfor gruppen (PRD C-5) |

Ansvarlig organiserer, observerer og fører resultatet.

## 1. Hvilke filer

| Test | Deltakeren får | Observatøren bruker | Føres i |
| --- | --- | --- | --- |
| C-5 | Lenken til repoet, ingenting annet | Avsnitt 4 i denne guiden | `docs/etterproving/c5-demo-fra-ren-klone.md` (skjemaet der, fra #30) |
| SM-1 | «Oppgaver til deltakeren» og TEST-02 (PDF) | «Til observatøren» med forventet resultat | Tabellene nederst i sm1-oppgaver, kopiert til `sm1-resultat-<dato>.md` |
| SM-4 | «Oppgavetekst til deltakeren», Excel-malen, TEST-01 og TEST-03 | Fasitarket | Tabellen i sm4-sammenligning, kopiert til `sm4-resultat-<dato>.md` |

Deltakeren skal ikke se observatørdelene, fasitarket eller `testdata/eval/`.

## 2. Anbefalt: to eksterne personer

| Rekkefølge | Person | Test | Maskin | Omtrent |
| --- | --- | --- | --- | --- |
| 1 | Person 1 | C-5 | Deltakerens (uten gruppens nøkler) | 20–30 min |
| 2 | Person 2 | SM-1 | Observatørens, appen startet | 30 min |
| 3 | Person 1 | SM-4: Excel (TEST-01), så appen (TEST-03) | Samme som C-5 | 45–90 min |
| 4 | Person 2 | SM-4: appen (TEST-01), så Excel (TEST-03) | Observatørens | 45–90 min |

Testplanen ber om at SM-1 helst gjøres av en annen enn C-5. Har det kommet rettinger etter C-5, noteres ny SHA før SM-1.

## 3. Alternativ: én ekstern person

SM-1 (observatørens maskin) → C-5 (deltakerens maskin) → SM-4. Testplanen §5 krever rekkefølgen SM-1 før C-5. Læringseffekten føres som begrensning i både C-5 og SM-4. Ta 5–10 minutter pause mellom hver.

## 4. C-5 (observatøren)

Si bare: «Her er repoet. Få appen i gang ved å følge README, last opp ett av testdokumentene og få en aktivitet inn i årshjulet.» Ikke les opp kommandoer og ikke hjelp. Mangler Node på maskinen, er det et steg README skal forklare: noter det. Hjelper du likevel, føres det steget som ikke bestått. Noter feilmeldinger ordrett og tiden fra `git clone` til første sidevisning.

**Bestått når** alle ni stegene i C-5-skjemaet er gjennomført ved bare å følge README.

## 5. SM-1 og SM-4

Følg de to dokumentene. Se dem for oppstartskommando, forventet resultat, tidtaking og vurderingskriterier.

## 6. Etter økten

- Før resultatene samme dag, fakta før tolkning. Observatøren fører selv; KI-agenter fyller ikke inn resultater.
- Ikke gjennomført test føres som «ikke gjennomført» med grunn.
- Funn rettes ikke uten beslutning (funksjonsfrys); de føres som kjente begrensninger eller v2.
