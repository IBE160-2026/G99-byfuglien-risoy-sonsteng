# 2026-12-01 — Story 3.3a: Analyse-API med tydelige avvisninger

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»; BMAD-workflowen `bmad-build` med tre underagenter som reviewere
- **Kontrollert av:** Lars Tellef Risøy (2026-12-05), med daterte tillegg nederst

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

Prompt 2 (2026-12-01 kl. 15:16, etter at implementeringen var ferdig):

> Jeg godkjenner specen, de syv presiseringene (HTTP-statuskoder, rekkefølge med sperre først, magic bytes for format, whitespace-only som NO_TEXT, manglende manifest som INTERNAL_ERROR, og [FORELØPIG] ordlyd for Sebastian) og implementasjonen av Story 3.3a.
>
> Gjør følgende nå:
> 1. Kjør `git fetch` og sjekk om PR #8 (`feat/3-1-demo-modus`) og PR #9 (`feat/3-2-aktivitetsforslag-og-kildeutdrag`) allerede er merget til `origin/main`:
>    - **Hvis begge er merget:** merge `origin/main` inn i `feat/3-3a-analyse-api`, kjør `npm test` og `npm run typecheck`, push og opprett PR mot `main`.
>    - **Hvis PR #9 fortsatt er åpen:** push `feat/3-3a-analyse-api` og opprett PR med `--base feat/3-2-aktivitetsforslag-og-kildeutdrag` (slik at diffen kun viser Story 3.3a).
> 2. Ta med i PR-beskrivelsen:
>    - Oppsummering av analyse-pipelinen i `POST /api/analyze`, testresultatene (337 grønne tester + 1 `todo`, `typecheck` og `build` OK) og de syv presiseringene fra specen.
>    - At `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY` og `MODEL_NOT_CONFIGURED` i `shared/feilkoder.ts` er `[FORELØPIG]` og venter på godkjenning fra Sebastian.
>    - At KI-loggen for Story 3.3a venter på kontroll (`Kontrollert av: ...`) fra Sebastian eller Lars.
>
> Gi meg lenken til PR-en når den er opprettet!

Promptene ble skrevet av Elias Wahlquist Sønsteng (brukernavn «Geiten» i Claude-prosjektet) og videreformidlet til Claude Code på Macen av prosjektets koordinator-Claude. Koordinatorens egne overleveringstekster er ikke gjengitt her, bortsett fra setningen om godkjenning som er sitert under.

## Hva KI leverte

- Spec etter BMAD-malen (`_bmad-output/implementation-artifacts/spec-3-3a-…md`) med I/O-matrise og triagelogg.
- `shared/`: seks nye feilkoder fra spinen, `ANALYSEMELDINGER` (én norsk melding per analysekode), `MAX_FILE_BYTES`, `MAX_TEXT_CHARS`, `AnalyzeResponse` og `FILNAVN_HEADER`.
- `server/core/analyse.ts`: `createAnalyse` med sperre (frigjøres i `finally`), størrelse, format ut fra `PK`/`%PDF`, uttrekk, `rensTekst`, `NO_TEXT`, `TEXT_TOO_LONG` og kjeden fra 3.2.
- `server/http/analyze.ts` og endringer i `app.ts`, `error-handler.ts` og `main.ts`; `server/adapters/model-not-configured.ts`.
- Tester: `tests/shared/feilkoder.test.ts`, `tests/server/analyse.test.ts`, `tests/server/analyze-http.test.ts`, `tests/server/analyse-ingen-skriving.test.ts`, utvidet `api.test.ts`, `startup.test.ts` og `helpers.ts`.

## Hva vi endret og hvorfor

- Valg som ikke står eksplisitt i storyen, og som KI tok og dokumenterte i specen: HTTP-statusene (409, 413, 415, 422, 502, 503), at sperren sjekkes før kroppen leses (rekkefølgen i Elias' prompt), at alle innholdstyper leses som rå bytes og ruten monteres før `express.json`, at «tom tekst» betyr tom sammenligningsnøkkel, og ordlyden [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY` (`MODEL_NOT_CONFIGURED` bruker eksempelteksten fra storyen og er også [FORELØPIG]). Manglende demo-manifest gir `INTERNAL_ERROR` uten innhold i loggen.
- KI skrev først HTTP-testen for tekstgrensen uten å regne med linjeskiftene mammoth legger til; rettet ved å måle tillegget, så grensen 100 000/100 001 er eksakt.
- Review med tre uavhengige reviewere ga 17 funn. Fire ble rettet: test av koblingen modus → leverandør i `main.ts`, andre parserfeil (for eksempel ukjent `Content-Encoding`) gir `UNSUPPORTED_FORMAT`, og strammere tester for skrivespionen og frigjort sperre. Ett ble utsatt til `deferred-work.md` (zip-bombe før tekstgrensen). Resten ble avvist med begrunnelse i specens triagelogg.

## Testing

- TDD: `feilkoder.test.ts`, `api.test.ts`, `analyse.test.ts` og `analyze-http.test.ts` var røde før koden fantes. Mutasjonskontroller: uten sperresjekk i ruten, med ruten montert etter `express.json`, med en midlertidig `writeFile` i kjernen og med invertert modusvalg i `main.ts` ble de aktuelle testene røde; alt tilbakestilt.
- Røyktest mot `server/main.ts` på port 3123: vanlig modus ga `MODEL_NOT_CONFIGURED` for .docx og `UNSUPPORTED_FORMAT` for tekst/JSON; demo-modus ga `DEMO_UNKNOWN_DOCUMENT` (manifestet er tomt). Ingen planfil ble opprettet.
- Etter review (Node 24.22.3, macOS): `npm test` 25 filer, 337 grønne og 1 todo; `npm run typecheck` uten feil; `npm run build` ok.
- Ikke testet: ekte testdokumenter (Lars' manifest er tomt) og klienten (Story 3.3b). Ingen manuelle kriterier i denne storyen (ingen UI); ordlyden [FORELØPIG] skal godkjennes av Sebastian.

## Kontroll og avvik

`bmad-build` sitt sjekkpunkt for godkjenning av specen ble tolket som gitt gjennom promptens beskjed om å implementere. *(Rettet 2026-12-02: Her stod «(godkjent av Geiten)». Den påstanden har ingen kilde i trådhistorikken. Den kom fra koordinator-Claudes overlevering til byggeøkten, ikke fra Elias. Se «Godkjenning av spec (sjekkpunkt)» under.)* Specen bør leses i PR-reviewen, og `bmad-code-review` kjøres i fersk økt, helst av et annet gruppemedlem.

## Godkjenning av spec (sjekkpunkt)

Tilføyd 2026-12-02 etter code review av PR #10, ut fra trådhistorikken i Claude-prosjektet, specen og commitene. Ingen godkjenning er konstruert i ettertid.

- 2026-12-01 kl. 14:57: Prompt 1 ba om `bmad-build` for Story 3.3a og om å stoppe før push og PR, med en oppsummering av «spec/valg». Den ba ikke eksplisitt om å stoppe etter specen.
- Kl. 14:58: Koordinator-Claude skrev i overleveringen til byggeøkten: «Geiten har godkjent at du tolker «implementer» som godkjenning av specen». Ingen melding fra Elias sier dette (prosjektchatten og trådene for 3.1, 3.2 og 3.3a er gjennomgått 2026-12-02). Sannsynlig opphav er Elias' godkjenning for Story 3.2 kl. 14:55, som koordinatoren generaliserte.
- Ca. kl. 15:02: Specen ble skrevet (route `dispatch`). Agenten stoppet ikke ved CHECKPOINT 1 og implementerte i samme økt.
- Kl. 15:15: Oppsummering til Elias med ferdig implementasjon og de sju valgene som ikke står i storyen.
- Kl. 15:16: Elias godkjente specen, de sju presiseringene (blant annet HTTP-statusene, som binder Story 3.3b og Epic 4) og implementasjonen skriftlig (prompt 2), etter implementeringen.
- Elias' vurdering (2026-12-02): Arbeidet er gjennomført av ham og godkjent av Lars, og han ser det ikke som et prosessavvik.
- Code review fra Lars Tellef Risøy (PR #10, 2026-12-01): «Request changes». Om forløpet skal regnes som prosessavvik etter gruppens regler, avklares mellom Elias og Lars.
- Tiltak: Koordinator-Claude videreformidler ikke godkjenninger Elias ikke har skrevet selv, og byggeøktene stopper etter specen (forslag til felles regel G5).

## Tillegg 2026-12-05: beslutning om CHECKPOINT 1 (Lars Tellef Risøy)

- Lars Tellef Risøy kan ikke bekrefte Elias' opplysning fra 2026-12-02 om at arbeidet var godkjent av Lars, ettersom han ikke husker det konkrete godkjenningsforløpet.
- Beslutning, på bakgrunn av den dokumenterte tidslinjen: Manglende gjennomføring av CHECKPOINT 1 i `bmad-build` før implementering føres som prosessavvik for Story 3.1, 3.2 og 3.3a.
- Avviket håndteres gjennom dokumentasjon, etterfølgende menneskelig kontroll og korrigering av arbeidsprosessen fremover. Det stilles ikke krav om ny implementering.
- Elias' vurdering over står uendret. Ingen tidligere godkjenning er lagt til i ettertid.
