# Story 1.2 – PlanStore og varig lagring

## 2026-11-30 kl. 19:19 — Elias

### Oppgave
Hent `main` etter merge av PR #4, lag `feat/1-2-planstore-og-lagring`, slett lokal `feat/1-1-prosjektskjelett`, sett Story 1.2 til `in-progress` og implementer Story 1.2 (varig lagring av aktiviteter med felles validering) etter spinen og akseptansekriteriene i `epics.md`. Vis oppsummering før commit, push og PR.

### Plan
- `git checkout main && git pull`, ny branch, slett gammel lokal branch.
- Les spinen (AD-3–AD-7, AD-12, AD-14, AD-17, feilkoder), Story 1.2 i `epics.md`, `sprint-status.yaml` og ordlyden for feltstatus i EXPERIENCE.md › Voice and Tone.
- `shared/`: kategorier, dato, tekst, `valider()`, grenser, feilkoder, API-skjemaer.
- `server/core/` (port og opprett-operasjon), `server/adapters/json-store.ts`, `server/http/activities.ts`, koble i `main.ts`.
- Tester for alt over, kjør typecheck, test og build, røyktest mot ekte server.

### Resultat
- `main` hentet (b42520e), branch `feat/1-2-planstore-og-lagring` laget, lokal `feat/1-1-prosjektskjelett` slettet. Story 1.2 satt til `in-progress`.
- **shared/:** `kategorier.ts` (ni koder i vedtatt rekkefølge), `dato.ts` (`erGyldigDato`, `dagerIManed`, `sammenlignDato`, uten `Date`), `tekst.ts` (`rensTekst`, `tellTegn`), `valider.ts` (`{ gyldig, feltstatus }` med `{ status, arsak }` per felt), `grenser.ts` (+ `MAX_NOTE_CHARS`), `feilkoder.ts` (+ `STORE_CORRUPT`, `STORE_WRITE_FAILED`), `api.ts` (`AktivitetInput` strengt, `Aktivitet`, `AktiviteterSvar`, `FeltfeilDetaljer`, HTTP-statuskoder dokumentert).
- **server/:** `core/plan-store.ts` (port + `StoreCorruptError`/`StoreWriteError`), `core/aktiviteter.ts` (`opprettAktivitet` med `rensTekst` på merknader, `valider()`, UUID), `adapters/json-store.ts` (kø i minnet, midlertidig fil + rename, nye forsøk ved `EPERM`/`EBUSY`, `schemaVersion: 1`, injisert filsystem), `http/activities.ts` og `http/validering.ts` (`GET`/`POST /api/activities`), feilhåndtereren oversetter kjernefeil til `{ code, message, details? }`. `main.ts` skriver planfilens sti ved oppstart.
- README: avsnitt om lagring og at samtidige faner ikke synkroniseres.
- **Testing (Node 24.22.3, macOS):** `npm run typecheck` uten feil; `npm test` 13 filer, 174 tester grønne (før: 7 filer, 59); `npm run build` ok. Røyktest med ekte server på port 3997 og `DATA_FILE` i en midlertidig mappe: POST ga 201, aktiviteten fantes etter omstart, ødelagt fil ga `STORE_CORRUPT` med filsti.
- Ingenting er committet.

### Åpne punkter
- Geitens prompt ba om `GET /api/plan` og demo-isolert lagring; spinen og Story 1.2 sier `/api/activities` og nevner ikke demo-isolasjon. Implementert etter spinen; demo-isolasjon må avgjøres av gruppen.
- Forslag til godkjenning: `GET /api/activities` svarer `{ aktiviteter: [...] }` (ikke bar liste); lagerfeil gir HTTP 500; tittel og ansvarsområde lagres uten trimming/`rensTekst`.
- KI-logg `docs/ki-logg/2026-11-30-story-1-2-planstore-og-lagring.md` er utkast og må kontrolleres av Sebastian eller Lars før commit.
- Commit, push og PR venter på Elias' godkjenning.

## 2026-11-30 kl. 19:32 — Elias

### Oppgave
Elias godkjente de tre avklaringene mot prompten (`/api/activities`, ingen demo-isolasjon etter AD-10, `{ aktiviteter: [...] }`) og ba om oppdatert KI-logg-utkast, sesjonslogg, commit, push og PR til `main`.

### Plan
- Oppdatere KI-logg-utkastet med de godkjente avklaringene; holde det utenfor pushen til Sebastian eller Lars har kontrollert det.
- Committe koden i små commits og pushe branchen; opprette PR.

### Resultat
- KI-logg-utkastet er oppdatert, men ikke committet (`Kontrollert av` står åpen).
- Kode, tester, README, sprint-status og denne loggen er committet og pushet til `feat/1-2-planstore-og-lagring`, og PR til `main` er opprettet.
- Story 1.2 står fortsatt `in-progress`.

### Åpne punkter
- CI må bli grønn på Node 24 og 26.
- Sebastian eller Lars må reviewe PR-en og godkjenne KI-loggen før den committes.

## 2026-11-30 kl. 19:56 — Elias

### Oppgave
Siste oppdateringer på `feat/1-2-planstore-og-lagring` før merge av PR #5, etter at Lars godkjente PR-en og KI-loggen med forbehold om kryssjekk av kontraktene.

### Plan
- Fylle inn «Kontrollert av: Lars» og et oppfølgingspunkt i KI-loggen, og ta filen med i repoet.
- Legge samme oppfølgingspunkt i `issues.md`.
- Sette Story 1.2 til `done`, committe og pushe.

### Resultat
- `docs/ki-logg/2026-11-30-story-1-2-planstore-og-lagring.md` er lagret med «Kontrollert av: Lars» og avsnittet «Kontroll og oppfølging».
- Oppfølgingspunktet om kryssjekk står i `issues.md`; punktene om KI-logg og review er lukket.
- Story 1.2 er satt til `done` i `sprint-status.yaml` (epic-1 står fortsatt `in-progress`).
- Ingen kode er endret; typesjekk og tester er ikke kjørt på nytt i denne økten.

### Åpne punkter
- Lars og Sebastian kryssjekker kontraktene fra Story 1.2 når de starter på Story 1.3–1.6 (står i `issues.md`).
