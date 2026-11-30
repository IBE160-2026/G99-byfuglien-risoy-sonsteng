# 2026-11-30 — Story 1.2: varig lagring av aktiviteter med felles validering

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»
- **Kontrollert av:** Lars

## Oppgave

Implementere Story 1.2: felles domeneregler i `shared/` (kategorier, datoer, tekst, `valider()`), `PlanStore` med atomisk JSON-lagring og `GET`/`POST /api/activities`, etter `ARCHITECTURE-SPINE.md` (AD-3–AD-7, AD-12, AD-14, AD-17) og akseptansekriteriene i `epics.md`.

## Prompt (ordrett)

> PR #4 (Story 1.1) er nå merget inn i `main`, og vi går videre til **Story 1.2** i Sprint 1.
>
> Gjør følgende steg for steg:
> 1. Hent oppdatert `main` (`git checkout main && git pull`) og opprett en ny feature-branch `feat/1-2-planstore-og-lagring` (slett også den lokale `feat/1-1-prosjektskjelett`-branchen hvis den fortsatt ligger lokalt).
> 2. Les `ARCHITECTURE-SPINE.md` (`AD-1` til `AD-18`, spesielt datamodellen, `PlanStore`, atomisk JSON-lagring og feilkoder), `_bmad-output/planning-artifacts/epics.md` (**Story 1.2**) og `sprint-status.yaml`.
> 3. Oppdater status for **Story 1.2** til `in-progress` i `sprint-status.yaml`.
> 4. Implementer **Story 1.2** i tråd med akseptansekriteriene:
>    - Datamodell og felles validering (`valider()`) i `shared/` med Zod (aktivitet, kategori, datoer `YYYY-MM-DD`, maks tegnlengder fra `shared/grenser.ts`, inkl. maks 5 000 Unicode-tegn for merknadsfeltet).
>    - `PlanStore` i `server/` med atomisk JSON-skriving (skriv til midlertidig fil i samme mappe + `rename`), skille mellom vanlig lagringssti (`data/plan.json`) og demo-modus (`testdata/demo/` eller isolert demo-tilstand slik at demo-modus aldri overskriver brukerdata).
>    - API-endepunkter for å hente og lagre/oppdatere aktivitetslisten (`GET /api/plan` og tilhørende mutasjoner etter `ARCHITECTURE-SPINE.md` og `shared/api.ts`) med standardisert feilformat `{ code, message, details? }`.
>    - Omfattende enhets- og integrasjonstester med Vitest for validering, atomisk skriving, korrupt/manglende fil ved oppstart, og demo-modus-isolasjon.
>
> Kjør `npm run typecheck` og `npm test`, og vis meg en oppsummering av filene og testresultatene før vi committer, pusher og oppretter PR for Story 1.2.

## Hva KI leverte

- `shared/`: `kategorier.ts`, `dato.ts`, `tekst.ts`, `valider.ts`, utvidet `grenser.ts` (`MAX_NOTE_CHARS`), `feilkoder.ts` (`STORE_CORRUPT`, `STORE_WRITE_FAILED`) og `api.ts` (zod-skjemaene `AktivitetInput`, `Aktivitet`, `AktiviteterSvar`, `FeltfeilDetaljer`).
- `server/core/plan-store.ts` (porten), `server/core/aktiviteter.ts`, `server/adapters/json-store.ts`, `server/http/activities.ts`, `server/http/validering.ts`; endringer i `app.ts`, `error-handler.ts` og `main.ts`.
- Seks nye testfiler i `tests/shared/` og `tests/server/`, og README-avsnitt om lagring.

## Hva vi endret og hvorfor

- **Tre avklaringer mot prompten, godkjent av Elias 2026-11-30 (forankret i spinen):**
  1. Endepunktet heter `/api/activities` og ikke `/api/plan`, i tråd med API-kontrakten i spinen og Story 1.2. `PUT`/`DELETE` hører til Epic 2.
  2. Demo-isolert lagring er utelatt i Story 1.2. Etter AD-10 bytter demo-modus bare analyseleverandør, og Story 1.2 nevner ikke isolasjon; tester for demo-isolasjon er derfor heller ikke skrevet.
  3. `GET /api/activities` svarer `{ aktiviteter: [...] }` (`AktiviteterSvar` i `shared/api.ts`), ikke en bar liste.
- **Andre valg:** lagerfeil (`STORE_CORRUPT`, `STORE_WRITE_FAILED`) gir HTTP 500 som epics.md foreslår, og tittel og ansvarsområde lagres uten trimming, fordi spinen bare sier at merknader skal renses.
- **Zod:** brukt til API-skjemaene (struktur og typer). `valider()` er vanlig TypeScript, fordi den skal gi status per felt (`manglende`/`ugyldig` med norsk årsak), ikke et zod-unntak.
- **Maks tegnlengder:** spinen har bare grense for merknader (`MAX_NOTE_CHARS`); ingen andre grenser er lagt til.
- **Røyktest:** feilmeldingen for `STORE_CORRUPT` sa først «start appen på nytt», men serveren leser filen på nytt ved hvert kall, så teksten ble endret til «last siden på nytt».
- **Test:** testen som sendte `null` og en streng som kropp feilet første gang, fordi `express.json()` avviser dem som ugyldig JSON før ruten. Atferden (400 `VALIDATION_FAILED`, fil uendret) er riktig, så testen ble rettet.

## Testing

- `npm run typecheck`: ingen feil.
- `npm test`: 13 filer, 174/174 tester grønne (Node 24.22.3, macOS). Dekker dato- og valideringsgrenser, `tellTegn`/`rensTekst`, manglende/tom/korrupt fil og ukjent `schemaVersion`, simulert skrive- og rename-feil (fil byte for byte uendret), `EPERM`/`EBUSY`-retry, 20 samtidige skrivinger, `GET`/`POST` med omstart på samme `DATA_FILE`, 400/413/500-svar og at loggen ikke inneholder feltverdier eller API-nøkkel.
- `npm run build`: ok.
- Manuelt: ekte server på port 3997 med `DATA_FILE` i en midlertidig mappe; POST ga 201, aktiviteten fantes etter omstart, og en ødelagt fil ga `STORE_CORRUPT` med filsti.
- Ikke testet: Node 26 lokalt (CI tar det), Windows (`EPERM`/`EBUSY` er bare simulert).

## Kontroll og oppfølging

Lars godkjente PR #5 og denne loggen 2026-11-30, med forbehold om at kontraktene kryssjekkes senere. Når Lars og Sebastian starter på sine stories (Story 1.3–1.6), må de sjekke at implementasjonen fra Story 1.2 samsvarer med det deres stories trenger: datamodellen i `shared/` (`Aktivitet`, `AktivitetInput`, kategorilisten), `valider()` med feltstatus og årsak, og `GET /api/activities`, som svarer `{ aktiviteter: [...] }`.
