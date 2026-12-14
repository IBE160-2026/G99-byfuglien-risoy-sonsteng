# SM-4: sammenligning med Excel

Testplanen avsnitt 6. **Klart til bruk; ikke gjennomført.** KI-assistert materiell. Ansvar for praktisk gjennomføring og dokumentasjon: Sebastian (bekreftet 14.12). Ansvar for testmetode, telleregler og samlet resultatvurdering: Lars. Metoden og rekkefølgen er godkjent av testplaneieren (Lars, 13.12.2026), forutsatt kontroll av materiellet (fasitarket er maskinelt sammenlignet med JSON-fasiten 13.12: 40 av 40 aktiviteter, ingen avvik). Excel-mal: [sm4-excel-mal.csv](sm4-excel-mal.csv). Fasit: [sm4-fasit-ark.md](sm4-fasit-ark.md) (vises ikke deltakeren).

## Oppgavetekst til deltakeren

Lag en aktivitetsplan fra ordren du får. Planen skal ha én rad eller aktivitet for hver ting troppen skal gjøre eller rekke, med **tittel, startdato, sluttdato, kategori og ansvarlig**, og gjerne merknader. Si fra når du mener planen er ferdig og riktig.

- Excel: bruk malen du får. Skriv datoer som dd.mm.åååå.
- Appen: last opp ordren, kontroller forslagene, rett det som er feil, legg til det som mangler, og fullfør.

Bruk disse kategoriene (kodene kan brukes i Excel):

| Kode | Kategori |
| --- | --- |
| Ø | Øvelser og oppdrag |
| U | Utdanning og trening |
| S | Seremonier og oppstillinger |
| M | Møter og planlegging |
| P | Personell og velferd |
| L | Materiell og logistikk |
| E | Inspeksjon og evaluering |
| F | Frister |
| A | Annet |

## Gjennomføring (observatøren)

- Samme person gjør begge metodene, med **ett dokument per metode**: `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx` og `testdata/TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx` (20 aktiviteter hver i fasiten).

| Deltakere | Person | Først | Deretter |
| --- | --- | --- | --- |
| To | 1 | Excel med TEST-01 | Appen med TEST-03 |
| To | 2 | Appen med TEST-01 | Excel med TEST-03 |
| Én | 1 | Excel med TEST-01 | Appen med TEST-03 |

- Med én deltaker som har brukt appen før (SM-1 og C-5), får Excel det første forsøket for å dempe appens læringsfordel.
- Appen kjøres i demo-modus mot en ny, tom planfil: `Remove-Item "$env:TEMP\sm4.json" -ErrorAction SilentlyContinue; $env:DATA_FILE="$env:TEMP\sm4.json"; npm run demo`. Demo-svaret gir bare 12 forslag per dokument, så deltakeren må selv finne resten. Ikke fortell det.
- Tiden starter når dokumentet åpnes og stopper når deltakeren sier at planen er ferdig.
- Lagre begge resultatene utenfor repoet (Excel-filen og `%TEMP%\sm4.json`).

## Telling av feil (etterpå, helst av to)

Likt for begge metoder, mot fasitarket:

- **Manglende:** en tellende fasitaktivitet som ikke finnes i planen.
- **Overflødig:** en rad som ikke svarer til noen fasitaktivitet (heller ikke en U-rad).
- **Duplikat:** samme fasitaktivitet ført mer enn én gang.
- **Feil felt:** gal startdato, sluttdato, kategori eller ansvarlig, én per felt. Verdier som står som «el.» er riktige. Tittelen vurderes bare for å finne treffet.
- **U-rader** (mangler et obligatorisk felt i dokumentet) holdes utenfor «manglende» og «feil felt»; noter hvor mange deltakeren tok med, og om verdier ble funnet på.

## Før økten

- Noter om deltakeren kjenner TEST-01, TEST-03, demo-svarene eller fasiten fra før (TEST-01 er bl.a. brukt i testene av Story 3.11). Velg helst en som ikke gjør det; ellers føres det som begrensning.
- Deltaker 1 i SM-1 (13.12) har brukt TEST-01. Bruk helst en annen person; ellers føres det.
- Sebastian har selv testet Story 3.11 med TEST-01 og bør være observatør, ikke deltaker.
- Telleregelen i fasitarket (U-rader holdes utenfor) bekreftes av Lars før første økt.
- Noter commit appen kjøres på.
- **Fra 14.12:** produktkoden er frosset på kandidat `4087dc5`. Kjør SM-4 på den (`npm ci`, `npm run demo`, som aldri leser `.env`) og før SHA-en i registreringen. Brukes en annen commit, føres det som avvik.

## Registrering

| Deltaker | Rekkefølge | Metode | Dokument | Tid (min:sek) | Manglende | Overflødige | Duplikater | Feil felt | Merknad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | Excel | | | | | | | |
| 1 | | Appen | | | | | | | |
| 2 | | Appen | | | | | | | |
| 2 | | Excel | | | | | | | |

Før også dato, observatør, commit, nettleser, og navnet på dem som telte.

**Hypotese (ikke terskel):** kortere tid i appen enn i Excel, uten flere feil. Motsatt resultat rapporteres og analyseres.

## Begrensninger som alltid føres

Antall deltakere, læringseffekt, ulike dokumenter per metode, at demo-svarene er forhåndsdefinerte og bevisst inneholder mangler (de sier ingenting om språkmodellens kvalitet, som måles i SM-3), og at fasiten er KI-assistert.
