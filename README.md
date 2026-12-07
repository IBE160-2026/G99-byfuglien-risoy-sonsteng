# G99 — Sambandet

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Sambandet er et lokalt, KI-assistert årshjul: troppssjefen ser og vedlikeholder årets aktiviteter, og kan la en språkmodell foreslå aktiviteter fra et dokument som så gjennomgås før de lagres. Grensesnittet bruker foreløpig navnet «Årshjul (arbeidstittel)».

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

> **Status:** prosjektskjelett (Story 1.1), varig lagring av aktiviteter via API-et (Story 1.2), fiktive testdokumenter i `testdata/` og dokumentanalyse i API-et (`POST /api/analyze`) med demo-svar (Story 3.1–3.3a). Grensesnittet viser ennå bare appskallet og demo-merket: årshjul, skjema og opplasting er ikke på denne versjonen.
>
> Merket **[VENTER PÅ ‹story›]** viser det som ikke finnes eller ikke er kontrollert på denne versjonen ennå. Merkene fjernes før denne READMEen er ferdig.

> **Bruk bare fiktive dokumenter.** Alle testdokumenter og testdata i repoet er fiktive, og ingen stammer fra Forsvaret. Ekte dokumenter fra Forsvaret skal ikke lastes opp.

## Krav

- **Node.js 24 eller 26** (LTS), med `npm`, som følger med Node.js. Andre versjoner støttes ikke.
- **Git**, for å klone repoet.
- **Nettleser:** siste versjon av Microsoft Edge og Google Chrome støttes og testes. Firefox og Safari stikkprøves manuelt.
- **Skjerm:** appen er laget for PC og projektor, ikke mobil.

Appen kjøres bare lokalt på din egen maskin. Serveren lytter bare på `127.0.0.1` og er ikke tilgjengelig fra andre maskiner.

## Prøve appen i demo-modus

Demo-modus trenger verken API-nøkkel, `.env` eller språkmodell. Du trenger nett til kloning og installasjon.

```sh
git clone https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng.git
cd G99-byfuglien-risoy-sonsteng
npm ci
npm run demo
```

`npm ci` installerer avhengighetene. Nyere versjoner av `npm` kan da vise en `allow-scripts`-advarsel om pakken `esbuild`; bygget virker likevel.

Nekter PowerShell å kjøre `npm` med meldingen «running scripts is disabled on this system», skriv `npm.cmd` i stedet for `npm`, eller bruk Ledetekst (`cmd`).

`npm run demo` bygger klienten og starter appen. Når terminalen viser `Modus: DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell`, åpner du <http://127.0.0.1:3000> i nettleseren (eller porten du har valgt med `PORT`). Stopp appen med Ctrl+C.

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

### Slik virker demo-modus

I demo-modus brukes ingen språkmodell. Forslagene er forhåndsdefinerte demo-svar i `testdata/demo/` for testdokumentene i `testdata/`, og dokumentet gjenkjennes på innholdet. Et annet dokument gir en melding og ingen forslag. [VENTER PÅ 3.3b: meldingen i grensesnittet]

### Testdokumentene

Alle dokumentene er fiktive og har `FIKTIV` i filnavnet. [testdata/README.md](testdata/README.md) beskriver dem nærmere.

| Fil i `testdata/` | Innhold |
| --- | --- |
| `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` | Øvingsordre |
| `TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf` | Ordre med relative datoer, faser og årsskifte |
| `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx` | Utdanningsordre med tabell og frister |
| `TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf` | Administrativ ordre om materiellkontroll |
| `TEKNISK-01_Skannet_oppslag_FIKTIV.pdf` | Skannet PDF uten tekstlag; skal avvises uten forslag |
| `TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx` | Orientering uten aktiviteter; skal gi melding og ingen forslag |

**Støttede dokumenter i demo-modus** (de som har demo-svar i `testdata/demo/manifest.json`; alle ligger i `testdata/`):

- `TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx`
- `TEST-01_EXREG_FROSTLYS_FIKTIV.docx`
- `TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf`
- `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx`
- `TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf`

Andre dokumenter gir en melding uten forslag i demo-modus.

### Fra dokument til årshjul

Kjerneflyten kan ikke gjennomføres på denne versjonen. Stegene og knappenavnene under er hentet fra kravene og er ikke prøvd i appen.

1. Velg «Last opp dokument», velg et støttet testdokument og velg «Analyser dokumentet». [VENTER PÅ 3.3b]
2. Gå gjennom forslagene og kildeutdragene. [VENTER PÅ 3.4]
3. Behandle hvert forslag med «Godkjenn» eller «Avvis», og godkjenn minst ett. Felt som må rettes, hindrer godkjenning til de er rettet. [VENTER PÅ 3.5]
4. Velg «Gå til oppsummering» og deretter «Fullfør og lagre». [VENTER PÅ 3.7b]
5. Se aktiviteten i årshjulet. [VENTER PÅ 1.3] [VENTER PÅ 3.7b]

Ingen aktiviteter fra et dokument lagres før du har fullført gjennomgangen. [VENTER PÅ 3.7b] Gjennomgangen går tapt hvis du laster siden på nytt før den er fullført. [VENTER PÅ 3.6]

## Kjøre appen

Installer avhengighetene med `npm ci` først.

| Kommando | Hva den gjør |
| --- | --- |
| `npm run demo` | Bygger klienten og starter appen i demo-modus på <http://127.0.0.1:3000> (eller `PORT`). Trenger ingen API-nøkkel og leser aldri `.env`. |
| `npm start` | Starter appen i vanlig modus. Leser `.env` hvis den finnes. Kjør `npm run build` først for å få grensesnittet. |
| `npm run dev` | Utviklingsmodus: Vite på <http://127.0.0.1:5173> og serveren med automatisk omstart. Vite sender `/api` videre til serveren. Leser `.env` hvis den finnes. |

Appen starter også uten `.env` og uten API-nøkkel.

Dokumentanalyse i vanlig modus krever API-nøkkel og modell (`ANTHROPIC_API_KEY` og `ANTHROPIC_MODEL`). Språkmodellen er ikke koblet til ennå, og konkret modell er ikke valgt.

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

I vanlig modus analyseres dokumenter med en språkmodell fra Anthropic, foreløpig gjennom API-et (`POST /api/analyze`).

1. Kopier `.env.example` til `.env`.
2. Sett `ANTHROPIC_API_KEY` til din egen API-nøkkel og `ANTHROPIC_MODEL` til modellen du vil bruke.
3. Start med `npm start` (etter `npm run build`) eller `npm run dev`. Terminalen viser om nøkkel og modell er satt (ja/nei), aldri verdiene.

Konkret modell er ikke valgt ennå. Gruppen velger den etter kvalitetsmålingen (`npm run eval`, Story 4.4), og appen har ingen standardmodell. Modellen må støtte strukturert svar (JSON-skjema) og innstillingen `effort`; det gjelder for eksempel `claude-haiku-5-5`, `claude-sonnet-5-5` og `claude-opus-5-5` (kontrollert mot Anthropics dokumentasjon 2026-12-05).

- Uten `ANTHROPIC_MODEL` får du melding om at språkmodellen ikke er satt opp. Mangler eller avvises nøkkelen, feiler analysen. Appen går aldri over til demo-modus av seg selv.
- Til språkmodellen sendes bare instruksjonene i `prompts/analyse/` med kategorilisten, og teksten fra dokumentet. Filnavnet og aktivitetene i planen sendes ikke. Bruk bare fiktive dokumenter.
- Forespørselen har i tillegg tekniske opplysninger: nøkkelen, modellnavnet og SDK-ens opplysninger om versjon og operativsystem. Er `ANTHROPIC_CUSTOM_HEADERS` satt i miljøet, sendes de headerne også.
- Feiler en analyse, viser terminalen feiltype og eventuell HTTP-status, for eksempel `LeverandorFeil (klient, HTTP 404)` når modellnavnet er feil.
- Hver analyse er ett betalt kall på kontoen nøkkelen tilhører. Tidsgrense og nytt forsøk ved feil kommer i Story 4.2.

### Lagring

Planen lagres i én JSON-fil, `data/plan.json` i prosjektmappen, eller filen `DATA_FILE` peker på. Den fulle stien skrives i terminalen ved oppstart (`Planfil: …`). Mappen opprettes ved første lagring, og en manglende eller tom fil betyr en tom plan.

- Hver lagring skrives først til en midlertidig fil i samme mappe og erstatter deretter planfilen. Feiler lagringen, er planfilen uendret.
- Flere faner eller vinduer synkroniseres ikke: endringer fra én fane vises i en annen først når planen lastes på nytt (last siden på nytt). [VENTER PÅ 1.3: planen vises ikke i grensesnittet på denne versjonen]
- Redigeres samme aktivitet i to faner, vinner siste lagring: den kan overskrive endringen fra den andre fanen uten varsel. [VENTER PÅ 2.5: redigering finnes ikke på denne versjonen]

#### Hvis planfilen ikke kan leses (`STORE_CORRUPT`)

Er planfilen skadet eller har en ukjent `schemaVersion`, svarer serveren med feilkoden `STORE_CORRUPT` og en melding med filstien. Appen endrer ikke filen. [VENTER PÅ 1.3: meldingen i grensesnittet]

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

## Utvikling

| Kommando | Hva den gjør |
| --- | --- |
| `npm test` | Enhets-, integrasjons- og komponenttester (Vitest). Trenger verken nøkkel eller nett. |
| `npm run typecheck` | Typesjekk med TypeScript (`tsc --noEmit`). |
| `npm run build` | Bygger klienten til `client/dist`. |

CI (GitHub Actions) kjører `npm ci`, `npm run typecheck`, `npm test` og `npm run build` på Node 24 og 26.

### Mappestruktur

```text
client/          React-app (Vite); global stilfil med design-tokener i client/src/styles/
server/          Express-server: main.ts (oppstart), http/, core/, adapters/
shared/          Domeneregler, skjemaer, grenser og feilkoder som klient og server deler
prompts/analyse/ KI-instruksjoner (maler)
testdata/        Fiktive testdokumenter; demo/ (demo-svar) og eval/ (fasit)
tests/           Vitest: client/ kjører i jsdom, server/ og shared/ i node
scripts/         Manuelle skript
eval-rapporter/  Rapporter fra kvalitetsmålingen (bare fiktive data)
docs/            Testplan, KI-logg og etterprøving
```

Arkitekturen er beskrevet i `_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md`.

### CSS

Alle farger, typografi, avrundinger og avstander fra DESIGN.md er definert én gang som CSS custom properties i `client/src/styles/global.css`. Den filen har også felles stiler for fokusring, knapper (`.button--primary`, `.button--secondary`) og paneler.

Hver komponent har sin egen vanlige CSS-fil ved siden av komponenten (for eksempel `App.tsx` og `App.css`), som importeres fra komponenten. Klassenavn har komponentnavnet som prefiks (for eksempel `.app-header__product`) for å unngå kollisjoner. Komponent-CSS bruker bare variablene fra `global.css`, aldri egne fargekoder, og oransje (`--color-focus`) brukes bare til tastaturfokus. Ingen komponent- eller UI-bibliotek brukes.

### Etterprøving fra ren klone

Gjennomføringen av demo-flyten på en maskin uten gruppens nøkler (C-5) føres i [docs/etterproving/c5-demo-fra-ren-klone.md](docs/etterproving/c5-demo-fra-ren-klone.md).

## Medlemmer

- Sebastian Byfuglien
- Lars T Risøy
- Elias Wahlquist Sønsteng
