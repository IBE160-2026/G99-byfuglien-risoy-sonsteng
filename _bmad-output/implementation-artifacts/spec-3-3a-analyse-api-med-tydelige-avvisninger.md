---
title: 'Story 3.3a: Analyse-API med tydelige avvisninger'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'd934035ef36df06b5b7e64bdaf50b6e4274a580a'
context:
  - '{project-root}/_bmad-output/planning-artifacts/epics.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Kjeden fra Story 3.2 (`lagAktivitetsforslag`) og adapterne fra 3.1 kan ikke nås over HTTP. Det finnes ingen `POST /api/analyze`, ingen sperre, ingen grenser for fil og tekst, og ingen felles norske meldinger for analysefeilene.

**Approach:** Ren pipeline med sperre i `server/core/analyse.ts`, tynn rute i `server/http/analyze.ts`, meldingstekster og nye koder i `shared/feilkoder.ts`, grenser i `shared/grenser.ts`, `AnalyzeResponse` og filnavn-header i `shared/api.ts`, og en leverandør for vanlig modus som alltid gir `MODEL_NOT_CONFIGURED`. Test først (G4).

## Boundaries & Constraints

**Always:** Fast rekkefølge (AD-8): sperre → størrelse → magiske byte → `TextExtractor` → `rensTekst` → tom tekst → `tellTegn` mot `MAX_TEXT_CHARS` → `lagAktivitetsforslag`. Første feil stopper resten. Sperren frigjøres i `finally`. Alt i minnet; ingen skriving til disk og ingen dokumenttekst, kildeutdrag eller merknader i logg (NFR-2, C-7). Feil som `{ code, message }` med tekst fra `shared/`. Filnavn og `Content-Type` påvirker aldri formatet.

**Never:** Klient/F6 (3.3b). Frist, `AbortSignal` fra frist, nytt forsøk og `ANALYSIS_TIMEOUT` (Epic 4). Anthropic-adapter. Automatisk overgang til demo-modus. Endring av kjeden fra 3.2, demo-adapteren eller råskjemaet. Nye feilkoder utenfor spinens liste.

## I/O & Edge-Case Matrix

| Scenario | Input | Resultat |
|----------|-------|----------|
| Størrelse | 10 485 760 / 10 485 761 byte | går videre / 413 `FILE_TOO_LARGE`, også direkte uten klient |
| Format | `PK…` / `%PDF…` / PNG kalt `.docx` / tom kropp | docx / pdf / 415 `UNSUPPORTED_FORMAT` / 415 |
| Uttrekk | avkortet .docx | 422 `DOCUMENT_UNREADABLE`, ny analyse virker etterpå |
| Tom tekst | skannet PDF, bare hvitt rom | 422 `NO_TEXT` |
| Tekstgrense | 100 000 / 100 001 kodepunkter (renset) | går videre / 413 `TEXT_TOO_LONG` |
| Samtidig | kall 2 mens kall 1 pågår | kall 2: 409 `ANALYSIS_BUSY`; kall 1 uendret |
| Demo, kjent | testdokument | 200 `{ demoMode: true, forslag }`, likt hver gang |
| Demo, tomt svar | dokument uten aktiviteter | 200 `forslag: []` |
| Demo, ukjent | annen tekst | 422 `DEMO_UNKNOWN_DOCUMENT` |
| Strukturfeil | ugyldig råsvar | 502 `ANALYSIS_FAILED` |
| Vanlig modus | gyldig tekst | 503 `MODEL_NOT_CONFIGURED`, ingen nettverkskall |

</frozen-after-approval>

## Code Map

- `shared/feilkoder.ts` -- legg til `FILE_TOO_LARGE`, `UNSUPPORTED_FORMAT`, `NO_TEXT`, `TEXT_TOO_LONG`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED`; `ANALYSEMELDINGER` for de ni analysekodene.
- `shared/grenser.ts` -- `MAX_FILE_BYTES`, `MAX_TEXT_CHARS`.
- `shared/api.ts` -- `AnalyzeResponse` (strengt), `FILNAVN_HEADER`; HTTP-statusene i toppkommentaren.
- `shared/tekst.ts` -- `rensTekst`, `sammenligningsnokkel`, `tellTegn`; gjenbrukes uendret.
- `server/core/forslag.ts` -- `lagAktivitetsforslag`, `AnalysisFailedError`; ikke endre.
- `server/core/ports.ts` -- `Dokumentformat`, porter, feilklasser; legg til `ModelNotConfiguredError`.
- `server/core/analyse.ts` (ny) -- `AnalyseAvvistError`, `formatFraInnhold`, `createAnalyse({ textExtractor, analysisProvider })` med `opptatt` og `analyser(bytes, signal)`.
- `server/adapters/model-not-configured.ts` (ny) -- leverandør for vanlig modus.
- `server/http/analyze.ts` (ny) -- sperresjekk, `express.raw` med grense og alle innholdstyper, svar.
- `server/http/app.ts` -- monter analyseruten før `express.json`; `analyse` blir påkrevd i `AnalyseAdaptere`.
- `server/http/error-handler.ts` -- kjernefeil fra analysen → kode, status og melding fra `shared/`.
- `server/main.ts` -- koble demo-adapter eller `model-not-configured`.
- `tests/server/helpers.ts`, `tests/server/kontrolldokumenter.ts` -- testserver, rå forespørsel (utvides med bytes og header), kontrolldokumenter.

## Tasks & Acceptance

**Execution (hver rad: test først, se rød, så grønn):**
- [x] `tests/shared/feilkoder.test.ts`, `tests/shared/api.test.ts` + `shared/*` -- koder, faste tekster, demo-setningen bare for `ANALYSIS_FAILED`/`MODEL_NOT_CONFIGURED`, ingen melding er en kode, `AnalyzeResponse`.
- [x] `tests/server/analyse.test.ts` + `server/core/analyse.ts` -- rekkefølge med spioner, grenser, magiske byte, skannet PDF, skadet .docx, rensing før grense og leverandør, sperre (blokkerende leverandør) frigjort etter suksess og hver feil.
- [x] `tests/server/analyze-http.test.ts` + `server/http/*`, adapter, `main.ts` -- HTTP for hver rad i matrisen, filnavn-header og `Content-Type` ignoreres, planfil og datamappe uendret, `console` uten dokumentinnhold, manglende manifest → `INTERNAL_ERROR` uten innhold i logg, vanlig modus uten `fetch`.
- [x] `tests/server/analyse-ingen-skriving.test.ts` -- spion på skrivefunksjonene i `node:fs`/`node:fs/promises` under alle utfall.
- [x] Review av PR #10 (2026-12-02), test først eller kontrollert med mutasjon: 100 000 emoji godtas (kodepunkter), bare hvitt rom over grensen gir `NO_TEXT`, `demoMode: false` i vellykket svar i vanlig modus, kodet filnavn i loggtesten, flere skrivefunksjoner og `fs.promises` i spionen, ny analyse etter 413, planfilen uendret etter `ANALYSIS_FAILED` og `INTERNAL_ERROR`, testene bruker `formatFraInnhold` fra kjernen.
- [x] `tests/server/origin-check.test.ts` + `server/http/origin-check.ts`, `server/http/app.ts`, `vite.config.ts` -- Origin-sjekk for `/api` (presisering av AD-1 2026-12-02): egen adresse via 127.0.0.1 og localhost godtas, kall uten Origin godtas, fremmed opphav, `null`, feil port og https gir 403 med ren tekst; Vite-proxyen skriver om Origin.
- [x] Demo-flyten med Lars' ekte testdokumenter (kjent dokument og dokument uten aktiviteter), sammen med FR-30 og feltstatus fra Story 3.2 -- `tests/server/analyze-demo-dokumenter.test.ts`.
- [x] Re-review av PR #10 (2026-12-02): Vite-proxyen skriver bare om utviklingsserverens egen Origin; fremmed og `null` går uendret gjennom. Vert- og Origin-sjekken svarer `{ code, message }` (AD-17) med eksisterende kode.
- Overført til Story 3.3b (ikke utført her): ordlyden [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED` og de to 403-meldingene (`server/http/host-check.ts`, `server/http/origin-check.ts`) godkjennes av Sebastian (manuelt). Elias og Sebastian har godkjent utsettelsen (2026-12-05, se Spec Change Log). Ordlyden er ikke godkjent ennå.

**Acceptance Criteria:** som i Story 3.3a i `epics.md`. Alle verifiseres automatisk. Manuelt (ikke del av denne storyen): ordlyd merket [FORELØPIG] godkjennes av Sebastian, overført til Story 3.3b 2026-12-05. Demo-flyten med de ekte testdokumentene er verifisert 2026-12-05 (`tests/server/analyze-demo-dokumenter.test.ts`).

## Design Notes

- HTTP-status (spinen avgjør ikke): 413 for størrelse og tekstgrense, 415 format, 422 uleselig/tom/ukjent demo, 409 opptatt, 502 `ANALYSIS_FAILED`, 503 `MODEL_NOT_CONFIGURED`.
- Sperren sjekkes før kroppen leses (rekkefølgen i Elias' prompt; kjernen tar ikke imot noen ny analyse), og settes i kjernen, som er autoriteten. Størrelsen sjekkes både av `express.raw` og i kjernen.
- Express sin «entity.too.large» på analyseruten gjøres om til `FILE_TOO_LARGE` i ruten; den globale feilhåndtereren lager svaret.
- «Tom tekst» = `sammenligningsnokkel(tekst) === ''`.
- `AbortSignal` er en ny `AbortController` per kall uten frist; Epic 4 legger til frist.

## Verification

**Commands:**
- `npm test` -- grønt
- `npm run typecheck` -- grønt
- `npm run build` -- grønt

## Implementation Notes

- Implementert direkte i hovedøkten (ikke underagent), som i 3.2, test først per oppgave. Røde før koden: `feilkoder.test.ts`/`api.test.ts` (manglende eksporter), `analyse.test.ts` og `analyze-http.test.ts` (manglende moduler). Ruten og sperresjekken ble kontrollert med mutasjon: uten sperresjekk før kroppen leses blir sperretesten rød; montert etter `express.json` blir `Content-Type`-testen rød. Skrivespionen ble kontrollert med en midlertidig `writeFile` i kjernen (8 røde), deretter tilbakestilt.
- Tekstgrensen over HTTP måler først hvor mange linjeskift mammoth legger til, så 100 000/100 001 er eksakt også gjennom ekte uttrekk.
- Mangler demo-manifestet, gir ruten `INTERNAL_ERROR` (500) og loggen bare `Error (ENOENT)`, uten sti eller innhold (avgjør første punkt i `deferred-work.md` fra 3.1).
- Røyktest mot `server/main.ts` på port 3123: vanlig modus gir `MODEL_NOT_CONFIGURED` for .docx og `UNSUPPORTED_FORMAT` for tekst/JSON; demo-modus gir `DEMO_UNKNOWN_DOCUMENT` for kontroll-docx (manifestet er tomt). Ingen planfil ble opprettet.

## Spec Change Log

- **2026-12-02, etter code review av PR #10 (Lars Tellef Risøy), godkjent av Elias Wahlquist Sønsteng:**
  - Status endret fra `done` til `in-progress`. Demo-kriteriene mot ekte testdokumenter er ikke oppfylt, og uferdige delleveranser merges ikke.
  - Nye oppgaver for testhullene fra reviewen og Origin-sjekken (utført), og åpne oppgaver for demo-flyten med testdokumentene og ordlyden [FORELØPIG].
  - Origin-sjekken er en presisering av AD-1 ført i spinens `.memlog.md` (funn D1 i reviewen). Svaret er 403 med ren tekst som vertssjekken, så ingen ny feilkode.
  - Sjekkpunkt: Specen ble skrevet og implementert i samme økt 2026-12-01 uten stopp ved CHECKPOINT 1 i `bmad-build`. Elias godkjente specen, de sju presiseringene og implementasjonen skriftlig kl. 15:16, etter implementeringen. Se KI-loggen `docs/ki-logg/2026-12-01-story-3-3a-analyse-api.md`.

- **2026-12-05, etter re-review av PR #10 (Lars Tellef Risøy, 2026-12-02):**
  - Origin-sjekken kunne omgås i `npm run dev` fordi proxyen skrev om enhver Origin. Den skriver nå bare om `http://127.0.0.1:5173` og `http://localhost:5173`.
  - 403 med ren tekst er fjernet. Vert- og Origin-sjekken svarer `{ code: 'VALIDATION_FAILED', message }` etter AD-17, uten ny kode og uten unntak. Valget av kode er foreslått av KI-agenten og bekreftet av Elias Wahlquist Sønsteng 2026-12-05. Meldingene er [FORELØPIG].
  - Kommentaren i `shared/api.ts` sa at planen er uendret ved `INTERNAL_ERROR`; utfallet er ukjent (spinen, «Tapt svar»).
  - Oppfølging til senere stories er ført i `deferred-work.md`.
- **2026-12-05, nettleserkontroll av Origin-sjekken (C1):** `npm run dev` på `e19df81`, headless Edge 158, `POST /api/analyze` med ugyldig innhold. Egen app på `127.0.0.1:5173` og `localhost:5173` slapp gjennom (415 `UNSUPPORTED_FORMAT`). Fremmede sider på port 8999 ga 403 gjennom proxyen og direkte mot serveren. `null`-opphav ga 403 `VALIDATION_FAILED` ved skjema-POST fra en `data:`-side; `fetch` derfra stoppet i nettleseren uten status. Ikke prøvd i andre nettlesere eller i en synlig, manuell økt. Utført av Claude Code, godkjent av Lars Tellef Risøy.
- **2026-12-05, CHECKPOINT 1:** Lars Tellef Risøy har besluttet at den manglende gjennomføringen før implementering føres som prosessavvik. Ingen ny implementering kreves. Se tillegget i KI-loggen.
- **2026-12-05, status (manuell redigering):** `sprint-status.yaml` er redigert manuelt til `in-progress`, etter regelen i statussteget i `bmad-code-review` (`step-04-present.md`) om uløste punkter. Workflowen er ikke kjørt, verken på nytt eller for dette steget. Det avviker fra regelen i AGENTS.md om at statusene settes av workflowene. `done` settes gjennom workflowen når kvalitetsportene er oppfylt.
- **2026-12-05, ordlydsgodkjenningen utsatt til Story 3.3b:** Elias Wahlquist Sønsteng og Sebastian Byfuglien har godkjent utsettelsen; meddelt av Lars Tellef Risøy 2026-12-05. Det er ikke funnet skriftlig godkjenning fra dem i PR #8–10. Beslutningen gjelder tidspunktet, ikke ordlyden: `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED` og de to 403-meldingene (`server/http/host-check.ts`, `server/http/origin-check.ts`) står fortsatt som [FORELØPIG]. Oppgaven er ført som akseptansekriterium i Story 3.3b i `epics.md` og i `deferred-work.md`. Flyttingen er behandlet i tillegget til `sprint-change-proposal-2026-12-05.md`.
- **2026-12-05, avslutning i `bmad-code-review` (`done`):** Etter instruks fra Lars Tellef Risøy ble workflowen utført fra `step-04-present.md`, punkt 6, med de eksisterende reviewfunnene; stegene 1–3 og selve reviewen er ikke kjørt på nytt. Ingen `decision-needed`- eller `patch`-funn står uløst. Utsatte funn (`defer`), blant dem utpakket størrelse i tekstuttrekket (medium, ikke verifisert) og W1, W2 og N3, står i `deferred-work.md` og regnes ikke som uløste. Nettleserkontrollen av Origin-sjekken (C1) er utført; ordlydsgodkjenningen er flyttet til Story 3.3b ved correct course. Kvalitetsporter: PR #8–10 er godkjent av Lars Tellef Risøy (annet gruppemedlem enn forfatteren) og merget til `main` (`090fc21`); CI på `main` er grønn på Node 24 og 26 med typesjekk, 428 tester og bygg (run 47563205389); KI-loggene er kontrollert. Dette erstatter den manuelle statusredigeringen over. Lars har 2026-12-05 akseptert den avgrensede gjennomføringen som prosessavvik og restrisikoen i de utsatte funnene, forutsatt at de beholdes i `deferred-work.md` og følges opp i relevante stories. Workflowen ble avsluttet med valget «Done» (alternativ 3).

## Review Triage Log

Pass 1 (blind, kanttilfeller, verifikasjonshull):

| # | Funn | Verdikt | Begrunnelse / rute |
|---|------|---------|--------------------|
| 1 | Koblingen modus → leverandør i `main.ts` testes ikke | medium | Bekreftet: invertert ternær ga grønne tester. Patch: `startup.test.ts` kaller `/api/analyze` i begge moduser (mutasjon gir nå 2 røde). |
| 2 | Andre body-parser-feil (ukjent/ødelagt `Content-Encoding`) gir `VALIDATION_FAILED` med JSON-melding | low | Bekreftet ved lesing av den globale feilhåndtereren. Patch: 4xx fra parseren på ruten blir `UNSUPPORTED_FORMAT`; test for ukjent og ødelagt gzip. |
| 3 | Skrivespion-testen sjekket bare `status >= 200` | low | Patch: hvert tilfelle sjekker sin forventede status. |
| 4 | Test av frigjort sperre sjekket ikke at hvert tilfelle feilet slik det skulle | low | Patch: hvert tilfelle sjekker kode eller feilklasse. |
| 5 | Sprint-status `in-progress` mens spec er `in-review` | false | Workflowen setter `review` i steg 5; tilstanden er forventet underveis. |
| 6 | Sperresvar før kroppen er lest kan gi brutt forbindelse i stedet for 409 | false | Node tømmer ulest kropp etter svaret; sperretesten med 10 MiB + 1 byte leser og parser 409-svaret. Nettleser stikkprøves i 3.3b. |
| 7 | Sperresjekken i ruten er ikke atomisk med sperren i kjernen | low | To kall som kommer samtidig kan begge lese kroppen før kjernen avviser det ene; utfallet er fortsatt riktig (`ANALYSIS_BUSY`). Avvist: å reservere i ruten gir ekstra tilstand uten vist skade. |
| 8 | `AbortSignal` kobles ikke til frakoblet klient; sperren holdes til analysen er ferdig | low | Sperren frigjøres når analysen ender (demo er rask); frist og avbrudd hører til Epic 4 (AD-12). Avvist. |
| 9 | Alle ZIP-filer (`PK`) behandles som .docx | false | AC og AD-8 definerer `PK` → docx; andre ZIP gir `DOCUMENT_UNREADABLE` eller `NO_TEXT`. |
| 10 | HTTP-statusene står både i feilhåndtereren og i kommentaren i `shared/api.ts` | low | Klienten bruker `code`, ikke status; mønsteret med statuslisten i `shared/api.ts` fantes fra før. Avvist. |
| 11 | Meldingene viser til README uten at README endres | false | README har allerede `ANTHROPIC_MODEL`/`ANTHROPIC_API_KEY` og testdata; utfyllende tekst kommer i 3.9 og 4.1. |
| 12 | `deferred-work.md` oppdateres ikke for manifest-punktet | false | Workflowen forbyr å endre eksisterende oppføringer; avgjørelsen står i Implementation Notes. |
| 13 | Ingen `Retry-After` på 409 | low | Ikke krav; meldingen sier hva brukeren gjør. Avvist. |
| 14 | Feil metode gir 404, ikke 405 | low | Samme oppførsel som resten av API-et. Avvist. |
| 15 | Zip-bombe/enorm uttrukket tekst før `MAX_TEXT_CHARS` | maybe-false | Ikke målt; avgjøres sammen med uttrekkstid mot fristen. Defer (medium, ikke verifisert). |
| 16 | Tekst med bare nullbredde-/kontrolltegn passerer `NO_TEXT` | low | Normalisering er spinens Tekstnormalisering og krever `bmad-correct-course`; leverandøren gir da ukjent dokument eller ingen forslag. Avvist. |
| 17 | Skrivespion dekker ikke `ANALYSIS_BUSY` og `INTERNAL_ERROR` | low | Sperren avviser før kroppen leses, og manifestfeilen gjør bare lesing; datamappetesten dekker begge over HTTP. Avvist. |
