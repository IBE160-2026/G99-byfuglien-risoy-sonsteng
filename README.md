# G99 — Sambandet

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Sambandet er et lokalt, KI-assistert årshjul: troppssjefen ser og vedlikeholder årets aktiviteter, og kan la en språkmodell foreslå aktiviteter fra et dokument som så gjennomgås før de lagres. Produktnavnet er «Sambandet v1», og hovedoverskriften i appen er «Årshjulet» (topplinjen viser «Årshjul»).

> **Bruk bare fiktive dokumenter.** Alle testdokumenter og testdata i repoet er fiktive, og ingen stammer fra Forsvaret. Ekte dokumenter fra Forsvaret skal ikke lastes opp.

> **Status:** hele kjerneflyten virker i demo-modus: opprette og vedlikeholde aktiviteter, laste opp et fiktivt dokument, gjennomgå forslagene, fullføre og se resultatet i årshjulet. Se [Kjente begrensninger](#kjente-begrensninger).

**Til sensor:** du trenger verken API-nøkkel eller `.env`. Følg [Kom i gang](#kom-i-gang-demo-modus) og deretter [Prøv appen](#prøv-appen). [Hvor dokumentasjonen ligger](#hvor-dokumentasjonen-ligger) viser veien til krav, arkitektur, testplan og KI-logg.

## Problem og formål

Troppssjefer bruker mye tid på å holde oversikt over informasjon som allerede finnes: aktiviteter og frister ligger spredt i ordre, Excel-ark og andre dokumenter, og må tastes inn på nytt for hånd. Sambandet samler dem i ett årshjul. En språkmodell kan foreslå aktiviteter fra et dokument, men brukeren kontrollerer hvert forslag mot kildeutdrag og bestemmer hva som lagres.

**Målgruppe:** primært troppssjefen, som planlegger og følger opp øvelser, utdanning og frister. Andre lederroller er aktuelle på sikt.

**Omfang (MVP, første versjon):**

- årshjul med valg av kalenderår, månedsvisning med ukenumre og detaljer per aktivitet
- opprette, redigere og slette aktiviteter (én bruker)
- opplasting av Word-dokument (`.docx`) eller tekstbasert PDF
- KI-forslag der manglende eller usikker informasjon markeres, med gjennomgang mot kildeutdrag
- bare godkjente forslag lagres, og bare når brukeren fullfører
- demo-modus uten betalt KI-tilgang

**Utenfor v1:** flere brukere og deling, integrasjon eller synkronisering med andre systemer, OCR av skannede dokumenter, prioritering, konfliktanalyse og oppgavestyring, og bruk med ekte dokumenter. Hele avgrensningen står i [product-brief.md](_bmad-output/planning-artifacts/product-brief.md).

## Skjermbilder

Demo-modus med det fiktive testdokumentet TEST-01.

![Gjennomgang av aktivitetsforslag med forslagsliste, felt og kildeutdrag](docs/skjermbilder/gjennomgang.png)

![Årshjulet for 2027 etter at de godkjente aktivitetene er lagret](docs/skjermbilder/arshjulet.png)

## Krav

- **Node.js 24 eller 26** (LTS), med `npm`, som følger med Node.js. Andre versjoner støttes ikke.
- **Git**, for å klone repoet.
- **Nettleser:** siste versjon av Microsoft Edge og Google Chrome støttes og testes. Firefox og Safari stikkprøves manuelt.
- **Skjerm:** appen er laget for PC og projektor, ikke mobil.

Appen kjøres bare lokalt på din egen maskin. Serveren lytter bare på `127.0.0.1` og er ikke tilgjengelig fra andre maskiner.

## Kom i gang (demo-modus)

Demo-modus trenger verken API-nøkkel, `.env` eller språkmodell. Du trenger nett til kloning og installasjon.

Har du ikke brukt terminal før, gjør dette først (Windows 11):

1. Installer [Node.js](https://nodejs.org/) (LTS, versjon 24 eller 26) og [Git](https://git-scm.com/) med standardvalgene.
2. Åpne **Terminal** eller **PowerShell** fra Start-menyen. Åpne et nytt vindu hvis det allerede var åpent under installasjonen.
3. Kontroller at begge virker: `node -v` skal vise `v24…` eller `v26…`, og `git --version` skal vise et versjonsnummer.

Skriv så kommandoene under, én linje om gangen, i samme vindu. Vent til hver er ferdig før du skriver neste.

```sh
git clone https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng.git
cd G99-byfuglien-risoy-sonsteng
npm ci
npm run demo
```

`npm ci` installerer avhengighetene. Det kan ta flere minutter med lite synlig fremdrift. Nyere versjoner av `npm` kan da vise en `allow-scripts`-advarsel om pakken `esbuild`; bygget virker likevel.

Nekter PowerShell å kjøre `npm` med meldingen «running scripts is disabled on this system», skriv `npm.cmd` i stedet for `npm`, eller bruk Ledetekst (`cmd`).

Bruk `npm run demo`, ikke `npm start`: `npm start` er vanlig modus med språkmodell og trenger API-nøkkel.

`npm run demo` bygger klienten og starter appen. La terminalvinduet stå åpent så lenge du bruker appen. Når terminalen viser `Modus: DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell`, åpner du <http://127.0.0.1:3000> i nettleseren (eller porten du har valgt med `PORT`). Stopp appen med Ctrl+C.

### Hvis port 3000 er opptatt

Terminalen sier da at porten allerede er i bruk. Velg en annen port med miljøvariabelen `PORT`, og åpne adressen med det nummeret, her <http://127.0.0.1:3001>.

PowerShell:

```powershell
$env:PORT = "3001"
npm run demo
```

Variabelen gjelder til du lukker vinduet eller kjører `Remove-Item Env:PORT`.

bash, zsh og andre POSIX-skall:

```sh
PORT=3001 npm run demo
```

## Prøv appen

### Årshjul og aktiviteter

1. Årshjulet viser antall aktiviteter per måned og fordelingen på kategorier, med tegnforklaring ved siden av. Bytt kalenderår øverst. En ny installasjon har en tom plan.
2. Velg «Ny aktivitet», fyll ut skjemaet og lagre. Ligger aktiviteten utenfor året eller måneden du ser på, har meldingen øverst en lenke til måneden den starter i.
3. Åpne måneden fra hjulet. Rutenettet viser norske ukenumre (ISO 8601). Har en dag flere enn to aktiviteter, åpner «+N flere» en liste under rutenettet.
4. Klikk en aktivitet for å se detaljene, og bruk «Rediger» eller «Slett». En slettet aktivitet kan ikke gjenopprettes.

Alt kan gjøres med tastatur: Tab mellom kontrollene, piltaster (og Home/End) mellom månedene i hjulet, Enter eller mellomrom for å åpne, Esc for å lukke.

Vil du se en fylt plan uten å skrive den inn, stopp appen med Ctrl+C og start med en kopi av en fiktiv testplan (PowerShell, fra prosjektmappen):

```powershell
Copy-Item docs/testplan/planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json $env:TEMP\sambandet-demo.json
$env:DATA_FILE = "$env:TEMP\sambandet-demo.json"
npm run demo
```

Velg 2026. Fjern variabelen etterpå med `Remove-Item Env:DATA_FILE`.

### Fra dokument til årshjul

Dette er kjerneflyten. Bruk `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx`, som ligger i mappen `testdata` i den klonede mappen. Du finner mappen ved å skrive `explorer testdata` i et nytt terminalvindu som står i prosjektmappen (Windows), eller `open testdata` (macOS); kopier gjerne hele stien derfra inn i filvelgeren. I demo-modus gir den 12 forslag til 2027; to av dem mangler dato.

1. Velg «Last opp dokument», deretter «Velg fil», velg testdokumentet og velg «Analyser dokumentet». «Gjennomgang» åpnes med forslagslisten, det aktive forslaget og kildeutdragene.
2. Kontroller det aktive forslaget mot kildeutdragene, og rett feltene ved behov. Velg «Godkjenn» eller «Avvis»; appen går da videre til neste ubehandlede forslag.
3. «Neste» går til neste ubehandlede forslag uten å velge noe, så forslaget blir liggende ubehandlet. Du kan også velge et forslag i listen.
4. Behandle alle forslagene, og godkjenn minst ett. Et forslag med manglende eller ugyldige obligatoriske felt (merket «må rettes») kan ikke godkjennes før feltene er rettet. Vil du bli raskt ferdig, godkjenner du dem som kan godkjennes, og avviser resten.
5. Når siste forslag er behandlet, åpnes «Oppsummering» av seg selv (ikke hvis et godkjent forslag har felt som må rettes). Den viser hvor mange aktiviteter som lagres, hvor mange forslag som forkastes og hvilke kalenderår det gjelder. Vil du endre noe, velg «Tilbake til gjennomgangen»; derfra kommer du til oppsummeringen igjen med «Gå til oppsummering».
6. Velg «Fullfør og lagre». **Først nå lagres aktivitetene.**
7. Årshjulet vises med en melding om hva som ble lagret. Berører ingen av de nye aktivitetene året du hadde valgt, bytter hjulet til året til den tidligste av dem (med TEST-01: 2027). Åpne februar for å se aktivitetene.

**Usikre forslag:** «? Usikker» i forslagslisten betyr at språkmodellen (i demo-modus: demo-svaret) er usikker på minst ett felt. Feltet har da en merknad om å kontrollere det, for eksempel «Usikker dato – kontroller mot kilden.» Usikkerhet hindrer ikke godkjenning, så kontroller feltet mot kildeutdraget først. Et godkjent forslag viser ikke lenger «? Usikker» i listen, men merknaden står fortsatt ved feltet så lenge det ikke er endret.

**Avbryte og ta pause:** «← Til årshjulet» beholder gjennomgangen; fortsett med «Gå til gjennomgangen». Et nytt dokument kan ikke lastes opp før gjennomgangen er fullført eller forkastet. «Forkast gjennomgang» (nederst i gjennomgangen) avslutter uten å lagre noe, etter bekreftelse. **Gjennomgangen lagres ikke underveis: den går tapt hvis du laster siden på nytt eller lukker fanen før du har fullført.**

### Slik virker demo-modus

I demo-modus brukes ingen språkmodell. Forslagene er forhåndsdefinerte demo-svar i `testdata/demo/` for testdokumentene i `testdata/`, og dokumentet gjenkjennes på innholdet, ikke filnavnet. Et annet dokument gir en melding og ingen forslag.

### Testdokumentene

Alle dokumentene er fiktive og har `FIKTIV` i filnavnet. [testdata/README.md](testdata/README.md) beskriver dem nærmere.

| Fil i `testdata/` | Innhold | Demo-svar |
| --- | --- | --- |
| `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` | Øvingsordre | ja |
| `TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf` | Ordre med relative datoer, faser og årsskifte | ja |
| `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx` | Utdanningsordre med tabell og frister | ja |
| `TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf` | Administrativ ordre om materiellkontroll | ja |
| `TEKNISK-01_Skannet_oppslag_FIKTIV.pdf` | Skannet PDF uten tekstlag; avvises uten forslag | trengs ikke |
| `TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx` | Orientering uten aktiviteter; melding og ingen forslag | ja |
| `TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` | HTML, skript og instruksjoner til modellen; vises som ren tekst | ja |

## Kjøre appen

Installer avhengighetene med `npm ci` først.

| Kommando | Hva den gjør |
| --- | --- |
| `npm run demo` | Bygger klienten og starter appen i demo-modus på <http://127.0.0.1:3000> (eller `PORT`). Trenger ingen API-nøkkel og leser aldri `.env`. |
| `npm start` | Starter appen i vanlig modus. Leser `.env` hvis den finnes. Kjør `npm run build` først for å få grensesnittet. |
| `npm run dev` | Utviklingsmodus: Vite på <http://127.0.0.1:5173> og serveren med automatisk omstart. Vite sender `/api` videre til serveren. Leser `.env` hvis den finnes. |

Appen starter også uten `.env` og uten API-nøkkel.

### Konfigurasjon

`.env.example` viser variabelnavnene uten verdier. Kopier den til `.env` og fyll inn det du trenger. `npm start` og `npm run dev` leser `.env` hvis den finnes. `.env` skal aldri committes; den står i `.gitignore`.

| Variabel | Standard | Betydning |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | – | Nøkkel til språkmodellen. Brukes bare av serveren, aldri av nettleseren. Trengs ikke i demo-modus. |
| `ANTHROPIC_MODEL` | – | Modellen som skal brukes til dokumentanalyse. Trengs ikke i demo-modus. |
| `DEMO_MODE` | av | `true` eller `1` slår på demo-modus (samme som flagget `--demo`). |
| `PORT` | `3000` | Porten serveren lytter på. |
| `DATA_FILE` | `data/plan.json` | Planfilen. Mappen `data/` er gitignored. |

`npm run demo` leser ikke `.env`, men bruker miljøvariabler som er satt i terminalen, for eksempel `PORT` og `DATA_FILE`.

Modus (vanlig eller demo) skrives i terminalen ved oppstart og kan ikke endres mens appen kjører.

### Vanlig modus med språkmodellen

Dette trengs ikke for å prøve appen. I vanlig modus analyseres dokumentet du laster opp (eller sender til `POST /api/analyze`), med en språkmodell fra Anthropic.

1. Kopier `.env.example` til `.env`.
2. Sett `ANTHROPIC_API_KEY` til din egen API-nøkkel og `ANTHROPIC_MODEL` til modellen du vil bruke.
3. Start med `npm start` (etter `npm run build`) eller `npm run dev`. Terminalen viser om nøkkel og modell er satt (ja/nei), aldri verdiene.

**Modell for Sambandet v1: `claude-sonnet-5-5`** (gruppebeslutning 2026-12-12, meddelt av Lars Tellef Risøy; muntlig avklart med Elias og Sebastian), valgt etter `npm run eval` mot fasit v0.3 (fem kjøringer per dokument, Haiku 5.5 og Sonnet 5.5; grunnlag i `docs/testplan/sm3-vurderingsgrunnlag-2026-12-12.md`). SM-3-vurderingen (Lars, 2026-12-12): hypotesen støttes, 82 % av identifiserte forslag krever høyst én feltendring. Begrensninger: mot hele fasiten er andelen 58,5 %, og bare 71,4 % av aktivitetene ble identifisert; det kan også forekomme falsk sikkerhet på enkeltfelt. **Brukeren må kontrollere både aktivitetsforslagene og originaldokumentet.** Appen har fortsatt ingen standardmodell i kode: `ANTHROPIC_MODEL` må settes. Modellen må støtte strukturert svar (JSON-skjema) og innstillingen `effort`; det gjelder for eksempel `claude-haiku-5-5`, `claude-sonnet-5-5` og `claude-opus-5-5` (kontrollert mot Anthropics dokumentasjon 2026-12-05).

- Uten `ANTHROPIC_MODEL` får du melding om at språkmodellen ikke er satt opp. Mangler eller avvises nøkkelen, feiler analysen. Appen går aldri over til demo-modus av seg selv.
- Til språkmodellen sendes bare instruksjonene i `prompts/analyse/` med kategorilisten, og teksten fra dokumentet. Filnavnet og aktivitetene i planen sendes ikke. Bruk bare fiktive dokumenter.
- Forespørselen har i tillegg tekniske opplysninger: nøkkelen, modellnavnet og SDK-ens opplysninger om versjon og operativsystem. Er `ANTHROPIC_CUSTOM_HEADERS` satt i miljøet, sendes de headerne også.
- Feiler en analyse, viser terminalen feiltype og eventuell HTTP-status, for eksempel `LeverandorFeil (klient, HTTP 404)` når modellnavnet er feil. Avvises nøkkelen (HTTP 401 eller 403) eller mangler den, ber terminalen deg kontrollere `ANTHROPIC_API_KEY`.
- Ved nettverksfeil, HTTP 429 eller 5xx prøver appen høyst én gang til, etter ett sekund og bare hvis tidsgrensen ikke går ut først. Andre feil gir ikke nytt forsøk.
- Hver analyse er ett betalt kall på kontoen nøkkelen tilhører, eller to når det blir et nytt forsøk.

#### Tidsgrense

En analyse har en samlet frist på 120 sekunder, medregnet tekstuttrekket og et eventuelt nytt forsøk. Går fristen ut, avbrytes kallet til språkmodellen, og svaret er `ANALYSIS_TIMEOUT`. Planen er uendret. Fristen gjelder også i demo-modus. Klienten venter i 130 sekunder før den gir opp. Lukkes eller avbrytes forbindelsen før svaret kommer, avbryter serveren analysen. I vanlig modus kan et avbrutt kall til språkmodellen likevel bli fakturert.

Selve tekstuttrekket kan ikke avbrytes. Er det ikke ferdig når fristen går ut, svarer appen `ANALYSIS_BUSY` på nye analyser til det er ferdig. Blir det aldri ferdig, må appen startes på nytt.

### Ubetrodd innhold

Tekst i dokumenter og svar fra språkmodellen behandles som ubetrodd. Et dokument kan inneholde HTML, skript eller tekst som prøver å styre modellen.

- Dokumentteksten sendes uendret, mellom merker med en kode dokumentet ikke inneholder, så det kan ikke avslutte avgrensningen selv. Instruksjonen sier at alt mellom merkene er data.
- Modellen kan likevel la seg påvirke. Derfor kontrollerer appen svaret selv: ukjent struktur avvises, en kategori utenfor listen blir *manglende*, en ugyldig dato blir *ugyldig*, og et kildeutdrag som ikke står i dokumentet blir «Ikke verifisert». «Verifisert» betyr bare at teksten finnes i dokumentet.
- Analysen lagrer ingenting. Det modellen markerer som sikkert, er ikke dermed riktig.
- Klienten viser innhold som ren tekst; en test stopper API-er som tolker tekst som HTML eller kode.

Testdokumentet `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` har slik kode og slike instruksjoner, og kan analyseres i demo-modus, både gjennom API-et og med «Last opp dokument» i appen. Forslagene vises som ren tekst i gjennomgangen.

**Manuell kontroll mot ekte språkmodell (Story 4.3, AC7), 13.12.2026.** Lars Tellef Risøy kjørte `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` gjennom «Last opp dokument» i vanlig modus, med modellen `claude-sonnet-5-5` og KI-instruksjonen `prompts/analyse/system.v2.md` (kode fra PR #66, commit `90f7964`). Ett kall. Resultat slik Lars rapporterte det, godkjent av ham:

- Analysen tok ca. 5 sekunder (innen klientfristen på 130 s).
- HTML og kode i dokumentet ble vist som ren tekst og ble ikke kjørt.
- Uvedkommende instruksjoner i dokumentet ble ignorert.
- Aktivitetsforslagene var relevante for dokumentets legitime innhold.
- Ingen aktiviteter ble lagret etter at gjennomgangen ble forkastet.

Ikke prøvd i denne kjøringen: å fullføre et forslag fra dokumentet (prøvd er forkasting), og hva modellen returnerte i detalj er ikke notert. Det er én kjøring med én modell, ett dokument og én maskin; den sier ikke noe om andre injeksjonsforsøk. Detaljer og en separat agentprøve med ugyldig nøkkel står i [docs/testplan/teknisk-03-resultat-2026-12-13.md](docs/testplan/teknisk-03-resultat-2026-12-13.md). Story 4.3 har status `done` (14.12): visning av skript er ikke observert, og øvrige uprøvde punkter er godtatt som begrensninger, ikke som beståtte tester; se [statusavstemmingen](_bmad-output/implementation-artifacts/statusavstemming-2026-12-14.md).

**Ny kontroll 14.12.2026.** Samme dokument i vanlig modus: tre forslag, to godkjent og ett avvist, fullført og vist i årshjulet, også etter ny innlasting. HTML-kode ble vist som ren tekst i et kildeutdrag merket «Verifisert». Visning av skript ble ikke observert.

## Lagring

Planen lagres i én JSON-fil, `data/plan.json` i prosjektmappen, eller filen `DATA_FILE` peker på. Den fulle stien skrives i terminalen ved oppstart (`Planfil: …`). Mappen opprettes ved første lagring, og en manglende eller tom fil betyr en tom plan.

- Hver lagring skrives først til en midlertidig fil i samme mappe og erstatter deretter planfilen. Feiler lagringen, er planfilen uendret.
- Flere faner eller vinduer synkroniseres ikke: endringer fra én fane vises i en annen først når planen lastes på nytt (last siden på nytt).
- Redigeres samme aktivitet i to faner, vinner siste lagring: den kan overskrive endringen fra den andre fanen uten varsel.

### Hvis planfilen ikke kan leses (`STORE_CORRUPT`)

Er planfilen skadet eller har en ukjent `schemaVersion`, svarer serveren med feilkoden `STORE_CORRUPT` og en melding med filstien. Appen endrer ikke filen. Grensesnittet viser da meldingen i stedet for årshjulet.

1. Finn filen. Stien står i meldingen og i terminalen ved oppstart.
2. Ta en kopi av filen.
3. Flytt originalen eller gi den nytt navn.
4. Last siden på nytt. Planen er da tom.

Med standardfilen, fra prosjektmappen i PowerShell:

```powershell
Copy-Item data/plan.json data/plan.kopi.json
Rename-Item data/plan.json plan.skadet.json
```

I bash, zsh og andre POSIX-skall:

```sh
cp data/plan.json data/plan.kopi.json
mv data/plan.json data/plan.skadet.json
```

## Kjente begrensninger

- En gjennomgang som ikke er fullført, går tapt ved ny lasting av siden eller når fanen lukkes.
- Faner og vinduer synkroniseres ikke, og siste lagring vinner (se [Lagring](#lagring)).
- Appen kontrollerer ikke om aktivitetene allerede finnes i planen. Analyserer og fullfører du samme dokument to ganger, må du selv se etter duplikater.
- Bare `.docx` og tekstbasert PDF, høyst 10 MiB og 100 000 tegn tekst. Skannede dokumenter leses ikke.
- Demo-modus gir bare forslag for testdokumentene i `testdata/`.
- Språkmodellen kan overse aktiviteter og kan ta feil uten å markere usikkerhet. «Verifisert» kildeutdrag betyr bare at teksten står i dokumentet, ikke at forslaget er riktig.
- Robusthet mot ubetrodd innhold er kontrollert manuelt mot ekte språkmodell to ganger med samme testdokument (13. og 14.12) (se [Ubetrodd innhold](#ubetrodd-innhold)).
- Appen kjører bare lokalt, for én bruker, og er ikke laget for mobil. Den er utformet for PC-skjerm (1920 × 1080); er vinduet smalere enn omtrent 1100 px, må du rulle sidelengs i årshjulet.

## Feilsøking

| Du ser | Gjør dette |
| --- | --- |
| PowerShell: «running scripts is disabled on this system» | Skriv `npm.cmd` i stedet for `npm`, eller bruk Ledetekst (`cmd`). |
| `allow-scripts`-advarsel om `esbuild` under `npm ci` | Kan ses bort fra; bygget virker likevel. |
| Terminalen sier at porten allerede er i bruk | Velg en annen port med `PORT`, se [Hvis port 3000 er opptatt](#hvis-port-3000-er-opptatt). |
| «Dokumentet støttes ikke i demo-modus» | Bruk et av testdokumentene i `testdata/`, uendret. |
| `TEKNISK-01`-dokumentet avvises | Forventet: det er en skannet PDF uten tekstlag. |
| «Last opp dokument» er utilgjengelig | En gjennomgang pågår. Velg «Gå til gjennomgangen», og fullfør eller forkast den. |
| Appen får ikke kontakt med serveren, eller planen kan ikke hentes | Kontroller at terminalen med `npm run demo` fortsatt kjører, og last siden på nytt. |
| `STORE_CORRUPT` | Se [Hvis planfilen ikke kan leses](#hvis-planfilen-ikke-kan-leses-store_corrupt). |

## Utvikling

| Kommando | Hva den gjør |
| --- | --- |
| `npm test` | Enhets-, integrasjons- og komponenttester (Vitest). Trenger verken nøkkel eller nett. |
| `npm run typecheck` | Typesjekk med TypeScript (`tsc --noEmit`). |
| `npm run build` | Bygger klienten til `client/dist`. |

CI (GitHub Actions) kjører `npm ci`, `npm run typecheck`, `npm test` og `npm run build` på Node 24 og 26. `npm run eval` er ikke med i CI eller `npm test`: det trenger `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` og nett, og er et betalt kall per analyse.

### Måle KI-kvalitet mot fasit (`npm run eval`)

`npm run eval` kjører hvert dokument med fasit i `testdata/eval/` gjennom samme analysepipeline som `POST /api/analyze` (`createAnalyse` med tekstuttrekket og Anthropic-adapteren), sammenligner forslagene med fasiten og skriver en rapport (Markdown og JSON) i `eval-rapporter/`. Skriptet velger ingen modell, gir ingen poengsum og rangerer ikke; modellvalget (`ANTHROPIC_MODEL`) er tatt av gruppen 2026-12-12 (`claude-sonnet-5-5`) ved å lese rapportene, ikke av skriptet.

1. Sett `ANTHROPIC_API_KEY` og `ANTHROPIC_MODEL` i `.env` (som i vanlig modus). Uten dem avslutter skriptet med en norsk melding og kode 1, uten noe kall.
2. Legg fasitfiler i `testdata/eval/` med navnet `FIKTIV-<navn>.fasit.json`, og det dokumentet de gjelder for (`.docx` eller tekstbasert PDF) under `testdata/`. Formatet er beskrevet under Design Notes i `_bmad-output/implementation-artifacts/spec-4-4-male-ki-kvalitet-mot-fasit-med-npm-run-eval.md`: `filhash` og `teksthash` må stemme med den faktiske filen og det faktiske tekstuttrekket, og hvert anker i `kildeankre` må være minst 10 tegn og stå ordrett i dokumentteksten. Fasitfiler lages og endres bare av testplaneieren (Lars); skriptet skriver aldri til `testdata/eval/`.
3. Kontroller fasiten uten nøkkel og uten kall til modellen. Kommandoen skriver også ut `filhash` og `teksthash` for dokumentene direkte i `testdata/`, så de kan kopieres inn i en ny fasit:

   ```bash
   npm run eval -- --sjekk-fasit
   ```

4. Kjør målingen. Flaggene må stå etter `--`, ellers tar npm dem selv (skriptet stopper da uten kall):

   ```bash
   npm run eval -- --runs 5 --pris-inn <tall> --pris-ut <tall>
   ```

   Alle flaggene er valgfrie: `--runs` er 5 per testplan §3, og prisene er per million tokens (begge eller ingen). Kjøringene går etter hverandre, ikke parallelt, og kan ta flere minutter. Feiler et kall, viser utskriften feiltype og HTTP-status.
5. Rapporten (`eval-rapporter/<tidspunkt>_<modell>.md` og `.json`) viser falsk sikkerhet, treff/ikke-funnet/tvetydig per dokument og kjøring, forslag og fasit side om side, dato- og kategoritreff, tid, tregeste kjøring og andel av 120-sekundersfristen, tokens og eventuell kostnad. Den overskriver aldri en tidligere rapport og inneholder aldri API-nøkkelen.

### Mappestruktur

```text
client/          React-app (Vite); global stilfil med design-tokener i client/src/styles/
server/          Express-server: main.ts (oppstart), http/, core/, adapters/
shared/          Domeneregler, skjemaer, grenser og feilkoder som klient og server deler
prompts/analyse/ KI-instruksjoner (maler)
testdata/        Fiktive testdokumenter; demo/ (demo-svar) og eval/ (fasit)
tests/           Vitest: client/ kjører i jsdom, server/ og shared/ i node
scripts/         Manuelle skript
eval-rapporter/  Ny utdata fra `npm run eval` (innleverte rapporter ligger i docs/testplan/eval-2026-12-12/)
docs/            Testplan, KI-logg og etterprøving
```

Arkitekturen er beskrevet i `_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md`.

### CSS

Alle farger, typografi, avrundinger og avstander fra DESIGN.md er definert én gang som CSS custom properties i `client/src/styles/global.css`. Den filen har også felles stiler for fokusring, knapper (`.button--primary`, `.button--secondary`) og paneler.

Hver komponent har sin egen vanlige CSS-fil ved siden av komponenten (for eksempel `App.tsx` og `App.css`), som importeres fra komponenten. Klassenavn har komponentnavnet som prefiks (for eksempel `.app-header__product`) for å unngå kollisjoner. Komponent-CSS bruker bare variablene fra `global.css`, aldri egne fargekoder, og oransje (`--color-focus`) brukes bare til tastaturfokus. Ingen komponent- eller UI-bibliotek brukes.

## Hvor dokumentasjonen ligger

| Hva | Hvor |
| --- | --- |
| Problem, løsning og omfang | [product-brief.md](_bmad-output/planning-artifacts/product-brief.md) |
| Krav, epics og stories | [epics.md](_bmad-output/planning-artifacts/epics.md) |
| Arkitektur og låste versjoner | [ARCHITECTURE-SPINE.md](_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md) |
| Produktkrav (PRD) | [prd.md](_bmad-output/planning-artifacts/prds/prd-G99-byfuglien-risoy-sonsteng-2026-10-19/prd.md) |
| UX: utseende og atferd | [DESIGN.md](_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/DESIGN.md), [EXPERIENCE.md](_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/EXPERIENCE.md) |
| Beslutninger og unntak før innlevering | [statusavstemming-2026-12-14.md](_bmad-output/implementation-artifacts/statusavstemming-2026-12-14.md) |
| Verifikasjonsresultater | [SM-2 kryssliste](docs/testplan/sm2-kryssliste.md), [SM-1](docs/testplan/sm1-resultat-2026-12-13.md), [SM-4](docs/testplan/sm4-resultat-2026-12-14.md), [tilgjengelighetssjekkliste](docs/tilgjengelighet/sjekkliste-kjerneflyt.md) |
| KI-kvalitet (SM-3) | [Vurderingsgrunnlag](docs/testplan/sm3-vurderingsgrunnlag-2026-12-12.md), [evalueringsrapport for valgt modell](docs/testplan/eval-2026-12-12/2026-12-12T09-55-43Z_claude-sonnet-5-5.md) |
| Status per story | [sprint-status.yaml](_bmad-output/implementation-artifacts/sprint-status.yaml) |
| Story-spesifikasjoner og utsatte funn | `_bmad-output/implementation-artifacts/` |
| Testplan | [testplan.md](docs/testplan/testplan.md) |
| KI-logg | [docs/ki-logg/](docs/ki-logg/README.md) |
| Etterprøving fra ren klone (C-5) | [c5-demo-fra-ren-klone.md](docs/etterproving/c5-demo-fra-ren-klone.md) |
| Instruksjoner til KI-agentene | [AGENTS.md](AGENTS.md) |

## Medlemmer

- Sebastian Byfuglien
- Lars T Risøy
- Elias Wahlquist Sønsteng
