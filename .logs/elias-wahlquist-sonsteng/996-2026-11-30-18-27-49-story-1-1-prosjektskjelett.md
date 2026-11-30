# Story 1.1 – kjørbart prosjektskjelett

## 2026-11-30 kl. 18:27 — Elias

### Oppgave
Start Sprint 1: hent oppdatert `main`, lag `feat/1-1-prosjektskjelett`, sett Story 1.1 til `in-progress` og implementer Story 1.1 (kjørbart prosjektskjelett med lokal server, app-skall, design-tokener og CI) etter ARCHITECTURE-SPINE.md, DESIGN.md og akseptansekriteriene i `epics.md`. Instruksen ble kuttet midt i («… validerer»); resten er hentet fra akseptansekriteriene i `epics.md`.

### Plan
- `git checkout main && git pull`, ny branch `feat/1-1-prosjektskjelett`.
- Les spinen (AD-1–AD-18, Stack, Structural Seed), DESIGN.md-frontmatter, Story 1.1 og `sprint-status.yaml`.
- Sett `epic-1` og Story 1.1 til `in-progress` (Story 1.1 sto som `backlog`, ikke `ready-for-dev`).
- Lag mapper, konfig, `shared/`, server, klient, global stilfil, tester, CI, README og `.env.example`.
- Installer Node 24 og pakkene; kjør typesjekk, tester og skriptene manuelt.

### Resultat
- **Mapper (Structural Seed):** `client/`, `server/{main.ts,http,core,adapters}`, `shared/`, `prompts/analyse/`, `testdata/{demo,eval}/`, `tests/{client,server,shared}/`, `scripts/`, `eval-rapporter/`, `.github/workflows/`; tomme mapper har `.gitkeep`. `data/` er lagt til i `.gitignore`.
- **Konfig:** `package.json` med låste versjoner fra Stack (React 19.3.1, Vite 8.3.8, Express 5.3.0, zod 4.6.7, date-fns 4.4.0, Vitest 5.1.1, jsdom 29.1.1, @testing-library/react 16.3.3, @testing-library/dom 10.4.2, TypeScript 7.0.2, tsx, concurrently), `engines` `^24.0.0 || >=26.0.0`, skriptene `dev`, `build`, `start`, `demo`, `test`, `typecheck`. `package-lock.json` er generert. `@anthropic-ai/sdk`, mammoth og unpdf er ikke lagt inn; de hører til storyene som trenger dem. `tsconfig.json` (TS 7, `types: ["node"]` + DOM, ingen `baseUrl`), `vite.config.ts` (root `client/`, `/api`-proxy med `changeOrigin`), `vitest.config.ts` (prosjektene `node` og `klient`/jsdom).
- **shared/:** `grenser.ts` (`MAX_JSON_BYTES`), `feilkoder.ts`, `api.ts` (zod: `StatusSvar`, `FeilSvar`), `produkt.ts` (arbeidstittelen).
- **server/:** `config.ts` (`--demo`/`DEMO_MODE` lik `true`|`1`, `PORT`, `DATA_FILE`; tomme verdier = ikke satt), `http/app.ts` (`createApp`: Host-sjekk → `/api` → statiske filer → `/{*splat}`), `http/host-check.ts` (403 når Host ikke er `127.0.0.1:PORT`/`localhost:PORT`, også når Host mangler), `http/error-handler.ts` (alltid `{ code, message, details? }`, ingen stack/kropp i svar eller logg), `http/listen.ts` (bare `127.0.0.1`, norsk melding ved opptatt port), `main.ts`.
- **client/:** `index.html` (`lang="nb"`, bare lys modus), app-skall med toppfelt «Årshjul (arbeidstittel)» og `<main>`, `styles/global.css` med alle tokenene fra DESIGN.md, fokusring bare ved `:focus-visible`, felles knappestiler. CSS-organisering valgt: vanlig CSS-fil per komponent, beskrevet i README › Utvikling › CSS.
- **Dokumentasjon:** README-skjelett (installasjon, skript, konfig, Node- og nettleserstøtte, CSS), `.env.example` uten verdier, kommandoer i AGENTS.md.
- **CI:** `.github/workflows/ci.yml` kjører `npm ci`, `typecheck`, `test`, `build` på Node 24 og 26.
- **Testing (kjørt lokalt på Node 24.22.3, macOS):**
  - `npm run typecheck`: ingen feil.
  - `npm test`: 7 filer, 59 tester grønne (Host-sjekk inkl. manglende Host, `demoMode` for flagg og `DEMO_MODE`-verdier, ukjent API-sti, ugyldig og for stor JSON, feilhåndterer uten lekkasje, SPA-fallback, opptatt port og ugyldig `PORT` som barneprosess, tokens mot DESIGN.md, ingen UI-bibliotek, komponenttest av app-skallet i jsdom).
  - Manuelt: `npm run demo` med en midlertidig `.env` (`PORT=3999`) startet likevel på 3000 i demo-modus (leste ikke `.env`); `npm start` med samme `.env` startet på 3999; `npm start` uten `.env` startet på 3000; curl mot `/`, `/noe/annet`, `/api/finnes-ikke` og en fremmed Host ga forventet svar; `npm run dev` sendte `/api/status` gjennom Vite-proxyen. Den midlertidige `.env` er slettet.
  - Én feil underveis: Node svarte 400 på manglende Host før Express; løst med `requireHostHeader: false`, slik at Host-sjekken svarer 403.
- Node 24 ble installert fra den offisielle nodejs.org-pakken i `~/.local/node-v24.22.3-darwin-x64` (sjekksum kontrollert), fordi Homebrew måtte kompilere fra kildekode på denne macOS-versjonen.
- Kode og sprint-status er ikke committet (bare denne loggen).

### Åpne punkter
- CI-jobben er ikke kjørt på GitHub ennå; akseptansekriteriet krever at den er grønn på Node 24 og 26. Node 26 er ikke testet lokalt.
- Visuell og manuell kontroll i Edge og Chrome (fokusring, toppfelt, tabulatorrekkefølge) er ikke gjort.
- `INTERNAL_ERROR` er lagt til i `shared/feilkoder.ts` for uventede serverfeil, utenfor spinens liste på 14 koder; må godkjennes av gruppen og føres inn i spinen, eller erstattes.
- Story 1.1-kriteriet sier «16 fargetokener», men DESIGN.md-frontmatter har 21; alle 21 er implementert. Teksten i `epics.md` bør rettes.
- Story 1.1 settes til `review` i `sprint-status.yaml` når koden er committet og CI er grønn.
- KI-logg for økten (`docs/ki-logg/2026-11-30-story-1-1-prosjektskjelett.md`) er foreslått, men ikke lagret; må kontrolleres og godkjennes av et gruppemedlem.

## 2026-11-30 kl. 18:55 — Elias

### Oppgave
Siste oppdateringer på `feat/1-1-prosjektskjelett` før merge av PR #4, etter at Lars godkjente PR-en, `INTERNAL_ERROR` og KI-loggen.

### Plan
- Før `INTERNAL_ERROR` inn i spinen som 15. feilkode og lukk de løste Story 1.1-punktene i `issues.md`.
- Lagre KI-loggen med «Kontrollert av: Lars».
- Sett Story 1.1 til `done` i `sprint-status.yaml`.
- Kjør typesjekk og tester, commit og push.

### Resultat
- PR #4 opprettet; CI grønn på Node 24 og 26.
- `ARCHITECTURE-SPINE.md` (Feilkoder) har nå `INTERNAL_ERROR` for uventede 500-feil; vedtaket er ført i memloggen, AR-20 i `epics.md` sier 15 koder, og kommentaren i `shared/feilkoder.ts` er oppdatert.
- `docs/ki-logg/2026-11-30-story-1-1-prosjektskjelett.md` lagret, kontrollert av Lars.
- Story 1.1 satt til `done` (epic-1 står fortsatt `in-progress`).
- Visuell kontroll gjort i Chrome og Safari uten feil (oppgitt av Elias); Edge er ikke testet.
- `npm run typecheck` uten feil og `npm test` 7 filer, 59 tester grønne (Node 24.22.3).

### Åpne punkter
- Den ordrette oppstartsprompten for Story 1.1 mangler i KI-loggen og må limes inn av Elias (løst kl. 19:02, se under).
- Edge er ikke testet visuelt, selv om arkitekturen nevner Edge og Chrome som testede nettlesere.

## 2026-11-30 kl. 19:01 — Elias

### Oppgave
Bytte ut plassholderen for oppstartsprompten i KI-loggen med den ordrette prompten Elias oppga, og committe og pushe til `feat/1-1-prosjektskjelett`.

### Plan
- Erstatte plassholderen i `docs/ki-logg/2026-11-30-story-1-1-prosjektskjelett.md`.
- Lukke det tilhørende punktet i `issues.md`; la punktet om visuell kontroll i Edge stå åpent.

### Resultat
- Plassholderen er erstattet med teksten Elias limte inn. Teksten er en kortere, sammenfattet versjon; den prompten som ble sendt til Claude Code i denne økten var lengre og ble kuttet midt i («… validerer»). Elias må selv bekrefte at den innlimte teksten er prompten han faktisk skrev.
- Kl. 19:02 sendte Elias hele den ordrette oppstartsprompten. Den kortere teksten er byttet ut med den fullstendige prompten, og KI-loggen har fått en merknad om at innlimingen i Claude-økten ble kuttet etter «validerer», og at resten ble hentet fra akseptansekriteriene i `epics.md`.
- Punktet om den manglende oppstartsprompten er lukket i `issues.md`. Ingen kode er endret; typesjekk og tester er ikke kjørt på nytt i denne økten.

### Åpne punkter
- Edge er ikke testet visuelt; Sebastian eller Lars tar det på Windows, eller vi tar det før innlevering (står allerede i `issues.md`).
