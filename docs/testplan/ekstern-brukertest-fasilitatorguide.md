# Ekstern brukertest: SM-1 → C-5 → SM-4 (fasilitatorguide)

**Utkast 2026-12-13 (KI-assistert, Elias' økt), ikke godkjent av testplaneieren (Lars).** Guiden samler det som trengs for å gjennomføre testplanens avsnitt 4–6 med én ekstern deltaker. Den erstatter ikke [testplanen](testplan.md) og endrer ingen krav. Oppgaveark og Excel-mal er Lars' utkast i #51 (`planning/sm-testmateriell`); denne guiden kopierer dem ikke, men sier hvordan de hentes og brukes.

**Status etter gjennomføring 13.12.2026:** SM-1 og C-5 er gjennomført, men **ikke slik guiden planla**. SM-1 ble gjort med Deltaker 1 (macOS, Safari, `TEST-01`), og C-5 med en annen person, Deltaker 2 (Windows 11, Chrome, `TEST-01`, med hjelp til oppsettet). Faktisk gjennomføring og vurdering står i [SM-1-resultatet](sm1-resultat-2026-12-13.md), [C-5-resultatet](c5-resultat-2026-12-13.md) og [den interne piloten](intern-pilot-2026-12-13.md). Dokumentvalget i avsnitt 0 (TEST-02 til SM-1) er derfor ikke fulgt; guiden under er ikke endret. SM-4 er ikke gjennomført; Lars er bedt om å overta og har ikke bekreftet.

Rekkefølgen **SM-1 → C-5 → SM-4** med **samme deltaker** er testplanens reserveløsning for én ekstern person (avsnitt 5). Læringseffekten føres som begrensning.

## 0. Avklar før dere starter

1. **Lars godkjenner oppgavearkene** (SM-1 og SM-4 står som «utkast, ikke godkjent av testplaneieren»).
2. **Dokumentvalg (forslag til Lars):** SM-1 bruker `TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf` (en ordre, tekstbasert PDF) i stedet for TEST-01 i utkastet, slik at paret TEST-01 og TEST-03 (begge .docx, 20 aktiviteter i fasit v0.3) er uberørt til SM-4. Det er bare filnavnet i SM-1 oppgave 1 som endres.
3. **README-versjon til C-5.** README på `main` har ikke `git clone`-steget; det står i #30 (godkjent) og er utvidet i #74. Test den README-en som skal leveres, ellers måler C-5 en utdatert tekst.
4. **Deltakeren** er ikke med i utviklingen, vet at dette er en test av appen (ikke av dem), og får «Deltaker 1». Ingen navn, ingen lyd- eller skjermopptak uten skriftlig samtykke.

## 1. Oversikt

| # | Test | Hvor | Omtrent | Det du dokumenterer |
| --- | --- | --- | --- | --- |
| 1 | **SM-1** hele arbeidsflyten uten veiledning (UJ-1, UJ-2, UJ-3) | Din maskin, appen allerede startet | 25–35 min | Fullført uten hjelp ja/nei og tid per oppgave; hvor deltakeren stoppet; feil |
| 2 | **C-5** kjørbarhet fra ren klone | Deltakerens maskin | 20–30 min | Bestått/ikke bestått per steg; Node-versjon, OS, nettleser; avvik |
| 3 | **SM-4** Excel mot appen | Deltakerens maskin (appen) og Excel | 30–40 min | Tid per metode, feil mot fasit, rekkefølge |

Legg inn en pause på 5 minutter mellom hver test. Totalt ca. 2 timer.

## 2. Forberedelser (dagen før)

Kjør fra repoet på `main` (eller branchen som skal leveres). Filene under opprettes **utenfor** repoet, så ingenting committes ved et uhell.

```bash
mkdir -p ~/sambandet-brukertest
git fetch origin
git show origin/planning/sm-testmateriell:docs/testplan/sm1-oppgaver.md > ~/sambandet-brukertest/sm1-oppgaver.md
git show origin/planning/sm-testmateriell:docs/testplan/sm4-sammenligning.md > ~/sambandet-brukertest/sm4-sammenligning.md
git show origin/planning/sm-testmateriell:docs/testplan/sm4-excel-mal.csv > ~/sambandet-brukertest/sm4-excel-mal.csv
```

Skriv ut (eller vis på egen skjerm) bare **«Oppgaver til deltakeren»** fra `sm1-oppgaver.md` og **«Oppgavetekst til deltakeren»** fra `sm4-sammenligning.md`. Deltakeren skal ikke se «Til observatøren», fasiten (`testdata/eval/`) eller tabellene med registrering.

**Tørrkjøring av ren oppstart (gjort 13.12 på `origin/main` `e425aaa`, macOS, Node v24.22.3):** `git clone`, `npm ci` og `npm run demo` ga `GET /` 200 og `GET /api/activities` 200 med `{"aktiviteter":[]}`. Det er en teknisk forkontroll, ikke C-5.

Før deltakeren kommer:

- Skriv ned Node-versjon (`node -v`), commit (`git rev-parse --short HEAD`), OS og nettleser med versjon. Disse står i registreringen.
- Ha stoppeklokke (telefon), pennen og utskriftene klare.
- Sjekk at Excel (eller likeverdig) er installert på maskinen som brukes i SM-4.

## 3. SM-1: hele arbeidsflyten uten veiledning

Start appen på din maskin med en tom planfil, i demo-modus (ingen API-nøkkel, ingen språkmodell):

```bash
rm -f /tmp/sm1.json
cd ~/G99-byfuglien-risoy-sonsteng
DATA_FILE=/tmp/sm1.json npm run demo
```

Åpne <http://127.0.0.1:3000> i Edge eller Chrome. Legg ordren (`testdata/TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf`) på skrivebordet.

Gjennomføring:

1. Si til deltakeren: «Du er troppssjef. Du får tre oppgaver. Jeg hjelper ikke underveis; si høyt hva du leter etter.» Gi oppgavearket.
2. Start klokken når deltakeren starter oppgave 1, og noter tid per oppgave.
3. **Ikke hjelp.** Svar «Det må du finne ut selv» eller «Gjør det du ville gjort». Nekter deltakeren å gå videre etter lang tid (omtrent 5 min på ett punkt), noter «ga opp / trengte hjelp» og gi minst mulig hint; oppgaven telles som ikke fullført uten hjelp.
4. Noter stedene deltakeren stopper opp, feil og uventede klikk. Skriv det du **ser**, ikke hva du tror deltakeren tenkte.
5. **SM-1 er bestått bare når alle tre oppgavene er fullført uten veiledning.**

Stopp appen med Ctrl+C. Ta vare på planfilen hvis du vil dokumentere sluttresultatet: `cp /tmp/sm1.json ~/sambandet-brukertest/sm1-plan.json`.

## 4. C-5: kjørbarhet fra ren klone (deltakerens maskin)

Deltakeren gjør stegene selv fra README. Du leser ikke opp kommandoer og hjelper ikke. Trenger deltakeren Node, noter det som funn (README skal si at Node 24 eller 26 kreves), og hjelp først etterpå, slik at testen kan fortsette.

La deltakeren velge mappen selv. Kommandoene README-en forventer:

macOS/Linux (Terminal):

```bash
git clone https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng.git
cd G99-byfuglien-risoy-sonsteng
node -v
npm ci
npm run demo
```

Windows (PowerShell):

```powershell
git clone https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng.git
cd G99-byfuglien-risoy-sonsteng
node -v
npm ci
npm run demo
```

`node -v` skal vise v24.x eller v26 eller nyere. Når terminalen viser «Årshjul (arbeidstittel) kjører på http://127.0.0.1:3000» og «Modus: DEMO-MODUS», åpnes adressen i Edge eller Chrome. Er port 3000 opptatt: `PORT=3001 npm run demo` (macOS) eller `$env:PORT="3001"; npm run demo` (PowerShell).

Kjerneflyten deltakeren skal gjennomføre (bruk `testdata/TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf` fra den klonede mappen): last opp dokumentet, se forslagene, godkjenn minst ett og avvis minst ett, fullfør og lagre, og se aktivitetene i årshjulet. Noter bestått/ikke bestått for hvert steg og tid fra `git clone` til første sidevisning. Dokumenter feilmeldinger ordrett.

## 5. SM-4: Excel mot appen

Samme deltaker. Appen kjøres på deltakerens maskin fra C-5 med en **ny, tom planfil**.

```bash
rm -f /tmp/sm4.json
DATA_FILE=/tmp/sm4.json npm run demo
```

PowerShell: `$env:DATA_FILE="$env:TEMP\sm4.json"; npm run demo`.

- **Dokumenter:** `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` og `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx`, ett per metode. Foreslått: **Excel først** med TEST-01, deretter appen med TEST-03. Begrunnelse: deltakeren har allerede brukt appen i SM-1 og C-5, så å gi Excel «første forsøk» demper læringseffekten på appens fordel. Testplaneieren avgjør.
- **Oppgavetekst:** som i `sm4-sammenligning.md`. Excel: åpne `sm4-excel-mal.csv`. Appen: last opp ordren, kontroller, rett og fullfør.
- Tid starter når dokumentet åpnes og stopper når deltakeren sier at planen er ferdig og riktig.
- Demo-svaret gir 12 forslag per dokument, mens fasit v0.3 har 20 aktiviteter. Med appen må deltakeren selv legge til det som mangler (**Ny aktivitet**) for å få en komplett plan. Det er en del av det som måles; ikke fortell deltakeren det.

Etter hver metode, lagre resultatet utenfor repoet:

```bash
cp /tmp/sm4.json ~/sambandet-brukertest/sm4-app-plan.json
python3 -m json.tool ~/sambandet-brukertest/sm4-app-plan.json | less
```

Feil telles **etterpå, av to personer hvis mulig**, mot fasit v0.3 (`testdata/eval/FIKTIV-TEST-01.fasit.json` og `FIKTIV-TEST-03.fasit.json`), likt for begge metoder: manglende aktivitet, aktivitet som ikke hører hjemme, duplikat, og feil verdi i dato, kategori eller ansvarlig (én feil per felt). Fasit eies av Lars.

## 6. Etter økten

- Kopier registreringene inn i en resultatfil: C-5 i `docs/etterproving/c5-demo-fra-ren-klone.md` (ligger i #30; følg malen der), SM-1 og SM-4 i nye filer under `docs/testplan/` (for eksempel `sm1-resultat-<dato>.md`, `sm4-resultat-<dato>.md`), uten navn. Bruk «Deltaker 1». Fakta først, tolkning etterpå.
- **Resultatfilen må være ført av deg som observatør.** KI-agenter fyller ikke ut resultater.
- **Begrensninger som alltid føres:** én deltaker; samme deltaker i alle tre tester (læringseffekt: SM-4 kom etter SM-1 og C-5); ulike dokumenter per metode i SM-4; demo-svarene er forhåndsdefinerte og sier ingenting om språkmodellens kvalitet (måles i SM-3); SM-1 ble gjennomført på observatørens maskin og C-5 på deltakerens.
- **Læringseffekt:** noter om deltakeren i SM-4 sa noe som viser at tidligere økter hjalp (for eksempel kjente knapper uten å lete).
- Funn fra disse testene føres adskilt fra den interne UX-observasjonen fra Safari-gjennomgangen (se `safari-stikkprove-2026-12-12.md`, PR #71).
- Under funksjonsfrys rettes ikke funn i koden; de føres som kjente begrensninger eller v2-forslag, og Lars avgjør rettinger.

## Vedlegg: registreringsark (skriv ut)

| Felt | Verdi |
| --- | --- |
| Dato og tidspunkt | |
| Observatør | |
| Deltaker | Deltaker 1; har ikke vært med på utviklingen: ja/nei |
| Commit (`git rev-parse --short HEAD`) | |
| Node (`node -v`) og OS | |
| Nettleser og versjon | |

**SM-1**

| Oppgave | Uten hjelp (ja/nei) | Tid | Stopp, feil og avvik |
| --- | --- | --- | --- |
| 1 (UJ-1) | | | |
| 2 (UJ-2) | | | |
| 3 (UJ-3) | | | |

**C-5**

| Steg | Bestått/ikke | Notat (feilmelding ordrett) |
| --- | --- | --- |
| `git clone` | | |
| `node -v` er 24.x/26+ | | |
| `npm ci` | | |
| `npm run demo` starter | | |
| Siden åpnes i nettleser | | |
| Opplasting → gjennomgang → fullfør | | |
| Aktivitetene vises i årshjulet | | |
| Tid fra `git clone` til første sidevisning | | |

**SM-4**

| Rekkefølge | Metode | Dokument | Tid | Manglende | Overflødige | Duplikater | Feil felt | Merknad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Excel | TEST-01 | | | | | | |
| 2 | Appen | TEST-03 | | | | | | |
