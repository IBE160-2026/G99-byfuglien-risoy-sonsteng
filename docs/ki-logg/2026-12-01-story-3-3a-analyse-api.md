# 2026-12-01 — Story 3.3a: Analyse-API med tydelige avvisninger

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»; BMAD-workflowen `bmad-build` med tre underagenter som reviewere
- **Kontrollert av:** åpen (kontrolleres i PR-reviewen)

## Oppgave

Bygge `POST /api/analyze` med pipeline i fast rekkefølge, sperre for én analyse om gangen, grenser for fil og tekst, felles norske meldinger i `shared/feilkoder.ts` og `MODEL_NOT_CONFIGURED` i vanlig modus før Epic 4 (FR-15–FR-20, NFR-2, NFR-4, AD-8, AD-10, AD-12). Branchen `feat/3-3a-analyse-api` går ut fra `feat/3-2-aktivitetsforslag-og-kildeutdrag` (PR #8 og #9 er ikke merget), så synkronisering mot `main` gjenstår.

## Prompt (ordrett)

> Vi starter nå **Story 3.3a** (`3-3a-analyse-api-med-tydelige-avvisninger`).
>
> Gjør følgende steg for steg:
> 1. Kjør `git fetch` og sjekk status. Opprett ny feature-branch `feat/3-3a-analyse-api` utgått fra `feat/3-2-aktivitetsforslag-og-kildeutdrag` (slik at vi bygger direkte oppå tekstuttrekk/demo-adapter fra PR #8 og `lagAktivitetsforslag` fra PR #9; vi synkroniserer mot `main` så snart PR #8 og #9 er merget).
> 2. Start BMAD-bygging med hele story-nøkkelen `3-3a-analyse-api-med-tydelige-avvisninger` (`bmad-build`) i tråd med `AGENTS.md`, `ARCHITECTURE-SPINE.md` (`AD-2`, `AD-10`, `AD-12`, `AD-14`, `AD-16`, `AD-18`), `epics.md` og `_bmad/custom/bmad-build.toml` (TDD-regelen G4):
>    - Implementer serverens analyse-endepunkt og pipeline i fast rekkefølge med tydelige feilkoder fra `shared/feilkoder.ts`:
>      - Avvis hvis analyse allerede pågår (`ANALYSIS_BUSY`).
>      - Avvis ugyldig filformat eller for stor fil (`MAX_FILE_BYTES` = 10 MiB).
>      - I vanlig modus (når språkmodell ikke er konfigurert ennå, før Story 4.1): returner samordnet `MODEL_NOT_CONFIGURED` med felles tekst i `shared/feilkoder.ts` (nevner modell og API-nøkkel, viser til README og demo-modus `[FORELØPIG]`).
>      - Trekk ut tekst kun i minnet (ingen lagring til disk og ingen logging av dokumentinnhold eller hemligheter, NFR-2), avvis tomme/skannede dokumenter uten uttrekkbar tekst, kjør `AnalysisProvider` og send resultatet gjennom `lagAktivitetsforslag` (Story 3.2).
>    - Skriv enhetstester og HTTP-integrasjonstester i `tests/server/` først (TDD) for alle avvisningskoder, samtidige kall (`ANALYSIS_BUSY`), gyldig demo-flyt og at dokumentinnhold ikke logges.
> 3. Kjør `npm test`, `npm run typecheck` og `npm run build` og bekreft at alt er grønt.
>
> Stopp før du pusher eller oppretter PR, og gi meg en oppsummering av spec/valg, hva som er bygget og testresultatene.

## Hva KI leverte

- Spec etter BMAD-malen (`_bmad-output/implementation-artifacts/spec-3-3a-…md`) med I/O-matrise og triagelogg.
- `shared/`: seks nye feilkoder fra spinen, `ANALYSEMELDINGER` (én norsk melding per analysekode), `MAX_FILE_BYTES`, `MAX_TEXT_CHARS`, `AnalyzeResponse` og `FILNAVN_HEADER`.
- `server/core/analyse.ts`: `createAnalyse` med sperre (frigjøres i `finally`), størrelse, format ut fra `PK`/`%PDF`, uttrekk, `rensTekst`, `NO_TEXT`, `TEXT_TOO_LONG` og kjeden fra 3.2.
- `server/http/analyze.ts` og endringer i `app.ts`, `error-handler.ts` og `main.ts`; `server/adapters/model-not-configured.ts`.
- Tester: `tests/shared/feilkoder.test.ts`, `tests/server/analyse.test.ts`, `tests/server/analyze-http.test.ts`, `tests/server/analyse-ingen-skriving.test.ts`, utvidet `api.test.ts`, `startup.test.ts` og `helpers.ts`.

## Hva vi endret og hvorfor

- Valg som ikke står eksplisitt i storyen, og som KI tok og dokumenterte i specen: HTTP-statusene (409, 413, 415, 422, 502, 503), at sperren sjekkes før kroppen leses (Geitens rekkefølge), at alle innholdstyper leses som rå bytes og ruten monteres før `express.json`, at «tom tekst» betyr tom sammenligningsnøkkel, og ordlyden [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY`. Manglende demo-manifest gir `INTERNAL_ERROR` uten innhold i loggen.
- KI skrev først HTTP-testen for tekstgrensen uten å regne med linjeskiftene mammoth legger til; rettet ved å måle tillegget, så grensen 100 000/100 001 er eksakt.
- Review med tre uavhengige reviewere ga 17 funn. Fire ble rettet: test av koblingen modus → leverandør i `main.ts`, andre parserfeil (for eksempel ukjent `Content-Encoding`) gir `UNSUPPORTED_FORMAT`, og strammere tester for skrivespionen og frigjort sperre. Ett ble utsatt til `deferred-work.md` (zip-bombe før tekstgrensen). Resten ble avvist med begrunnelse i specens triagelogg.

## Testing

- TDD: `feilkoder.test.ts`, `api.test.ts`, `analyse.test.ts` og `analyze-http.test.ts` var røde før koden fantes. Mutasjonskontroller: uten sperresjekk i ruten, med ruten montert etter `express.json`, med en midlertidig `writeFile` i kjernen og med invertert modusvalg i `main.ts` ble de aktuelle testene røde; alt tilbakestilt.
- Røyktest mot `server/main.ts` på port 3123: vanlig modus ga `MODEL_NOT_CONFIGURED` for .docx og `UNSUPPORTED_FORMAT` for tekst/JSON; demo-modus ga `DEMO_UNKNOWN_DOCUMENT` (manifestet er tomt). Ingen planfil ble opprettet.
- Etter review (Node 24.22.3, macOS): `npm test` 25 filer, 337 grønne og 1 todo; `npm run typecheck` uten feil; `npm run build` ok.
- Ikke testet: ekte testdokumenter (Lars' manifest er tomt) og klienten (Story 3.3b). Ingen manuelle kriterier i denne storyen (ingen UI); ordlyden [FORELØPIG] skal godkjennes av Sebastian.

## Kontroll og avvik

`bmad-build` sitt sjekkpunkt for godkjenning av specen ble tolket som gitt gjennom promptens beskjed om å implementere (godkjent av Geiten). Specen bør leses i PR-reviewen, og `bmad-code-review` kjøres i fersk økt, helst av et annet gruppemedlem.
