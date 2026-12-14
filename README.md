# G99 — Sambandet

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Sambandet er et lokalt, KI-assistert årshjul: troppssjefen ser og vedlikeholder årets aktiviteter, og kan la en språkmodell foreslå aktiviteter fra et dokument som så gjennomgås før de lagres. Grensesnittet bruker foreløpig navnet «Årshjul (arbeidstittel)».

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

> **Status:** prosjektskjelett (Story 1.1), varig lagring av aktiviteter via API-et (Story 1.2), årshjulet (Story 1.3), kategorifordeling og tegnforklaring (Story 1.4), skjemaet «Ny aktivitet» med feltvalidering (Story 1.5 og 1.6), månedsvisningen (Story 2.1), aktivitetene i månedsrutenettet (Story 2.2), dagsoversikten (Story 2.3), aktivitetsdetaljene (Story 2.4), redigering av aktiviteter (Story 2.5) og sletting med bekreftelse (Story 2.6). Appen viser antall aktiviteter per måned for et valgt kalenderår, med inntil to kategorimerker for de største kategoriene i hver måned, «+N øvrige aktiviteter» for resten og en tegnforklaring for kategorikodene, og man kan bla mellom år. Man kan åpne en måned med norske ukenumre (ISO 8601) og bla mellom månedene. Aktivitetene vises som blokker over dagene de berører, med kategorikode og merking når de fortsetter; har en dag flere enn to, står resten bak «+N flere», som åpner en liste under rutenettet med alle aktivitetene den dagen. En blokk eller en rad åpner aktivitetens detaljer i en modal (tittel, datoer, kategori, ansvarsområde og merknader), og «Rediger» bytter innholdet i samme modal til skjemaet, der alle feltene kan endres og lagres med de samme reglene som for nye aktiviteter. «Slett» viser en bekreftelse i samme modal; en slettet aktivitet fjernes fra alle perioder den berører, og slettingen kan ikke angres. Nye aktiviteter kan opprettes i et skjema som viser feil ved forlatt felt og i en feiloppsummering, teller tegnene i merknadene og spør før «Avbryt» eller Esc forkaster endringer. Dokumentanalysen finnes i API-et (`POST /api/analyze`), og i grensesnittet kan man laste opp et dokument og se analysen (Story 3.3b); forslagene kan gjennomgås med kildeutdrag, redigeres, godkjennes eller avvises, og gjennomgangen kan fullføres eller forkastes (Story 3.4–3.8).

## Krav

- **Node.js 24 eller 26** (LTS). Andre versjoner støttes ikke.
- **Nettleser:** siste versjon av Microsoft Edge og Google Chrome støttes og testes. Firefox og Safari stikkprøves manuelt.

Appen kjøres bare lokalt på din egen maskin. Serveren lytter bare på `127.0.0.1` og er ikke tilgjengelig fra andre maskiner.

## Installasjon

```sh
npm ci
```

## Kjøre appen

| Kommando | Hva den gjør |
| --- | --- |
| `npm run demo` | Bygger klienten og starter appen i demo-modus på <http://127.0.0.1:3000>. Trenger ingen API-nøkkel og leser aldri `.env`. |
| `npm start` | Starter appen i vanlig modus. Leser `.env` hvis den finnes. Kjør `npm run build` først for å få grensesnittet. |
| `npm run dev` | Utviklingsmodus: Vite på <http://127.0.0.1:5173> og serveren med automatisk omstart. Vite sender `/api` videre til serveren. Leser `.env` hvis den finnes. |

Appen starter også uten `.env` og uten API-nøkkel.

### Konfigurasjon

Kopier `.env.example` til `.env` og fyll inn det du trenger. `.env` committes aldri.

| Variabel | Standard | Betydning |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | – | Nøkkel til språkmodellen. Leses bare av serveren. |
| `ANTHROPIC_MODEL` | – | Modellen som brukes til dokumentanalyse. |
| `DEMO_MODE` | av | `true` eller `1` slår på demo-modus (samme som flagget `--demo`). |
| `PORT` | `3000` | Porten serveren lytter på. Er porten opptatt, velg en annen, for eksempel `PORT=3001`. |
| `DATA_FILE` | `data/plan.json` | Planfilen. Mappen `data/` er gitignored. |

Modus (vanlig eller demo) skrives i terminalen ved oppstart og kan ikke endres mens appen kjører.

### Vanlig modus med språkmodellen

I vanlig modus analyseres dokumenter med en språkmodell fra Anthropic, foreløpig gjennom API-et (`POST /api/analyze`).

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

En analyse har en samlet frist på 120 sekunder, medregnet tekstuttrekket og et eventuelt nytt forsøk. Går fristen ut, avbrytes kallet til språkmodellen, og svaret er `ANALYSIS_TIMEOUT`. Planen er uendret. Fristen gjelder også i demo-modus.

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

Ikke prøvd i denne kjøringen: å fullføre et forslag fra dokumentet (prøvd er forkasting), og hva modellen returnerte i detalj er ikke notert. Det er én kjøring med én modell, ett dokument og én maskin; den sier ikke noe om andre injeksjonsforsøk. Detaljer og en separat agentprøve med ugyldig nøkkel står i [docs/testplan/teknisk-03-resultat-2026-12-13.md](docs/testplan/teknisk-03-resultat-2026-12-13.md). Story 4.3 sluttføres via BMAD-workflowen; statusen står i `_bmad-output/implementation-artifacts/sprint-status.yaml`.

### Lagring

Planen lagres i én JSON-fil (`DATA_FILE`, standard `data/plan.json`). Stien skrives i terminalen ved oppstart. Mappen opprettes ved første lagring, og en manglende eller tom fil betyr en tom plan.

- Hver lagring skrives først til en midlertidig fil i samme mappe og erstatter deretter planfilen. Feiler lagringen, er planfilen uendret.
- Kan planfilen ikke leses (skadet fil eller ukjent `schemaVersion`), viser appen en melding med filstien og endrer ikke filen. Ta en kopi av filen og flytt den eller gi den nytt navn for å starte med en tom plan.
- Flere faner eller vinduer synkroniseres ikke: endringer fra én fane vises i en annen først når siden lastes på nytt.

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
eval-rapporter/  Rapporter fra kvalitetsmålingen (bare fiktive data)
```

Arkitekturen er beskrevet i `_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md`.

### CSS

Alle farger, typografi, avrundinger og avstander fra DESIGN.md er definert én gang som CSS custom properties i `client/src/styles/global.css`. Den filen har også felles stiler for fokusring, knapper (`.button--primary`, `.button--secondary`) og paneler.

Hver komponent har sin egen vanlige CSS-fil ved siden av komponenten (for eksempel `App.tsx` og `App.css`), som importeres fra komponenten. Klassenavn har komponentnavnet som prefiks (for eksempel `.app-header__product`) for å unngå kollisjoner. Komponent-CSS bruker bare variablene fra `global.css`, aldri egne fargekoder, og oransje (`--color-focus`) brukes bare til tastaturfokus. Ingen komponent- eller UI-bibliotek brukes.

## Medlemmer

- Sebastian Byfuglien
- Lars T Risøy
- Elias Wahlquist Sønsteng
