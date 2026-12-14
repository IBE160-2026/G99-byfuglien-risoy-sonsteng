# C-5: demo-flyten fra ren klone

Kan en person utenfor gruppen, på en maskin uten gruppens nøkler, få appen i gang ved bare å følge [README](../../README.md) og gjennomføre kjerneflyten i demo-modus? Kravet står i Story 3.9 (`_bmad-output/planning-artifacts/epics.md`) og [testplanen §4](../testplan/testplan.md).

**Status C-5: oppfylt med forbehold (vurdering godkjent av Lars 14.12.2026, med dokumenterte metodiske forbehold).** Forsøk 1 (13.12) er uendret *ikke bestått*: deltakeren trengte hjelp med oppsettet. Retest 14.12 (samme deltaker): 9/9 steg selvstendig, bare README, 12 minutter, demo-modus, egen maskin uten gruppens nøkler. De tre siste forholdene er bekreftet i ettertid av Elias etter samtale med testpersonen, ikke målt underveis; se [retest-resultatet](../testplan/c5-retest-resultat-2026-12-14.md). Forbehold: læringseffekt (samme deltaker) og ukjent SHA. Kjerneflyten er på `main` siden 11.12 (Story 3.3b–3.8, #58). Intern prøve (ikke C-5) er bestått 2026-12-11; teknisk forkontroll 11.12 av `2a8874a` (Node 24.19.0) er ikke C-5.

## Regler for føringen

- C-5 føres først når en person utenfor gruppen har gjennomført den.
- Gruppens egen prøve føres i [Intern prøve](#intern-prøve-ikke-c-5) og er ikke C-5.
- C-5 dokumenteres adskilt fra en eventuell SM-1-økt med samme person (testplanen §5).
- Deltakeren oppgis med rolle, ikke med navn.
- Ingenting føres som bestått uten at det er gjennomført. Et steg som ikke er prøvd, føres som «ikke gjennomført».

## C-5: ekstern gjennomføring

| Felt | Verdi |
| --- | --- |
| Dato | 2026-12-13 |
| Person (rolle) | Ekstern deltaker (Deltaker 2), uten erfaring med programmering eller terminal |
| Utenfor gruppen, har ikke utviklet appen (ja/nei) | Ja |
| Maskin uten gruppens nøkler (ja/nei) | Ikke avklart (maskinen tilhører et gruppemedlem); retest 14.12: se over |
| Brukte bare README (ja/nei; hvis nei, hvilken hjelp) | Nei: hjelp med det tekniske oppsettet, ingen hjelp i appen |
| Commit | Ikke notert |
| Node.js-versjon | v26.7.0 |
| Operativsystem | Windows 11 |
| Nettleser og versjon | Google Chrome, versjon ikke notert |
| Støttet testdokument som ble brukt | `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` |

| Steg | Bestått / ikke bestått | Merknad |
| --- | --- | --- |
| 1. Klone repoet | Ikke selvstendig bestått | Med hjelp |
| 2. `npm ci` | Ikke selvstendig bestått | Med hjelp; fremsto som stillestående |
| 3. `npm run demo` starter appen i demo-modus | Ikke selvstendig bestått | Med hjelp; første forsøk startet i vanlig modus |
| 4. Åpne appen i nettleseren | Ikke selvstendig bestått | Med hjelp |
| 5. Laste opp et støttet testdokument | Bestått i appen | Trengte hjelp til å finne filene |
| 6. Gå gjennom forslagene | Bestått | 12 forslag |
| 7. Godkjenne minst ett forslag | Bestått | 2 godkjent, 10 avvist |
| 8. Fullføre gjennomgangen | Bestått |  |
| 9. Se aktiviteten i årshjulet | Bestått |  |

**Samlet resultat:** Ikke bestått. Kjerneflyten i demo-modus virket etter korrekt oppstart; installasjon og oppstart krevde hjelp. Rådataene er oppgitt av Elias Wahlquist Sønsteng og ført i `docs/testplan/c5-resultat-2026-12-13.md` (PR #80). README-versjonen deltakeren brukte, er ikke notert.

### Avvik og rettinger

| Avvik | Steg | Hva som ble rettet (commit/PR) | Kontrollert på nytt (dato, resultat) |
| --- | --- | --- | --- |
| Terminal, prosjektmappe, testfiler og riktig startkommando var vanskelig å finne | 1–5 | README for Windows-brukere utvidet (PR #74) | Retest 14.12: 9/9 steg selvstendig (samme deltaker), se retest-resultatet |

## C-5: retest 14.12.2026

Fullt resultat, bekreftelse og kravvurdering: [c5-retest-resultat-2026-12-14.md](../testplan/c5-retest-resultat-2026-12-14.md). Sammendrag: samme eksterne deltaker, ren klone, Windows 11, Chrome, Node.js 26.7.0, 9/9 steg bestått, 12 minutter (forsøk 1: 20). Demo-modus, egen maskin uten gruppens nøkler og bare README er bekreftet i ettertid av Elias. Eksakt SHA er ukjent. Forsøk 1 ovenfor beholdes uendret. Lars Tellef Risøy har 14.12.2026 godkjent kravvurderingen «oppfylt med forbehold»; forbeholdene er uendret.

## Intern prøve (ikke C-5)

**Bestått 2026-12-11** (Lars Tellef Risøy; gruppens egen prøve, ikke C-5). Resultatet er Lars' egen rapport, ført her uendret i innhold. Prøven er gjort på README-kandidaten fra branchen `feat/3-9-sensorens-vei` (klonet i stedet for `main`), ikke på `main`.

| Felt | Verdi |
| --- | --- |
| Dato | 2026-12-11 |
| Gjennomført av | Lars Tellef Risøy (medlem av gruppen) |
| Commit | `59fe9a701ecce705ececd3381c31e34b76630e6c` (`feat/3-9-sensorens-vei`) |
| Node.js-versjon | 24.19.0 |
| Operativsystem | Windows 11, PowerShell 5.1 |
| Nettleser og versjon | Microsoft Edge 158.0.4370.61 (64-bit) |
| Støttet testdokument som ble brukt | `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` |

| Steg | Bestått / ikke bestått | Merknad |
| --- | --- | --- |
| 1. Klone repoet | Bestått | Branchen `feat/3-9-sensorens-vei` ble klonet i stedet for `main` |
| 2. `npm ci` | Bestått | `esbuild`-advarselen om `allow-scripts` kom som README beskriver, uten konsekvens |
| 3. `npm run demo` starter appen i demo-modus | Bestått | Uten API-nøkkel |
| 4. Åpne appen i nettleseren | Bestått | Tom plan etter oppfriskning av nettleseren |
| 5. Laste opp et støttet testdokument | Bestått | Lars ba om hjelp til å finne testdokumentets filsti (se Avvik) |
| 6. Gå gjennom forslagene | Bestått | |
| 7. Godkjenne minst ett forslag | Bestått | |
| 8. Fullføre gjennomgangen | Bestått | |
| 9. Se aktiviteten i årshjulet | Bestått | |

I tillegg fungerte bytte av kalenderår og å opprette, vise, redigere og slette en aktivitet.

**Samlet resultat:** Bestått. README var tilstrekkelig bortsett fra at plasseringen av testdokumentet ikke var tydelig nok. Ingen andre feil eller uklarheter ble observert. Prøven er ikke C-5: deltakeren er medlem av gruppen og fikk hjelp til filstien. **Ekstern C-5 gjensto da prøven ble gjort** (senere utført, se øverst).

**Avvik og rettinger:** Brukeren trengte hjelp til å finne testdokumentets filsti. README presisert 2026-12-11 (steg 1 under «Fra dokument til årshjul» sier nå at testdokumentene ligger i `testdata/` i den klonede mappen). Ikke gjentatt.

## Teknisk forkontroll 2026-12-05 (KI-agent, verken C-5 eller intern prøve)

Kjørt av Claude Code på utviklerens egen maskin. Ingen nettleser er brukt, og kjerneflyten er ikke prøvd.

Miljø: Windows 11 Pro 10.0.26300, Node.js 24.19.0, npm 11.17.0. Commit `cbae060` (`origin/main`). Node.js 26 er ikke prøvd lokalt; CI-kjøringen for `cbae060` var grønn på Node 24 og 26.

### Ren klone

Klonet fra GitHub til en ny midlertidig mappe, uten `.env` og uten `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `DEMO_MODE`, `PORT` eller `DATA_FILE` i skallet. `git ls-remote` uten innlogging virket (repoet er offentlig). Maskinens npm-hurtiglager var ikke tømt.

| Kontroll | Resultat |
| --- | --- |
| `npm ci` | Fullført, 0 sårbarheter meldt; `allow-scripts`-advarsel for `esbuild` |
| `npm run typecheck` | Grønn |
| `npm test` | Grønn: 177 tester i 13 filer |
| `npm run build` | Grønn |
| `npm run demo`, `GET /api/status` | `{"demoMode":true}` på `http://127.0.0.1:3000` |
| `GET /` og `GET /api/activities` | Forsiden (HTML) og tom plan |
| Ny instans mens port 3000 var i bruk | Avsluttet med melding om opptatt port og `PORT` |
| `PORT=3001` satt fra PowerShell og fra Git Bash | Svarte på port 3001 |
| `npm run demo` med `.env` som satte `PORT=3999` | Svarte på 3000 (`.env` ikke lest) |
| `npm start` med samme `.env` / uten `.env` | Svarte på 3999 / 3000, `{"demoMode":false}` |
| `npm run dev`, `GET /api/status` via port 5173 | `{"demoMode":false}` |
| Skadet planfil og ukjent `schemaVersion`, `GET /api/activities` | `STORE_CORRUPT` med filsti; skadet fil uendret |
| Skadet fil gitt nytt navn, uten omstart | Tom plan |
| `npm --version` i PowerShell med kjøringspolicy `Restricted` | `npm` blokkert, `npm.cmd` virket |

### Hemmeligheter og planfil utenfor Git

Kjørt etter `git fetch --all` i et fullstendig (ikke grunt) arbeidstre, over alle lokale og hentede referanser.

| Kommando | Resultat |
| --- | --- |
| `git check-ignore -v .env data/plan.json` | Begge ignorert (`.gitignore`: `.env` og `data/`) |
| `git ls-files -- .env '.env.*' data/` | Bare `.env.example`, uten verdier |
| `git log --all --diff-filter=A --name-only -- .env data/` | Ingen treff |
| `git log --all -G"sk-ant-"` | To treff, ingen nøkler: `744308c` (oppdiktet testverdi i `tests/server/activities.test.ts`) og `f8d6ac4` (selve søkekommandoen i spesifikasjonen for 3.9) |
| `git log --all -G"sk-ant-[A-Za-z0-9_-]{20,}"` | Ingen treff |
| `git log --all -p -G"ANTHROPIC_(API_KEY\|MODEL)[ \t]*="`, tillagte linjer med verdi | Ett treff: oppdiktet verdi `sk-test` i en test |
| `git log --all -G` med mønstre for OpenAI-, GitHub-, AWS- og Google-nøkler og private nøkler | Ingen treff |

**Begrensning:** mønstersøk finner bare kjente nøkkelformer. Det beviser ikke at historikken er fri for alle hemmeligheter. Spesifikasjonen for 3.9 og dette dokumentet inneholder selv søkemønsteret `sk-ant-` og vil gi treff etter commit. SHA-en C-5 ble gjennomført på er ukjent, så kontrollen kan ikke gjentas på den. Den er i stedet gjentatt på `291ea9c` (code review av 3.9, 14.12): `.env` og `data/` er ignorert og aldri lagt til, og ingen treff på lange `sk-ant-`-nøkler.

## Teknisk forkontroll 2026-12-08 (KI-agent, verken C-5 eller intern prøve)

Kjørt av Claude Code på utviklerens egen maskin. Ingen nettleser; kjerneflyten i grensesnittet er ikke prøvd.

Miljø: Windows 11 Pro 10.0.26300, Node.js 24.19.0, npm 11.17.0. Ren klone fra GitHub av `feat/3-9-sensorens-vei`, commit `077c765`, uten `.env` og uten nøkkel. Node.js 26 er ikke prøvd lokalt.

| Kontroll | Resultat |
| --- | --- |
| `npm ci` | Fullført; `allow-scripts`-advarsel for `esbuild` |
| `npm run typecheck` | Grønn |
| `npm test` | Grønn: 2196 tester i 77 filer |
| `npm run demo` med `PORT=3131` | Terminalen viser demo-modus og full sti til planfilen; `GET /api/status` gir `{"demoMode":true}`, `GET /` forsiden, `GET /api/activities` tom plan |
| `POST /api/analyze` med alle sju dokumentene i `testdata/` | TEST-01–04 og TEKNISK-03 gir forslag, TEKNISK-02 tom liste, TEKNISK-01 `NO_TEXT` |
| `.env` og `data/` | Ignorert; bare `.env.example` er sporet; ingen treff i historikken |
| `git log --all -G` for lang `sk-ant-`-nøkkel | Ingen treff |

SHA-en C-5 ble gjennomført på er ukjent, så kontrollen kan ikke gjentas på den. Den er i stedet gjentatt på `291ea9c` (code review av 3.9, 14.12): `.env` og `data/` er ignorert og aldri lagt til, og ingen treff på lange `sk-ant-`-nøkler.
