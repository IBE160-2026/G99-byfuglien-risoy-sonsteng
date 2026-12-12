# SM-4: sammenligning med Excel

**Utkast 2026-12-08 (KI-assistert), ikke godkjent av testplaneieren.** Testplanen avsnitt 6. Planlagt 14.12. 3.7b er merget (11.12, #58); gjennomgang og fullføring i appen finnes. Fasit: `testdata/eval/` (TEST-01 og TEST-03, fasit v0.3).

## Oppgavetekst til deltakeren

Lag en aktivitetsplan fra ordren du får. Planen skal ha én rad eller aktivitet for hver ting troppen skal gjøre eller rekke, med **tittel, startdato, sluttdato, kategori, ansvarlig** og eventuelle merknader. Si fra når du mener planen er ferdig og riktig.

- Excel: bruk malen `sm4-excel-mal.csv`.
- Appen: last opp ordren, kontroller forslagene, rett det som er feil, og fullfør.

## Gjennomføring

- Samme person gjør begge metodene. Rekkefølgen varieres mellom deltakere.
- Ved én deltaker: to mest mulig likeverdige dokumenter, ett per metode. **Forslag:** `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` og `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx` (begge .docx; demo-svarene gir 12 forslag hver). Testplaneieren avgjør.
- Appen kjøres i demo-modus mot en tom planfil. Dermed måles gjennomgangen, ikke ventetiden på en språkmodell. Det føres som begrensning.
- Tiden starter når dokumentet åpnes og stopper når deltakeren sier planen er ferdig.
- Feil telles etterpå mot den faglige fasiten (versjon 0.3), likt for begge metodene: manglende aktivitet, aktivitet som ikke hører hjemme, duplikat, og feil verdi i dato, kategori eller ansvarlig (én feil per felt).

## Registrering

| Deltaker | Rekkefølge | Metode | Dokument | Tid (min:sek) | Manglende | Overflødige | Duplikater | Feil felt | Merknad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | Excel | | | | | | | |
| 1 | | Appen | | | | | | | |

**Hypotese (ikke terskel):** kortere tid i appen enn i Excel, uten flere feil. Motsatt resultat rapporteres og analyseres.

## Begrensninger som alltid føres

Antall deltakere, læringseffekt, ulike dokumenter per metode, og at demo-svarene er forhåndsdefinerte (sier ingenting om språkmodellens kvalitet; den måles i SM-3).
